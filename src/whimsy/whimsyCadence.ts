import { dateToJulianDayUT, DEFAULT_CALC_FLAGS } from "../astro/ephemeris.js";
import { findPreviousExactMoonPhase } from "../astro/moonPhaseExact.js";
import { randomFloat } from "../random/csprng.js";

/** §2 round 5: a hard cap on posts/day, confined to a 6am-6pm PST window — supersedes round 4's
 *  self-bounding "~5 posts/day, 6am-9pm, ~3h spacing," which only ever approximated its target
 *  count. The cap was 6 (half the zodiac), cut to 3 and then 2 for the horoscope upgrade (spec
 *  §16, 2026-11-27), restored to 6 on 2026-12-10 alongside the sign-tarot whimsy format, and set to 3 on 2026-12-11. */
const TIMEZONE = "America/Los_Angeles";
const WINDOW_START_HOUR = 6;
const WINDOW_END_HOUR = 18;
const POSTS_PER_DAY = 3;
/** Uniform +/- jitter around the day's ideal spacing, so posts don't land on the exact clock hour
 *  every time. */
const JITTER_HOURS = 0.5;
/** Floor on the computed spacing, purely to guarantee a positive delay -- not a pacing target. */
const MIN_SPACING_HOURS = 1 / 60;

export function pstDateParts(date: Date): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const get = (type: string): number => Number(parts.find((p) => p.type === type)!.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

/** Current PST wall-clock time as a decimal hour (e.g. 14.5 = 2:30pm). */
export function pstHourOfDay(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TIMEZONE, hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(date);
  const get = (type: string): number => Number(parts.find((p) => p.type === type)!.value);
  const hour = get("hour");
  return (hour === 24 ? 0 : hour) + get("minute") / 60;
}

/** `timeZone`'s UTC offset (in ms; negative west of UTC, so PST is -8h) at the instant `utcDate`.
 *  Formats `utcDate` into the zone's wall-clock numbers, then re-reads those same numbers as if
 *  they were UTC — the difference is the offset. Only ever calls formatToParts (UTC -> zoned,
 *  which Intl does reliably and deterministically); never round-trips through `new Date(string)`,
 *  whose parsing depends on the host's own local timezone rather than a fixed rule. */
function zoneOffsetMs(utcDate: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(utcDate);
  const get = (type: string): string => parts.find((p) => p.type === type)!.value;
  const hour = get("hour") === "24" ? "00" : get("hour");
  const wallClockAsUtc = Date.UTC(Number(get("year")), Number(get("month")) - 1, Number(get("day")), Number(hour), Number(get("minute")), Number(get("second")));
  return wallClockAsUtc - utcDate.getTime();
}

/** Converts a wall-clock (year, month, day, hour) in `timeZone` to the equivalent UTC Date. Node's
 *  Intl API only converts UTC -> zoned wall time, not the reverse, so this guesses UTC == the
 *  target wall-clock numbers, measures the zone's actual offset at that guess, and corrects once.
 *  Safe with a single pass here because the only callers (6am/6pm) never land in the 1-3am window
 *  where a DST transition could make the offset itself ambiguous on the transition day. */
export function zonedWallTimeToUtc(year: number, month: number, day: number, hour: number, timeZone: string): Date {
  const guess = new Date(Date.UTC(year, month - 1, day, hour, 0));
  const offsetMs = zoneOffsetMs(guess, timeZone);
  return new Date(guess.getTime() - offsetMs);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

/** The UTC instant of `referenceDate`'s own PST calendar day's window open (6am PST). Also used by
 *  processWhimsyPost.ts as the cutoff for counting how many whimsy posts have gone out "today". */
export function windowStartUtc(referenceDate: Date): Date {
  const { year, month, day } = pstDateParts(referenceDate);
  return zonedWallTimeToUtc(year, month, day, WINDOW_START_HOUR, TIMEZONE);
}

/**
 * True when a New Moon falls on `date`'s Pacific calendar day. Whimsy stays quiet that day: it is
 * the day the monthly, weekly and daily horoscope threads all go out (spec §16).
 */
export function isNewMoonDay(date: Date, calcFlags: number = DEFAULT_CALC_FLAGS): boolean {
  const { year, month, day } = pstDateParts(date);
  const dayStart = zonedWallTimeToUtc(year, month, day, 0, TIMEZONE);
  const nextDayStart = zonedWallTimeToUtc(year, month, day + 1, 0, TIMEZONE); // Date.UTC normalises day overflow
  const latestNewMoon = findPreviousExactMoonPhase(dateToJulianDayUT(nextDayStart), "new_moon", calcFlags).date;
  return latestNewMoon >= dayStart;
}

export interface WhimsyDelayOptions {
  /** Test seam — defaults to the real ephemeris-backed isNewMoonDay. */
  isNewMoonDay?: (date: Date) => boolean;
  /**
   * The tick was held back (e.g. to keep clear of a horoscope thread): if there is still quota and
   * `now + retryAfterMs` is still inside today's window, try again that soon instead of spacing the
   * post hours out.
   */
  retryAfterMs?: number;
}

/** Delay until the next 6am window that is not a New Moon day (never more than a few iterations:
 *  New Moons are ~29.5 days apart). */
function delayToNextOpenWindow(now: Date, skipDay: (date: Date) => boolean): number {
  for (let days = 1; days <= 3; days++) {
    const candidate = addDays(now, days);
    if (!skipDay(candidate)) return windowStartUtc(candidate).getTime() - now.getTime();
  }
  return windowStartUtc(addDays(now, 1)).getTime() - now.getTime();
}

/**
 * Computes the delay in ms until the next whimsy post should fire, given the current time and how
 * many whimsy posts have already gone out since today's window opened (round 5: a hard cap, not a
 * self-bounding approximation).
 *
 * - On a New Moon day (Pacific calendar date) there are no whimsy posts at all: waits for the next
 *   window that isn't one.
 * - If the cap is already met, or `now` is at/past 6pm PST, waits for tomorrow's 6am PST window
 *   (or the first later one that isn't a New Moon day).
 * - If `now` is before 6am PST, waits for today's 6am PST window.
 * - Otherwise, spaces the remaining posts evenly across the remaining window time (so a delayed
 *   tick compresses the remaining spacing rather than dropping a post or overrunning past 6pm),
 *   with jitter layered on top so posts don't land on the exact clock hour every time.
 */
export function nextWhimsyDelayMs(now: Date, postsToday: number, options: WhimsyDelayOptions = {}): number {
  const skipDay = options.isNewMoonDay ?? ((date: Date) => isNewMoonDay(date));
  if (skipDay(now)) return delayToNextOpenWindow(now, skipDay);

  const nowPstHour = pstHourOfDay(now);
  const capReached = postsToday >= POSTS_PER_DAY;
  const beforeWindow = nowPstHour < WINDOW_START_HOUR;
  const afterWindow = nowPstHour >= WINDOW_END_HOUR;

  if (capReached || afterWindow) {
    return delayToNextOpenWindow(now, skipDay);
  }
  if (beforeWindow) {
    return windowStartUtc(now).getTime() - now.getTime();
  }

  if (options.retryAfterMs !== undefined && nowPstHour + options.retryAfterMs / 3_600_000 < WINDOW_END_HOUR) {
    return options.retryAfterMs;
  }

  const remainingSlots = POSTS_PER_DAY - postsToday;
  const remainingWindowHours = WINDOW_END_HOUR - nowPstHour;
  const idealSpacingHours = remainingWindowHours / remainingSlots;
  const jitter = (randomFloat() * 2 - 1) * JITTER_HOURS; // uniform in [-0.5, +0.5]
  const spacingHours = Math.min(Math.max(idealSpacingHours + jitter, MIN_SPACING_HOURS), remainingWindowHours);

  return spacingHours * 60 * 60 * 1000;
}
