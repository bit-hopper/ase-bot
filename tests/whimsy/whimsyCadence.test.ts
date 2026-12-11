import { describe, expect, it } from "vitest";
import { constants } from "sweph";
import { dateToJulianDayUT } from "../../src/astro/ephemeris.js";
import { findNextExactMoonPhase } from "../../src/astro/moonPhaseExact.js";
import { isNewMoonDay, nextWhimsyDelayMs, windowStartUtc } from "../../src/whimsy/whimsyCadence.js";

/** Reads back the PST/PDT wall-clock hour of a UTC instant, for asserting where a computed delay lands. */
function pstHour(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(
    date,
  );
  const get = (type: string): number => Number(parts.find((p) => p.type === type)!.value);
  const hour = get("hour");
  return (hour === 24 ? 0 : hour) + get("minute") / 60;
}

/** Offline stand-in for the ephemeris-backed New Moon check (these tests are about the 6am-6pm cadence). */
const NO_NEW_MOON = { isNewMoonDay: () => false };

function pstDay(date: Date): string {
  return new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", day: "2-digit" }).format(date);
}

describe("nextWhimsyDelayMs (hard cap: exactly 6/day, 6am-6pm PST)", () => {
  it("before the window: schedules for today's 6am PST, not a spacing offset from now", () => {
    // 2026-02-10 is PST (standard time, UTC-8): 2am PST = 10:00 UTC.
    const now = new Date("2026-02-10T10:00:00Z");
    const delay = nextWhimsyDelayMs(now, 0, NO_NEW_MOON);
    const fireTime = new Date(now.getTime() + delay);

    expect(pstHour(fireTime)).toBeCloseTo(6, 1);
  });

  it("mid-window, on schedule: lands ~1.3h later (within jitter), same PST calendar day", () => {
    // 10am PST on a standard-time date = 18:00 UTC. 0 of 6 posts done -> 6 remain over the 8h left.
    const now = new Date("2026-02-10T18:00:00Z");
    const delay = nextWhimsyDelayMs(now, 0, NO_NEW_MOON);
    const fireTime = new Date(now.getTime() + delay);
    const fireHour = pstHour(fireTime);

    // ideal spacing = (18 - 10) / 6 = 1.33h, +/- 0.5h jitter
    expect(fireHour).toBeGreaterThanOrEqual(10.8);
    expect(fireHour).toBeLessThanOrEqual(11.9);
  });

  it("cap already met: rolls forward to tomorrow's 6am PST even though still mid-window", () => {
    const now = new Date("2026-02-10T18:00:00Z"); // 10am PST
    const delay = nextWhimsyDelayMs(now, 6, NO_NEW_MOON);
    const fireTime = new Date(now.getTime() + delay);

    expect(pstHour(fireTime)).toBeCloseTo(6, 1);
    expect(pstDay(fireTime)).not.toBe(pstDay(now));
  });

  it("at/after 6pm PST: rolls forward to tomorrow's 6am PST regardless of today's count", () => {
    const now = new Date("2026-02-11T02:00:00Z"); // 6pm PST on 2026-02-10
    const delay = nextWhimsyDelayMs(now, 1, NO_NEW_MOON); // under quota, but window's closed for the day
    const fireTime = new Date(now.getTime() + delay);

    expect(pstHour(fireTime)).toBeCloseTo(6, 1);
    const nowDay = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", day: "2-digit" }).format(now);
    expect(pstDay(fireTime)).not.toBe(nowDay);
  });

  it("a delayed tick compresses spacing to still fit the remaining quota before 6pm", () => {
    // 5:30pm PST, only 5 of 6 posted -> 1 remains over the last 0.5h.
    const now = new Date("2026-02-11T01:30:00Z"); // 5:30pm PST on 2026-02-10
    const delay = nextWhimsyDelayMs(now, 5, NO_NEW_MOON);
    const fireTime = new Date(now.getTime() + delay);
    const fireHour = pstHour(fireTime);

    expect(fireHour).toBeGreaterThan(17.5);
    expect(fireHour).toBeLessThanOrEqual(18);
  });

  it("always produces a positive delay", () => {
    const samples: Array<[Date, number]> = [
      [new Date("2026-02-10T00:00:00Z"), 0],
      [new Date("2026-02-10T14:00:00Z"), 1],
      [new Date("2026-02-10T14:00:00Z"), 6],
      [new Date("2026-02-10T23:59:00Z"), 1],
      [new Date("2026-07-10T14:00:00Z"), 0], // PDT (daylight time)
    ];
    for (const [now, postsToday] of samples) {
      expect(nextWhimsyDelayMs(now, postsToday, NO_NEW_MOON)).toBeGreaterThan(0);
    }
  });

  it("holds across a DST boundary (PDT, UTC-7) — mid-window on-schedule spacing still lands correctly", () => {
    // 10am PDT in July = 17:00 UTC (UTC-7, not the winter UTC-8).
    const now = new Date("2026-07-10T17:00:00Z");
    const delay = nextWhimsyDelayMs(now, 0, NO_NEW_MOON);
    const fireTime = new Date(now.getTime() + delay);
    const fireHour = pstHour(fireTime);

    expect(fireHour).toBeGreaterThanOrEqual(10.8);
    expect(fireHour).toBeLessThanOrEqual(11.9);
  });

  it("windowStartUtc: resolves to 6am PST/PDT on the given date's PST calendar day", () => {
    const winter = windowStartUtc(new Date("2026-02-10T10:00:00Z"));
    expect(pstHour(winter)).toBeCloseTo(6, 1);
    expect(pstDay(winter)).toBe("10");

    const summer = windowStartUtc(new Date("2026-07-10T17:00:00Z"));
    expect(pstHour(summer)).toBeCloseTo(6, 1);
    expect(pstDay(summer)).toBe("10");
  });
});

