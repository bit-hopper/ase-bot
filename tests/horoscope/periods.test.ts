import { describe, expect, it } from "vitest";
import { findNextExactMoonPhase, NOTABLE_MOON_PHASES } from "../../src/astro/moonPhaseExact.js";
import { dateToJulianDayUT } from "../../src/astro/ephemeris.js";
import { findDuePeriods, GRACE_MS } from "../../src/horoscope/periods.js";
import { pstHourOfDay, zonedWallTimeToUtc } from "../../src/whimsy/whimsyCadence.js";
import { daytimeNewMoon, earlyMorningNewMoon, morningNewMoon, minutes, TEST_FLAGS } from "./testMoons.js";

const pacific7am = (y: number, m: number, d: number): Date => zonedWallTimeToUtc(y, m, d, 7, "America/Los_Angeles");

describe("daily period", () => {
  const SEVEN = pacific7am(2026, 12, 2); // PST: 15:00Z

  it("is not due before 7:00am Pacific", () => {
    const due = findDuePeriods(new Date(SEVEN.getTime() - minutes(1)), TEST_FLAGS);
    expect(due.filter((p) => p.cadence === "daily")).toEqual([]);
  });

  it("is due from 7:00am, keyed by the Pacific calendar date, covering 7am → next 7am", () => {
    const [daily] = findDuePeriods(new Date(SEVEN.getTime() + minutes(1)), TEST_FLAGS).filter((p) => p.cadence === "daily");
    expect(daily!.periodKey).toBe("2026-12-02");
    expect(daily!.window.start).toEqual(SEVEN);
    expect(daily!.window.end).toEqual(pacific7am(2026, 12, 3));
    expect(daily!.releaseAt).toEqual(SEVEN);
  });

  it("is still due late within the grace window, and gone once past it", () => {
    const lateButOk = new Date(SEVEN.getTime() + GRACE_MS.daily - minutes(1));
    const tooLate = new Date(SEVEN.getTime() + GRACE_MS.daily);
    expect(findDuePeriods(lateButOk, TEST_FLAGS).some((p) => p.cadence === "daily")).toBe(true);
    expect(findDuePeriods(tooLate, TEST_FLAGS).some((p) => p.cadence === "daily")).toBe(false);
  });

  it("follows the Pacific calendar date across daylight saving (7am PDT is 14:00Z)", () => {
    const [daily] = findDuePeriods(new Date("2026-07-15T14:30:00Z"), TEST_FLAGS).filter((p) => p.cadence === "daily");
    expect(daily!.periodKey).toBe("2026-07-15");
    expect(daily!.window.start.toISOString()).toBe("2026-07-15T14:00:00.000Z");
  });
});

describe("phase threads release at the phase instant, at any hour (no 7:00am floor)", () => {
  it("a pre-7am New Moon sends monthly + weekly at its own instant, before the daily is even due", () => {
    const moon = earlyMorningNewMoon();
    expect(pstHourOfDay(moon)).toBeLessThan(7);
    const kinds = (at: Date) => findDuePeriods(at, TEST_FLAGS).map((p) => p.cadence);
    expect(kinds(new Date(moon.getTime() - minutes(1)))).not.toContain("monthly");
    expect(kinds(new Date(moon.getTime() + minutes(2)))).toEqual(["monthly", "weekly"]);
  });

  it("a daytime New Moon likewise releases at its own instant", () => {
    const moon = daytimeNewMoon();
    const kinds = (at: Date) => findDuePeriods(at, TEST_FLAGS).map((p) => p.cadence);
    expect(kinds(new Date(moon.getTime() - minutes(1)))).not.toContain("monthly");
    expect(kinds(new Date(moon.getTime() + minutes(2)))).toContain("monthly");
  });
});

describe("monthly and weekly periods", () => {
  const moon = daytimeNewMoon();

  it("monthly starts at the real New Moon instant and ends at the next real New Moon", () => {
    const [monthly] = findDuePeriods(new Date(moon.getTime() + minutes(5)), TEST_FLAGS).filter((p) => p.cadence === "monthly");
    expect(monthly).toBeDefined();
    expect(Math.abs(monthly!.window.start.getTime() - moon.getTime())).toBeLessThan(minutes(2));
    const next = findNextExactMoonPhase(dateToJulianDayUT(moon) + 1, "new_moon", TEST_FLAGS).date;
    expect(Math.abs(monthly!.window.end.getTime() - next.getTime())).toBeLessThan(minutes(2));
    expect(monthly!.periodKey).toMatch(/^new_moon@\d{4}-\d{2}-\d{2}$/);
    // a real lunation, not a fixed timer: ~29.2–29.9 days, and exactly the next New Moon
    const days = (monthly!.window.end.getTime() - monthly!.window.start.getTime()) / 86_400_000;
    expect(days).toBeGreaterThan(29);
    expect(days).toBeLessThan(30);
  });

  it("weekly runs from the principal phase to the very next principal phase (any of the four)", () => {
    const [weekly] = findDuePeriods(new Date(moon.getTime() + minutes(5)), TEST_FLAGS).filter((p) => p.cadence === "weekly");
    expect(weekly!.periodKey).toMatch(/^new_moon@/);
    const nextOfEach = NOTABLE_MOON_PHASES.filter((p) => p !== "new_moon").map((p) => findNextExactMoonPhase(dateToJulianDayUT(moon), p, TEST_FLAGS).date);
    const earliest = nextOfEach.reduce((a, b) => (a < b ? a : b));
    expect(Math.abs(weekly!.window.end.getTime() - earliest.getTime())).toBeLessThan(minutes(2));
    const days = (weekly!.window.end.getTime() - weekly!.window.start.getTime()) / 86_400_000;
    expect(days).toBeGreaterThan(6);
    expect(days).toBeLessThan(8.5);
  });

  it("every principal phase anchors a weekly thread, but only the New Moon anchors a monthly", () => {
    const first = findNextExactMoonPhase(dateToJulianDayUT(moon), "first_quarter", TEST_FLAGS).date;
    const due = findDuePeriods(new Date(first.getTime() + minutes(5)), TEST_FLAGS);
    expect(due.some((p) => p.cadence === "weekly" && p.periodKey.startsWith("first_quarter@"))).toBe(true);
    expect(due.some((p) => p.cadence === "monthly")).toBe(false);
  });

  it("is not due before its release, and is dropped once past the grace window", () => {
    const release = moon;
    expect(findDuePeriods(new Date(release.getTime() - minutes(1)), TEST_FLAGS).some((p) => p.cadence === "monthly")).toBe(false);
    expect(findDuePeriods(new Date(release.getTime() + GRACE_MS.monthly - minutes(1)), TEST_FLAGS).some((p) => p.cadence === "monthly")).toBe(true);
    expect(findDuePeriods(new Date(release.getTime() + GRACE_MS.monthly + minutes(1)), TEST_FLAGS).some((p) => p.cadence === "monthly")).toBe(false);
  });
});

describe("a New Moon morning (the collision case)", () => {
  it("a 7-10am New Moon that finds the daily still unposted makes monthly, weekly and daily all due, in that order", () => {
    const moon = morningNewMoon();
    const due = findDuePeriods(new Date(moon.getTime() + minutes(1)), TEST_FLAGS);
    const cadences = due.map((p) => p.cadence);
    expect(cadences).toEqual(["monthly", "weekly", "daily"]);
  });
});
