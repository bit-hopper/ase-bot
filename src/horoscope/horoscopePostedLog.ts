import type pg from "pg";
import type { PostRef } from "../atproto/postReply.js";
import type { ZodiacSign } from "../data/types.js";
import type { HoroscopePeriod } from "./periods.js";
import type { Cadence, HeadlineKey } from "./types.js";

/**
 * Claim-before-post dedup + thread progress for horoscope threads (spec §16), modelled on
 * phenomena/phenomenaPostedLog.ts. The row is inserted *before* the first post, then updated after
 * every post, so:
 *   - a restart or overlapping tick can't post the same period twice (the claim already exists);
 *   - a failed post is not a lost period: the row records the root and how many replies are up, and
 *     the next attempt continues the thread instead of reposting it.
 */

/** Two rows for one cadence whose period_start is this close are the same period (see claimKey below). */
export const SAME_PERIOD_TOLERANCE_MS = 6 * 60 * 60 * 1000;

/** How long a worker holds a thread. Refreshed on every progress write; released on a failure. */
export const THREAD_LEASE_MS = 10 * 60 * 1000;

export interface ThreadRow {
  id: number;
  cadence: Cadence;
  periodKey: string;
  periodStart: Date;
  periodEnd: Date;
  status: "in_progress" | "complete";
  root: PostRef | null;
  /** Reply POSTS up (0-24; two per sign, in zodiac order): sign = floor(n / 2), part = n % 2. */
  repliesDone: number;
  /** Newest post in the chain — the parent of the next reply. */
  last: PostRef | null;
  leaseUntil: Date | null;
  updatedAt: Date;
  completedAt: Date | null;
}

interface ThreadDbRow {
  id: number;
  cadence: Cadence;
  period_key: string;
  period_start: Date;
  period_end: Date;
  status: "in_progress" | "complete";
  root_uri: string | null;
  root_cid: string | null;
  replies_done: number;
  last_uri: string | null;
  last_cid: string | null;
  lease_until: Date | null;
  updated_at: Date;
  completed_at: Date | null;
}

function toRow(r: ThreadDbRow): ThreadRow {
  return {
    id: r.id,
    cadence: r.cadence,
    periodKey: r.period_key,
    periodStart: r.period_start,
    periodEnd: r.period_end,
    status: r.status,
    root: r.root_uri && r.root_cid ? { uri: r.root_uri, cid: r.root_cid } : null,
    repliesDone: r.replies_done,
    last: r.last_uri && r.last_cid ? { uri: r.last_uri, cid: r.last_cid } : null,
    leaseUntil: r.lease_until,
    updatedAt: r.updated_at,
    completedAt: r.completed_at,
  };
}

/**
 * The same period, judged on its real start instant rather than on the period_key string. The exact
 * phase search resolves to ~1 minute and its answer can shift by a few seconds depending on where
 * the search began, so a phase landing within a minute of UTC midnight could get a different date —
 * hence a different key — on two ticks, and a pure UNIQUE(cadence, period_key) would then let the
 * thread post twice. The 6h tolerance is far below the spacing of any two periods of one cadence
 * (daily 24h, weekly ~6.5d, monthly ~29d) and far above the search jitter.
 */
export function isSamePeriod(a: { cadence: Cadence; periodStart: Date }, b: { cadence: Cadence; periodStart: Date }): boolean {
  return a.cadence === b.cadence && Math.abs(a.periodStart.getTime() - b.periodStart.getTime()) < SAME_PERIOD_TOLERANCE_MS;
}

const COLUMNS = `id, cadence, period_key, period_start, period_end, status, root_uri, root_cid, replies_done,
  last_uri, last_cid, lease_until, updated_at, completed_at`;

export interface AcquiredThread {
  row: ThreadRow;
  /** True when the row already existed (a previous attempt failed or crashed part-way) — continue it. */
  resumed: boolean;
}

/**
 * Claims the period, or takes over an unfinished one. Returns null when there is nothing to do:
 * the thread is complete, or another worker currently holds its lease.
 *
 * Serialised per cadence with a transaction-scoped advisory lock, so two concurrent calls for the
 * same period are guaranteed exactly one winner (the other sees the first's row and returns null
 * because of its lease). The INSERT ... ON CONFLICT DO NOTHING plus UNIQUE(cadence, period_key)
 * stays as the backstop.
 */
