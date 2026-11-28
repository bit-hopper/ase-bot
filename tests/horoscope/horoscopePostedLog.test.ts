import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { getPool } from "../../src/db/client.js";
import { acquireThread, completeThread, getRecentThreads, lastThreadActivity, recordReply, releaseLease, saveRoot } from "../../src/horoscope/horoscopePostedLog.js";
import { loadRecentHeadlines } from "../../src/horoscope/headlineLog.js";
import type { HoroscopePeriod } from "../../src/horoscope/periods.js";
import type { Planet, ZodiacSign } from "../../src/data/types.js";
import type { Cadence, CandidateKind } from "../../src/horoscope/types.js";
import { minutes } from "./testMoons.js";

const pool = getPool();

beforeEach(async () => {
  await pool.query("TRUNCATE horoscope_posted_log, horoscope_headline_log");
});

afterAll(async () => {
  await pool.query("TRUNCATE horoscope_posted_log, horoscope_headline_log");
  await pool.end();
});

const NOW = new Date("2026-12-20T15:00:00Z");
const DAY = 86_400_000;

function period(overrides: Partial<HoroscopePeriod> = {}): HoroscopePeriod {
  return {
    cadence: "monthly",
    periodKey: "new_moon@2026-12-20",
    window: { start: new Date("2026-12-20T14:30:12Z"), end: new Date("2027-01-18T19:00:00Z") },
    releaseAt: NOW,
    deadline: new Date(NOW.getTime() + 36 * 3_600_000),
    ...overrides,
  };
}

describe("acquireThread (claim-before-post)", () => {
  it("claims a fresh period: inserts the row before anything is posted", async () => {
    const acquired = await acquireThread(pool, period(), NOW);
    expect(acquired).toMatchObject({ resumed: false, row: { cadence: "monthly", status: "in_progress", repliesDone: 0, root: null } });
    expect(await getRecentThreads(pool, new Date(0))).toHaveLength(1);
  });

  it("two concurrent claims for one period have exactly one winner", async () => {
    const results = await Promise.all(Array.from({ length: 6 }, () => acquireThread(pool, period(), NOW)));
    expect(results.filter((r) => r !== null)).toHaveLength(1);
    expect(await getRecentThreads(pool, new Date(0))).toHaveLength(1);
  });

  it("concurrent claims whose period_key text disagrees (phase-search jitter near UTC midnight) still have one winner", async () => {
    const a = period({ periodKey: "new_moon@2026-12-20", window: { start: new Date("2026-12-20T23:59:40Z"), end: new Date("2027-01-18T00:00:00Z") } });
    const b = period({ periodKey: "new_moon@2026-12-21", window: { start: new Date("2026-12-21T00:00:20Z"), end: new Date("2027-01-18T00:00:00Z") } });
    const results = await Promise.all([acquireThread(pool, a, NOW), acquireThread(pool, b, NOW), acquireThread(pool, a, NOW), acquireThread(pool, b, NOW)]);
    expect(results.filter((r) => r !== null)).toHaveLength(1);
    expect(await getRecentThreads(pool, new Date(0))).toHaveLength(1);
  });

  it("does not treat two different periods of one cadence as the same", async () => {
    await acquireThread(pool, period({ cadence: "daily", periodKey: "2026-12-20", window: { start: NOW, end: new Date(NOW.getTime() + DAY) } }), NOW);
    const next = await acquireThread(
      pool,
      period({ cadence: "daily", periodKey: "2026-12-21", window: { start: new Date(NOW.getTime() + DAY), end: new Date(NOW.getTime() + 2 * DAY) } }),
      NOW,
    );
    expect(next).not.toBeNull();
  });

  it("will not hand out a thread another worker holds the lease on", async () => {
    await acquireThread(pool, period(), NOW);
    expect(await acquireThread(pool, period(), new Date(NOW.getTime() + minutes(1)))).toBeNull();
  });

  it("hands an unfinished thread back once its lease is released or has expired, with its progress intact", async () => {
    const first = await acquireThread(pool, period(), NOW);
    await saveRoot(pool, first!.row.id, { uri: "at://root", cid: "cidR" }, NOW);
    await recordReply(pool, first!.row, { uri: "at://r1", cid: "cid1" }, "aries", { planet: "mars", kind: "ingress" }, NOW);

    await releaseLease(pool, first!.row.id);
    const resumed = await acquireThread(pool, period(), new Date(NOW.getTime() + minutes(1)));
    expect(resumed).toMatchObject({ resumed: true, row: { root: { uri: "at://root", cid: "cidR" }, repliesDone: 1, last: { uri: "at://r1", cid: "cid1" } } });

    // a crash instead of a clean failure: no release, but the lease runs out
    const afterExpiry = await acquireThread(pool, period(), new Date(NOW.getTime() + minutes(1) + 11 * 60_000));
    expect(afterExpiry?.resumed).toBe(true);
  });

  it("never hands a completed thread back out", async () => {
    const first = await acquireThread(pool, period(), NOW);
    await completeThread(pool, first!.row.id, NOW);
    expect(await acquireThread(pool, period(), new Date(NOW.getTime() + 3_600_000))).toBeNull();
  });
});

