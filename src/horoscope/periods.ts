import { dateToJulianDayUT, DEFAULT_CALC_FLAGS } from "../astro/ephemeris.js";
import { findNextExactMoonPhase, findPreviousExactMoonPhase, NOTABLE_MOON_PHASES, type NotableMoonPhase } from "../astro/moonPhaseExact.js";
import { pstDateParts, pstHourOfDay, zonedWallTimeToUtc } from "../whimsy/whimsyCadence.js";
import type { Cadence, TimeWindow } from "./types.js";

/**
 * §16 anchors and windows. Pure functions of `now` — what is *due* is decided here, whether it was
 * already posted is decided against the DB elsewhere (schedule.ts / horoscopePostedLog.ts).
 *
 *   daily   = 7:00am America/Los_Angeles → next 7:00am, period_key = the calendar date
 *   weekly  = a principal lunar phase → the next principal phase
 *   monthly = a real New Moon instant → the next New Moon (never a 29.5-day timer)
 */

const TIMEZONE = "America/Los_Angeles";
const HOUR_MS = 60 * 60 * 1000;

/** Daily threads go out from 7:00am Pacific at the earliest. */
export const DAILY_RELEASE_HOUR = 7;

/**
 * Missed-tick grace (§16): a period still unposted this long after it became releasable is
 * skipped, never posted stale. Sized to the cadence — hours for daily, a day or two for the
 * lunar-anchored threads. The daily grace is wide enough for a full collision morning (monthly
 * 7:00 → weekly 7:45 → daily 8:30) plus a failed-and-retried post.
 */
export const GRACE_MS: Record<Cadence, number> = {
  daily: 6 * HOUR_MS,
  weekly: 36 * HOUR_MS,
  monthly: 36 * HOUR_MS,
};

export interface HoroscopePeriod {
  cadence: Cadence;
  /** Human-readable label: '2026-12-01' (daily) or 'new_moon@2026-12-20' (weekly/monthly). */
  periodKey: string;
  /** The window the horoscope describes: [start, end). */
  window: TimeWindow;
  /** Earliest moment the thread may go out. */
  releaseAt: Date;
  /** Not posted after this — beyond it the period is skipped. */
  deadline: Date;
}

/** Collision order (§16): the big picture first. */
export const CADENCE_ORDER: readonly Cadence[] = ["monthly", "weekly", "daily"];

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** The calendar date `days` after (y, m, d), as numbers. */
function addCalendarDays(year: number, month: number, day: number, days: number): { year: number; month: number; day: number } {
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1, day: shifted.getUTCDate() };
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function dailyRelease(year: number, month: number, day: number): Date {
  return zonedWallTimeToUtc(year, month, day, DAILY_RELEASE_HOUR, TIMEZONE);
}

function dailyPeriod(year: number, month: number, day: number): HoroscopePeriod {
  const start = dailyRelease(year, month, day);
  const next = addCalendarDays(year, month, day, 1);
  const end = dailyRelease(next.year, next.month, next.day);
  return {
    cadence: "daily",
    periodKey: `${year}-${pad(month)}-${pad(day)}`,
    window: { start, end },
    releaseAt: start,
    deadline: new Date(start.getTime() + GRACE_MS.daily),
  };
}

/**
 * When a phase-anchored thread may go out: the phase instant itself, except that nothing goes out
 * before 7:00am Pacific — a 3am New Moon posts at 7:00am. That is also what makes a New Moon morning
 * a genuine collision with the daily (monthly → weekly → daily, spec §16 "Same-day collisions").
 */
export function lunarReleaseAt(phaseInstant: Date): Date {
  if (pstHourOfDay(phaseInstant) >= DAILY_RELEASE_HOUR) return phaseInstant;
  const { year, month, day } = pstDateParts(phaseInstant);
  return dailyRelease(year, month, day);
}

/** The next principal phase (any of the four) strictly after `instant`. */
function nextPrincipalPhaseAfter(instant: Date, flags: number): Date {
  // +1h: step off the instant itself (exact-phase search resolves to ~1 minute) so the same phase
  // isn't found again, while every genuine neighbour is still ≥ ~6 days away.
  const fromJd = dateToJulianDayUT(instant) + 1 / 24;
  return NOTABLE_MOON_PHASES.map((phase) => findNextExactMoonPhase(fromJd, phase, flags).date).reduce((a, b) => (a < b ? a : b));
}

function nextNewMoonAfter(instant: Date, flags: number): Date {
  return findNextExactMoonPhase(dateToJulianDayUT(instant) + 1, "new_moon", flags).date;
}

function lunarPeriod(cadence: "weekly" | "monthly", phase: NotableMoonPhase, instant: Date, flags: number): HoroscopePeriod {
  const releaseAt = lunarReleaseAt(instant);
  const end = cadence === "monthly" ? nextNewMoonAfter(instant, flags) : nextPrincipalPhaseAfter(instant, flags);
  return {
    cadence,
    periodKey: `${phase}@${isoDate(instant)}`,
    window: { start: instant, end },
    releaseAt,
    deadline: new Date(releaseAt.getTime() + GRACE_MS[cadence]),
  };
}

/**
 * Every period that is releasable *now* (releaseAt ≤ now) and not yet past its deadline, in
 * collision order (monthly → weekly → daily). Whether each was already posted is the caller's
 * concern — this only answers "which periods could still go out".
 */
export function findDuePeriods(now: Date, flags: number = DEFAULT_CALC_FLAGS): HoroscopePeriod[] {
  const due: HoroscopePeriod[] = [];
  const nowJd = dateToJulianDayUT(now);

  // Checked on the cheap release/deadline numbers first, so the (pricier) window-end search only
  // runs for a period that can actually go out.
  const lunarIsDue = (cadence: "weekly" | "monthly", instant: Date): boolean => {
    const release = lunarReleaseAt(instant);
    return release <= now && now < new Date(release.getTime() + GRACE_MS[cadence]);
  };

  // monthly: the most recent New Moon
  const newMoon = findPreviousExactMoonPhase(nowJd, "new_moon", flags).date;
  if (lunarIsDue("monthly", newMoon)) due.push(lunarPeriod("monthly", "new_moon", newMoon, flags));

  // weekly: the most recent instance of each of the four principal phases
  for (const phase of NOTABLE_MOON_PHASES) {
    const instant = findPreviousExactMoonPhase(nowJd, phase, flags).date;
    if (lunarIsDue("weekly", instant)) due.push(lunarPeriod("weekly", phase, instant, flags));
  }

  // daily: today's. (The 6h grace never reaches into the next morning, so yesterday's can't be due.)
  const { year, month, day } = pstDateParts(now);
  const today = dailyPeriod(year, month, day);
  if (today.releaseAt <= now && now < today.deadline) due.push(today);

  return due.sort((a, b) => CADENCE_ORDER.indexOf(a.cadence) - CADENCE_ORDER.indexOf(b.cadence) || a.releaseAt.getTime() - b.releaseAt.getTime());
}