export async function acquireThread(pool: pg.Pool, period: HoroscopePeriod, now: Date, leaseMs: number = THREAD_LEASE_MS): Promise<AcquiredThread | null> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`horoscope:${period.cadence}`]);

    const existing = await client.query<ThreadDbRow>(
      `SELECT ${COLUMNS} FROM horoscope_posted_log
        WHERE cadence = $1
          AND (period_key = $2 OR ABS(EXTRACT(EPOCH FROM (period_start - $3::timestamptz))) * 1000 < $4)
        ORDER BY id LIMIT 1`,
      [period.cadence, period.periodKey, period.window.start, SAME_PERIOD_TOLERANCE_MS],
    );

    const leaseUntil = new Date(now.getTime() + leaseMs);

    if (existing.rows.length === 0) {
      const inserted = await client.query<ThreadDbRow>(
        `INSERT INTO horoscope_posted_log (cadence, period_key, period_start, period_end, lease_until, claimed_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $6)
         ON CONFLICT (cadence, period_key) DO NOTHING
         RETURNING ${COLUMNS}`,
        [period.cadence, period.periodKey, period.window.start, period.window.end, leaseUntil, now],
      );
      await client.query("COMMIT");
      return inserted.rows[0] ? { row: toRow(inserted.rows[0]), resumed: false } : null;
    }

    const found = toRow(existing.rows[0]!);
    if (found.status === "complete" || (found.leaseUntil !== null && found.leaseUntil > now)) {
      await client.query("COMMIT");
      return null;
    }

    const taken = await client.query<ThreadDbRow>(`UPDATE horoscope_posted_log SET lease_until = $2, updated_at = $3 WHERE id = $1 RETURNING ${COLUMNS}`, [
      found.id,
      leaseUntil,
      now,
    ]);
    await client.query("COMMIT");
    return { row: toRow(taken.rows[0]!), resumed: true };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/** Records the root post (progress checkpoint #0). */
export async function saveRoot(pool: pg.Pool, id: number, root: PostRef, now: Date, leaseMs: number = THREAD_LEASE_MS): Promise<void> {
  await pool.query(
    `UPDATE horoscope_posted_log
        SET root_uri = $2, root_cid = $3, last_uri = $2, last_cid = $3, lease_until = $4, updated_at = $5
      WHERE id = $1`,
    [id, root.uri, root.cid, new Date(now.getTime() + leaseMs), now],
  );
}

/**
 * Records one reply post AND, when it is a sign's last post, that sign's headline, in a single
 * transaction, so "reply is up" and "headline is logged" can never disagree (a resumed thread would
 * otherwise score its remaining signs against a stale history, or log a sign twice).
 *
 * A sign's reply is two posts, so pass `headline = null` for its first post and the headline with the
 * second: the headline log must not contain a sign's own headline until its reply is complete, or a
 * resume between the two posts would re-select that sign against a history that already includes it.
 */
export async function recordReply(
  pool: pg.Pool,
  thread: { id: number; cadence: Cadence; periodKey: string },
  reply: PostRef,
  sign: ZodiacSign,
  headline: HeadlineKey | null,
  now: Date,
  leaseMs: number = THREAD_LEASE_MS,
): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `UPDATE horoscope_posted_log
          SET replies_done = replies_done + 1, last_uri = $2, last_cid = $3, lease_until = $4, updated_at = $5
        WHERE id = $1`,
      [thread.id, reply.uri, reply.cid, new Date(now.getTime() + leaseMs), now],
    );
    if (headline) {
      await client.query(
        `INSERT INTO horoscope_headline_log (cadence, period_key, sign, planet, kind, posted_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (cadence, period_key, sign) DO NOTHING`,
        [thread.cadence, thread.periodKey, sign, headline.planet, headline.kind, now],
      );
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function completeThread(pool: pg.Pool, id: number, now: Date): Promise<void> {
  await pool.query(`UPDATE horoscope_posted_log SET status = 'complete', lease_until = NULL, completed_at = $2, updated_at = $2 WHERE id = $1`, [id, now]);
}

/** Lets the very next tick retry a failed thread instead of waiting out the lease. Progress is kept. */
export async function releaseLease(pool: pg.Pool, id: number): Promise<void> {
  await pool.query("UPDATE horoscope_posted_log SET lease_until = NULL WHERE id = $1", [id]);
}

/** Rows whose period started at or after `since` — enough to match every period that can still be due. */
export async function getRecentThreads(pool: pg.Pool, since: Date): Promise<ThreadRow[]> {
  const result = await pool.query<ThreadDbRow>(`SELECT ${COLUMNS} FROM horoscope_posted_log WHERE period_start >= $1 ORDER BY id`, [since]);
  return result.rows.map(toRow);
}

/**
 * The newest progress timestamp across every thread of every cadence — the reference point for the
 * minimum gap between threads. Stored in the DB (not memory), so the gap holds across a restart.
 */
export async function lastThreadActivity(pool: pg.Pool): Promise<Date | null> {
  const result = await pool.query<{ latest: Date | null }>("SELECT MAX(updated_at) AS latest FROM horoscope_posted_log");
  return result.rows[0]?.latest ?? null;
}