describe("nextWhimsyDelayMs simulation: exactly 6 posts land per day, none after 6pm PST", () => {
  it("running the chain start-to-finish for one PST day produces exactly 6 posts, all within the window", () => {
    let now = new Date("2026-02-10T13:00:00Z"); // midnight PST, well before window open
    let postsToday = 0;
    const fireHours: number[] = [];

    for (let tick = 0; tick < 6; tick++) {
      const delay = nextWhimsyDelayMs(now, postsToday, NO_NEW_MOON);
      now = new Date(now.getTime() + delay);
      fireHours.push(pstHour(now));
      postsToday += 1;
    }

    expect(fireHours).toHaveLength(6);
    for (const hour of fireHours) {
      expect(hour).toBeGreaterThanOrEqual(6);
      expect(hour).toBeLessThanOrEqual(18);
    }
    // strictly increasing -- no two posts fire at the same instant
    for (let i = 1; i < fireHours.length; i++) {
      expect(fireHours[i]!).toBeGreaterThan(fireHours[i - 1]!);
    }

    // the 7th delay (cap now met) rolls to the next PST calendar day
    const seventhDelay = nextWhimsyDelayMs(now, postsToday, NO_NEW_MOON);
    const seventhFire = new Date(now.getTime() + seventhDelay);
    expect(pstDay(seventhFire)).not.toBe(pstDay(now));
    expect(pstHour(seventhFire)).toBeCloseTo(6, 1);
  });
});

// ---- New Moon days: no whimsy ------------------------------------------------------------------

const MOSHIER = constants.SEFLG_MOSEPH | constants.SEFLG_SPEED;