describe("lastThreadActivity", () => {
  it("is null with no threads, then the newest progress write", async () => {
    expect(await lastThreadActivity(pool)).toBeNull();
    const t = await acquireThread(pool, period(), NOW);
    const later = new Date(NOW.getTime() + minutes(5));
    await saveRoot(pool, t!.row.id, { uri: "at://root", cid: "c" }, later);
    expect(await lastThreadActivity(pool)).toEqual(later);
  });
});

describe("headline log (the real RecentHeadlinesLookup)", () => {
  /** Posts (logs) one sign's headline in its own period `n`. */
  async function record(cadence: Cadence, n: number, sign: ZodiacSign, planet: Planet, kind: CandidateKind): Promise<void> {
    const start = new Date(NOW.getTime() + n * 10 * DAY);
    const t = await acquireThread(pool, period({ cadence, periodKey: `${cadence}-${n}`, window: { start, end: new Date(start.getTime() + 10 * DAY) } }), start);
    await recordReply(pool, t!.row, { uri: `at://${cadence}-${n}`, cid: "c" }, sign, { planet, kind }, NOW);
  }

  it("returns each sign's last 3 headlines for the cadence, newest first", async () => {
    await record("daily", 1, "aries", "mars", "ingress");
    await record("daily", 2, "aries", "venus", "station");
    await record("daily", 3, "aries", "moon", "moon_in_sign");
    await record("daily", 4, "aries", "mars", "station");
    await record("daily", 5, "leo", "venus", "ingress");

    const lookup = await loadRecentHeadlines(pool, "daily");
    expect(lookup.recent("aries", "daily")).toEqual([
      { planet: "mars", kind: "station" },
      { planet: "moon", kind: "moon_in_sign" },
      { planet: "venus", kind: "station" },
    ]);
    expect(lookup.recent("leo", "daily")).toEqual([{ planet: "venus", kind: "ingress" }]);
    expect(lookup.recent("pisces", "daily")).toEqual([]);
  });

  it("keeps cadences separate", async () => {
    await record("daily", 1, "aries", "mars", "ingress");
    await record("weekly", 2, "aries", "venus", "station");
    expect((await loadRecentHeadlines(pool, "weekly")).recent("aries", "weekly")).toEqual([{ planet: "venus", kind: "station" }]);
  });

  it("logs a sign once per period even if its reply is recorded twice (a resumed thread)", async () => {
    await record("daily", 1, "aries", "mars", "ingress");
    const [row] = await getRecentThreads(pool, new Date(0));
    await recordReply(pool, row!, { uri: "at://dup", cid: "c" }, "aries", { planet: "mars", kind: "ingress" }, NOW);
    expect((await loadRecentHeadlines(pool, "daily")).recent("aries", "daily")).toHaveLength(1);
  });
});
