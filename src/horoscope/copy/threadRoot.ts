import { computeMoonPhase, moonElongation } from "../../astro/moonPhase.js";
import type { MoonPhase, ZodiacSign } from "../../data/types.js";
import { titleCase } from "../../output/textUtils.js";
import type { Cadence, TimeWindow } from "../types.js";
import { seededIndex } from "./frames.js";

/**
 * The first post of every horoscope thread (spec §16 "Thread root post"): one opener per cadence, about
 * four variants each, carrying the date and a one-line sky summary. The Full Moon only headlines the sign
 * it falls in, so the root is where the *whole* sky's lunar mood gets mentioned.
 *
 * Slots: `{date}` the day (daily) or span (weekly / monthly) · `{moon}` "a Waxing Gibbous Moon in Virgo" ·
 * `{sun}` "the Sun in Sagittarius". Every root is one post (≤ 300 graphemes), speaks to the whole zodiac
 * rather than one sign, points readers down the thread, and closes with 🪐 like every horoscope post.
 *
 * Unlike the advice lines, roots may name the cadence and time: that is their whole job.
 */

/** The cue every root closes with. */
export const THREAD_CLOSER = "🪐";

/** Where a thread's dates are written: the bot's Pacific clock, the same one that decides when threads go out. */
const DATE_ZONE = "America/Los_Angeles";

export const ROOT_VARIANTS: Record<Cadence, readonly string[]> = {
  daily: [
    "Hello horoscope hotties. Your horoscopes for {date} are here, under {moon}, with {sun}. Find your sign below 🪐",
    "A new day, a fresh sky. {date} brings {moon} and {sun}. Your sign's horoscope is waiting in the thread 🪐",
    "{date}: look up and take a breath. The sky holds {moon}, with {sun}. Read your sign below 🪐",
    "Here's the sky for {date}: {moon}, and {sun}. Take what resonates and leave the rest. Your sign is in the replies 🪐",
  ],
  weekly: [
    "A new week of sky begins with {moon}. Your horoscopes for {date} are in the thread; find your sign below 🪐",
    "{date}: {moon} opens the week, with {sun}. Settle in and scroll through the replies to find yours 🪐",
    "Your weekly horoscopes are here for {date}. The week begins under {moon}, with {sun}. Your sign is waiting below 🪐",
    "This week's sky starts with {moon}, and {sun}. Horoscopes for {date}; read your sign in the thread 🪐",
  ],
  monthly: [
    "A new lunar cycle begins with {moon}. Your monthly horoscopes for {date} are in the thread; find your sign below 🪐",
    "A clean slate for the month ahead, {date}: {moon}, with {sun}. Set an intention, then scroll the replies to find your sign 🪐",
    "The Moon starts a new cycle: {moon}, with {sun}. Your horoscopes for {date} are waiting below 🪐",
    "The lunar month of {date} opens under {moon}, with {sun}. Read your sign in the thread and plant something good 🪐",
  ],
};

/** Everything a root says about the sky: three plain facts, computed once by the assembler. */
export interface RootSky {
  sunSign: ZodiacSign;
  moonSign: ZodiacSign;
  moonPhase: MoonPhase;
}

/** The Moon's phase as a noun phrase ("Full Moon", "Waxing Gibbous Moon"). */
export const MOON_PHASE_NAME: Record<MoonPhase, string> = {
  new_moon: "New Moon",
  waxing_crescent: "Waxing Crescent Moon",
  first_quarter: "First Quarter Moon",
  waxing_gibbous: "Waxing Gibbous Moon",
  full_moon: "Full Moon",
  waning_gibbous: "Waning Gibbous Moon",
  last_quarter: "Last Quarter Moon",
  waning_crescent: "Waning Crescent Moon",
  dark_moon: "Dark Moon",
};

const PRINCIPAL_PHASES: readonly MoonPhase[] = ["new_moon", "first_quarter", "full_moon", "last_quarter"];