describe("isNewMoonDay", () => {
  const newMoon = findNextExactMoonPhase(dateToJulianDayUT(new Date("2026-12-01T00:00:00Z")), "new_moon", MOSHIER).date;
  const dayLength = 24 * 3_600_000;

  it("is true all through the Pacific calendar day the New Moon falls on, false the days either side", () => {
    expect(isNewMoonDay(newMoon, MOSHIER)).toBe(true);
    // the same PST date at its 6am and 6pm window edges
    expect(isNewMoonDay(windowStartUtc(newMoon), MOSHIER)).toBe(true);
    expect(isNewMoonDay(new Date(windowStartUtc(newMoon).getTime() + 12 * 3_600_000 - 1000), MOSHIER)).toBe(true);
    expect(isNewMoonDay(new Date(newMoon.getTime() - dayLength), MOSHIER)).toBe(false);
    expect(isNewMoonDay(new Date(newMoon.getTime() + dayLength), MOSHIER)).toBe(false);
  });

  it("is true on exactly one day per lunation", () => {
    let count = 0;
    const start = new Date("2026-12-10T20:00:00Z").getTime();
    for (let day = 0; day < 30; day++) if (isNewMoonDay(new Date(start + day * dayLength), MOSHIER)) count++;
    expect(count).toBe(1);
  });
});

describe("nextWhimsyDelayMs on New Moon days", () => {
  // Stand-in for the ephemeris: Feb 12 2026 (Pacific) is "a New Moon day".
  const feb12 = (date: Date): boolean => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(date) === "2026-02-12";
  const opts = { isNewMoonDay: feb12 };

  it("posts nothing that day: mid-window with quota left rolls to the next day's 6am", () => {
    const now = new Date("2026-02-12T18:00:00Z"); // 10am PST on the New Moon day, 0 posts so far
    const fire = new Date(now.getTime() + nextWhimsyDelayMs(now, 0, opts));
    expect(pstDay(fire)).toBe("13");
    expect(pstHour(fire)).toBeCloseTo(6, 1);
  });

  it("and not even today's 6am when asked before the window opens", () => {
    const now = new Date("2026-02-12T10:00:00Z"); // 2am PST on the New Moon day
    const fire = new Date(now.getTime() + nextWhimsyDelayMs(now, 0, opts));
    expect(pstDay(fire)).toBe("13");
  });

  it("the evening before: rolls past the New Moon day to the day after it", () => {
    const now = new Date("2026-02-12T02:00:00Z"); // 6pm PST on Feb 11
    const fire = new Date(now.getTime() + nextWhimsyDelayMs(now, 6, opts));
    expect(pstDay(fire)).toBe("13");
    expect(pstHour(fire)).toBeCloseTo(6, 1);
  });

  it("is unchanged on an ordinary day", () => {
    const now = new Date("2026-02-10T10:00:00Z");
    const fire = new Date(now.getTime() + nextWhimsyDelayMs(now, 0, opts));
    expect(pstDay(fire)).toBe("10");
    expect(pstHour(fire)).toBeCloseTo(6, 1);
  });
});

describe("nextWhimsyDelayMs when a tick was held back (retryAfterMs)", () => {
  const retry = 5 * 60_000;

  it("retries soon, in the window, with quota left — instead of spacing the post hours out", () => {
    const now = new Date("2026-02-10T15:05:00Z"); // 7:05am PST
    expect(nextWhimsyDelayMs(now, 0, { ...NO_NEW_MOON, retryAfterMs: retry })).toBe(retry);
  });

  it("does not retry past 6pm — falls back to the normal rules", () => {
    const now = new Date("2026-02-11T01:58:00Z"); // 5:58pm PST: +5min = 6:03pm
    const delay = nextWhimsyDelayMs(now, 0, { ...NO_NEW_MOON, retryAfterMs: retry });
    expect(delay).toBeLessThanOrEqual(2 * 60_000 + 1); // squeezed to fit before 6pm, never the retry
  });

  it("does not retry when the daily cap is already met", () => {
    const now = new Date("2026-02-10T18:00:00Z");
    const fire = new Date(now.getTime() + nextWhimsyDelayMs(now, 6, { ...NO_NEW_MOON, retryAfterMs: retry }));
    expect(pstDay(fire)).not.toBe(pstDay(now));
  });
});
