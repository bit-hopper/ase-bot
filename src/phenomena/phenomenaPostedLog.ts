import type pg from "pg";
import type { PostRef } from "../atproto/postReply.js";
import type { NotableMoonPhase } from "../astro/moonPhaseExact.js";

export type EclipsePostEventType = "lunar_eclipse" | "solar_eclipse";
export type PhenomenaPostEventType = EclipsePostEventType | NotableMoonPhase;

/**
 * Atomically claims the right to post about this (eventType, eventDate) instant. Both eclipses
 * and the 4 notable moon phases are detected via forward search, which would otherwise keep
 * matching the same future event on every tick until its lookahead window is hit. Returns true
 * the first time (proceed with posting), false if it's already been claimed (skip — already
 * posted, possibly on an earlier tick or before a restart).
 */
export async function claimPhenomenaPost(pool: pg.Pool, eventType: PhenomenaPostEventType, eventDate: Date): Promise<boolean> {
  const result = await pool.query(
    `INSERT INTO phenomena_posted_log (event_type, event_date) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING id`,
    [eventType, eventDate.toISOString().slice(0, 10)],
  );
  return (result.rowCount ?? 0) > 0;
}

/** Stores the ref of the post made for a claimed phenomenon, so something later can quote it. */
export async function recordPhenomenaPostRef(pool: pg.Pool, eventType: PhenomenaPostEventType, eventDate: Date, ref: PostRef): Promise<void> {
  await pool.query(`UPDATE phenomena_posted_log SET post_uri = $3, post_cid = $4 WHERE event_type = $1 AND event_date = $2`, [
    eventType,
    eventDate.toISOString().slice(0, 10),
    ref.uri,
    ref.cid,
  ]);
}

/**
 * The post announcing the principal moon phase at `instant`, if one was made and its ref was kept. Matched on the
 * phase and the UTC date give or take a day: the phenomena job and the horoscope scheduler each root-find the phase,
 * and a phase landing within a minute of UTC midnight can get a different date from the two. The same phase is ~29
 * days apart, so a one-day slack can never match the wrong cycle.
 */
export async function findMoonPhasePost(pool: pg.Pool, phase: NotableMoonPhase, instant: Date): Promise<PostRef | undefined> {
  const found = await pool.query<{ uri: string; cid: string }>(
    `SELECT post_uri AS uri, post_cid AS cid FROM phenomena_posted_log
     WHERE event_type = $1 AND event_date BETWEEN $2::date - 1 AND $2::date + 1 AND post_uri IS NOT NULL AND post_cid IS NOT NULL
     ORDER BY posted_at DESC LIMIT 1`,
    [phase, instant.toISOString().slice(0, 10)],
  );
  const row = found.rows[0];
  return row ? { uri: row.uri, cid: row.cid } : undefined;
}
