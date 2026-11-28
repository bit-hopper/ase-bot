import { constants } from "sweph";
import { dateToJulianDayUT } from "../../src/astro/ephemeris.js";
import { findNextExactMoonPhase } from "../../src/astro/moonPhaseExact.js";
import { pstHourOfDay } from "../../src/whimsy/whimsyCadence.js";

/** Offline ephemeris for tests (production uses DEFAULT_CALC_FLAGS + initEphemeris). */
export const TEST_FLAGS = constants.SEFLG_MOSEPH | constants.SEFLG_SPEED;

/** Successive New Moons from `from`. */
export function newMoonsFrom(from: Date, count: number): Date[] {
  const moons: Date[] = [];
  let jd = dateToJulianDayUT(from);
  for (let i = 0; i < count; i++) {
    const moon = findNextExactMoonPhase(jd, "new_moon", TEST_FLAGS);
    moons.push(moon.date);
    jd = moon.jdUt + 1;
  }
  return moons;
}

/** A New Moon whose instant is before 7:00am Pacific: its monthly + weekly go out before the daily is even due. */
export function earlyMorningNewMoon(): Date {
  const found = newMoonsFrom(new Date("2026-12-01T00:00:00Z"), 24).find((m) => pstHourOfDay(m) < 7);
  if (!found) throw new Error("no early-morning New Moon in 24 cycles — widen the search");
  return found;
}

/** A New Moon between 7:00 and 10:00am Pacific: after the daily's release but with room for a full collision run before its 1:00pm grace ends. */
export function morningNewMoon(): Date {
  const found = newMoonsFrom(new Date("2026-12-01T00:00:00Z"), 48).find((m) => pstHourOfDay(m) >= 7 && pstHourOfDay(m) < 10);
  if (!found) throw new Error("no 7-10am New Moon in 48 cycles — widen the search");
  return found;
}

/** A New Moon at or after 7:00am Pacific. */
export function daytimeNewMoon(): Date {
  const found = newMoonsFrom(new Date("2026-12-01T00:00:00Z"), 24).find((m) => pstHourOfDay(m) >= 7);
  if (!found) throw new Error("no daytime New Moon in 24 cycles — widen the search");
  return found;
}

export const minutes = (n: number): number => n * 60_000;
export const hours = (n: number): number => n * 3_600_000;