/**
 * The sky behind a root, from the Sun's and Moon's positions at the window's start. Weekly and monthly
 * windows begin *on* a principal phase, but the exact-phase search is only good to about a minute, so the
 * elongation is snapped to the nearest principal phase (the 8-phase classifier would call 359.99° a "Dark
 * Moon"). Daily windows take the ordinary classification.
 */
export function rootSkyFrom(
  cadence: Cadence,
  sun: { sign: ZodiacSign; longitude: number },
  moon: { sign: ZodiacSign; longitude: number },
): RootSky {
  const elongation = moonElongation(sun.longitude, moon.longitude);
  const moonPhase = cadence === "daily" ? computeMoonPhase(sun.longitude, moon.longitude) : PRINCIPAL_PHASES[Math.round(elongation / 90) % 4]!;
  return { sunSign: sun.sign, moonSign: moon.sign, moonPhase };
}

const WEEKDAY_DATE = new Intl.DateTimeFormat("en-US", { timeZone: DATE_ZONE, weekday: "short", month: "short", day: "numeric" });
const PLAIN_DATE = new Intl.DateTimeFormat("en-US", { timeZone: DATE_ZONE, month: "short", day: "numeric" });

function formatDate(date: Date, withWeekday: boolean): string {
  return (withWeekday ? WEEKDAY_DATE : PLAIN_DATE).format(date);
}

const MONTH_OF = new Intl.DateTimeFormat("en-US", { timeZone: DATE_ZONE, month: "short" });
const DAY_OF = new Intl.DateTimeFormat("en-US", { timeZone: DATE_ZONE, day: "numeric" });

/**
 * "Fri, Nov 27" for a daily; "Nov 27 to Dec 4" for a weekly or monthly span, with the
 * month said once when both ends share it ("Dec 8 to 16").
 */
export function rootDateLabel(cadence: Cadence, window: TimeWindow): string {
  if (cadence === "daily") return formatDate(window.start, true);
  const from = formatDate(window.start, false);
  const sameMonth = MONTH_OF.format(window.start) === MONTH_OF.format(window.end);
  return `${from} to ${sameMonth ? DAY_OF.format(window.end) : formatDate(window.end, false)}`;
}

const DAY_MS = 86_400_000;

/**
 * Which variant opens this period. A pure function of the period, never random, so a resumed thread
 * rebuilds exactly the root it already posted. Dailies rotate by day number (consecutive days can never
 * repeat an opener); weekly and monthly windows are irregular, so they hash their start date.
 */
export function pickRootVariant(cadence: Cadence, window: TimeWindow): number {
  const count = ROOT_VARIANTS[cadence].length;
  if (cadence === "daily") return Math.floor(window.start.getTime() / DAY_MS) % count;
  return seededIndex(`${cadence}|${window.start.toISOString().slice(0, 10)}`, count);
}

/** The finished root post for one period. */
export function renderThreadRoot(cadence: Cadence, window: TimeWindow, sky: RootSky): string {
  return renderRootVariant(cadence, pickRootVariant(cadence, window), window, sky);
}

/** One specific variant, rendered. Exists so tests can price every variant, not just the ones a date happens to pick. */
export function renderRootVariant(cadence: Cadence, variant: number, window: TimeWindow, sky: RootSky): string {
  const template = ROOT_VARIANTS[cadence][variant];
  if (template === undefined) throw new Error(`No ${cadence} root variant #${variant}`);
  const slots: Record<string, string> = {
    date: rootDateLabel(cadence, window),
    moon: `a ${MOON_PHASE_NAME[sky.moonPhase]} in ${titleCase(sky.moonSign)}`,
    sun: `the Sun in ${titleCase(sky.sunSign)}`,
  };
  return template.replace(/\{(\w+)\}/g, (_match, name: string) => {
    const value = slots[name];
    if (value === undefined) throw new Error(`Root slot {${name}} has no value in "${template}"`);
    return value;
  });
}
