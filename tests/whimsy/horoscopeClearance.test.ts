import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { getPool } from "../../src/db/client.js";
import { findDuePeriods } from "../../src/horoscope/periods.js";
import { placeholderComposer } from "../../src/horoscope/placeholderCopy.js";
import { processHoroscopeTick } from "../../src/queue/processHoroscopeTick.js";
import { isClearOfHoroscope, WHIMSY_CLEARANCE_MS } from "../../src/whimsy/horoscopeClearance.js";
import { zonedWallTimeToUtc } from "../../src/whimsy/whimsyCadence.js";
import { earlyMorningNewMoon, minutes, TEST_FLAGS } from "../horoscope/testMoons.js";
import { lunarReleaseAt } from "../../src/horoscope/periods.js";

const pool = getPool();

beforeEach(async () => {
  await pool.query("TRUNCATE horoscope_posted_log, horoscope_headline_log");
});

afterAll(async () => {
  await pool.query("TRUNCATE horoscope_posted_log, horoscope_headline_log");
  await pool.end();
});

const pacific = (y: number, m: number, d: number, h: number, min = 0): Date => new Date(zonedWallTimeToUtc(y, m, d, h, "America/Los_Angeles").getTime() + minutes(min));
const clear = (now: Date) => isClearOfHoroscope(pool, now, TEST_FLAGS);

const poster = {
  postRoot: async () => ({ uri: "at://root", cid: "c" }),
  postReply: async () => ({ uri: "at://reply", cid: "c" }),
};
const tick = (now: Date) => processHoroscopeTick({ pool, poster, composer: placeholderComposer, now: () => now, calcFlags: TEST_FLAGS, log: () => {} });

/** A day on which only the daily thread is due. */
function quietDay(): { y: number; m: number; d: number } {
  for (let d = 2; d < 30; d++) {
    if (findDuePeriods(pacific(2026, 12, d, 7, 5), TEST_FLAGS).every((p) => p.cadence === "daily")) return { y: 2026, m: 12, d };
  }
  throw new Error("no quiet day");
}

describe("isClearOfHoroscope", () => {
  it("is clear well before a thread is due, and blocked once one is due within 30 minutes", async () => {
    const { y, m, d } = quietDay();
    expect(await clear(pacific(y, m, d, 6, 25))).toBe(true); // daily is 35 min away
    expect(await clear(pacific(y, m, d, 6, 31))).toBe(false); // 29 min away: whimsy must not land beside it
    expect(await clear(pacific(y, m, d, 7, 0))).toBe(false); // due now, not yet posted
  });

  it("is blocked while a thread is mid-flight and for 30 minutes after its last post, then clear", async () => {
    const { y, m, d } = quietDay();
    await tick(pacific(y, m, d, 7, 5)); // posts the whole daily thread, last activity 7:05
    expect(await clear(pacific(y, m, d, 7, 6))).toBe(false);
    expect(await clear(new Date(pacific(y, m, d, 7, 5).getTime() + WHIMSY_CLEARANCE_MS - 1000))).toBe(false);
    expect(await clear(new Date(pacific(y, m, d, 7, 5).getTime() + WHIMSY_CLEARANCE_MS))).toBe(true);
    expect(await clear(pacific(y, m, d, 14, 0))).toBe(true);
  });

  it("stays blocked while a failed thread is waiting to be resumed", async () => {
    const { y, m, d } = quietDay();
    let n = 0;
    const flaky = { postRoot: poster.postRoot, postReply: async () => { if (++n === 3) throw new Error("boom"); return { uri: `at://r${n}`, cid: "c" }; } };
    await expect(processHoroscopeTick({ pool, poster: flaky, composer: placeholderComposer, now: () => pacific(y, m, d, 7, 5), calcFlags: TEST_FLAGS, log: () => {} })).rejects.toThrow("boom");
    // an hour later nothing has posted for >30 min, but the unfinished thread is still owed
    expect(await clear(pacific(y, m, d, 8, 30))).toBe(false);
  });

  it("is clear again once an unposted thread has passed its grace window (skipped, not owed)", async () => {
    const { y, m, d } = quietDay();
    expect(await clear(pacific(y, m, d, 13, 5))).toBe(true); // daily's 6h window closed at 1:00pm
  });

  it("on a New Moon morning, stays blocked across the whole monthly → weekly → daily run, then clears", async () => {
    const sevenAm = lunarReleaseAt(earlyMorningNewMoon());
    const at = (min: number) => new Date(sevenAm.getTime() + minutes(min));
    await tick(at(1)); // monthly
    expect(await clear(at(20))).toBe(false); // weekly + daily still owed
    await tick(at(48)); // weekly
    expect(await clear(at(70))).toBe(false); // daily still owed
    await tick(at(95)); // daily
    expect(await clear(at(110))).toBe(false); // within 30 min of the last post
    expect(await clear(at(130))).toBe(true);
  });
});
