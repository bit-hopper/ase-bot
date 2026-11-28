import { findNextLunarEclipse, findNextSolarEclipse, julianDayToDate, type EclipseKind } from "../astro/eclipses.js";
import { computePlanetPosition, DEFAULT_CALC_FLAGS, dateToJulianDayUT, type PlanetPosition } from "../astro/ephemeris.js";
import { findNextExactMoonPhase, NOTABLE_MOON_PHASES, type NotableMoonPhase } from "../astro/moonPhaseExact.js";
import { PLANETS, type Planet, type ZodiacSign } from "../data/types.js";
import { detectStationsAndIngresses, toPhenomenaState } from "../phenomena/detectStationsAndIngresses.js";
import type { TimeWindow } from "./types.js";

/**
 * Everything in a window that a horoscope might headline, found by scanning *forward in time*.
 * (phenomena/ only diffs "now" against the last stored state; horoscopes post at the start of a
 * window and need the whole window's events up front — §16 "Implementation consequence".)
 */

export interface IngressScan {
  type: "ingress";
  planet: Planet;
  fromSign: ZodiacSign;
  toSign: ZodiacSign;
  at: Date;
  jdUt: number;
  /** Degree within `toSign` just after crossing — ≈0° going direct, ≈30° on a retrograde re-entry. */
  degreeInSign: number;
  isRetrograde: boolean;
}

export interface StationScan {
  type: "station";
  planet: Planet;
  direction: "retrograde" | "direct";
  sign: ZodiacSign;
  at: Date;
  jdUt: number;
  /** The station degree itself. */
  degreeInSign: number;
}

export interface PhaseScan {
  type: "phase";
  phase: NotableMoonPhase;
  at: Date;
  jdUt: number;
  /** The Moon's sign at the exact instant. */
  sign: ZodiacSign;
  degreeInSign: number;
}

export interface EclipseScan {
  type: "eclipse";
  eclipse: EclipseKind;
  at: Date;
  jdUt: number;
  /** Moon's sign for a lunar eclipse, Sun's for a solar one (matches astro/eclipses.ts). */
  sign: ZodiacSign;
  degreeInSign: number;
}

export type ScannedEvent = IngressScan | StationScan | PhaseScan | EclipseScan;

export interface WindowScan {
  window: TimeWindow;
  /** All ten bodies at `window.start`. */
  startPositions: Record<Planet, PlanetPosition>;
  /** Every event in the window, in time order. */
  events: ScannedEvent[];
  /** The calc flags the scan used, so downstream lookups stay consistent with it. */
  flags: number;
}

/** One-hour sampling for every body. Cheap (≈720 × 10 ephemeris calls for a 30-day window) and
 *  fine enough that an ingress-and-back-out inside one step would need a station within the
 *  same hour on a cusp. */
const STEP_DAYS = 1 / 24;

/** Event instants are refined by bisection to this resolution (10 seconds). */
const REFINE_TOLERANCE_DAYS = 10 / 86_400;

/**
 * moonPhaseExact.ts resolves phase instants only to ~1 minute, and a different search bracket can
 * land a few seconds either side of the same true instant. Without slack, the phase a weekly or
 * monthly window is *anchored on* (its own start) could fall just before `start` and be lost.
 * The same offset is applied to both edges so adjacent windows partition events without
 * double-counting or dropping one.
 */
export const PHASE_EDGE_SLACK_DAYS = 2 / 1440;

function bisectTransition(
  loJd: number,
  hiJd: number,
  planet: Planet,
  isNewState: (position: PlanetPosition) => boolean,
  flags: number,
): { midJd: number; hiPosition: PlanetPosition } {
  let lo = loJd;
  let hi = hiJd;
  while (hi - lo > REFINE_TOLERANCE_DAYS) {
    const mid = (lo + hi) / 2;
    if (isNewState(computePlanetPosition(mid, planet, flags))) hi = mid;
    else lo = mid;
  }
  return { midJd: (lo + hi) / 2, hiPosition: computePlanetPosition(hi, planet, flags) };
}

function scanIngressesAndStations(startJd: number, endJd: number, flags: number): ScannedEvent[] {
  const events: ScannedEvent[] = [];

  const sampleCount = Math.ceil((endJd - startJd) / STEP_DAYS);
  let prevJd = startJd;
  let prevPositions = computeAll(prevJd, flags);

  for (let i = 1; i <= sampleCount; i++) {
    const jd = Math.min(startJd + i * STEP_DAYS, endJd);
    const positions = computeAll(jd, flags);

    for (const detected of detectStationsAndIngresses(toPhenomenaState(prevPositions), positions)) {
      if (detected.type === "ingress") {
        const { midJd, hiPosition } = bisectTransition(prevJd, jd, detected.planet, (p) => p.sign !== detected.fromSign, flags);
        events.push({
          type: "ingress",
          planet: detected.planet,
          fromSign: detected.fromSign,
          toSign: detected.toSign,
          at: julianDayToDate(midJd),
          jdUt: midJd,
          degreeInSign: hiPosition.degreeInSign,
          isRetrograde: hiPosition.isRetrograde,
        });
      } else {
        const toRetrograde = detected.direction === "retrograde";
        const { midJd, hiPosition } = bisectTransition(prevJd, jd, detected.planet, (p) => p.isRetrograde === toRetrograde, flags);
        events.push({
          type: "station",
          planet: detected.planet,
          direction: detected.direction,
          sign: hiPosition.sign,
          at: julianDayToDate(midJd),
          jdUt: midJd,
          degreeInSign: hiPosition.degreeInSign,
        });
      }
    }

    prevJd = jd;
    prevPositions = positions;
  }

  return events;
}

function computeAll(jdUt: number, flags: number): Record<Planet, PlanetPosition> {
  return Object.fromEntries(PLANETS.map((planet) => [planet, computePlanetPosition(jdUt, planet, flags)])) as Record<Planet, PlanetPosition>;
}

/** Walks a "find the next X after jd" search across the window, applying the shared edge rule. */
function collectInWindow<T extends { jdUt: number }>(
  startJd: number,
  endJd: number,
  findNext: (fromJd: number) => T,
  advanceDays: number,
): T[] {
  const found: T[] = [];
  const lower = startJd - PHASE_EDGE_SLACK_DAYS;
  const upper = endJd - PHASE_EDGE_SLACK_DAYS;
  // Start an hour early so an event sitting just inside the lower edge is still caught.
  let from = startJd - 1 / 24;

  for (;;) {
    const event = findNext(from);
    if (event.jdUt >= upper) break;
    if (event.jdUt >= lower) found.push(event);
    from = event.jdUt + advanceDays;
  }
  return found;
}

function scanPhases(startJd: number, endJd: number, flags: number): PhaseScan[] {
  const scans: PhaseScan[] = [];

  for (const phase of NOTABLE_MOON_PHASES) {
    // Same phase recurs every ~29.5 days; +1 day is plenty to step past the one just found.
    const found = collectInWindow(startJd, endJd, (from) => findNextExactMoonPhase(from, phase, flags), 1);
    for (const event of found) {
      const moon = computePlanetPosition(event.jdUt, "moon", flags);
      scans.push({ type: "phase", phase, at: event.date, jdUt: event.jdUt, sign: moon.sign, degreeInSign: moon.degreeInSign });
    }
  }
  return scans;
}

function scanEclipses(startJd: number, endJd: number, flags: number): EclipseScan[] {
  const scans: EclipseScan[] = [];

  const lunar = collectInWindow(startJd, endJd, (from) => findNextLunarEclipse(from, flags), 1);
  for (const event of lunar) {
    scans.push({ type: "eclipse", eclipse: "lunar", at: event.date, jdUt: event.jdUt, sign: event.sign, degreeInSign: computePlanetPosition(event.jdUt, "moon", flags).degreeInSign });
  }

  const solar = collectInWindow(startJd, endJd, (from) => findNextSolarEclipse(from, flags), 1);
  for (const event of solar) {
    scans.push({ type: "eclipse", eclipse: "solar", at: event.date, jdUt: event.jdUt, sign: event.sign, degreeInSign: computePlanetPosition(event.jdUt, "sun", flags).degreeInSign });
  }

  return scans;
}

/**
 * Scans [window.start, window.end) for every ingress, station, principal Moon phase and eclipse,
 * plus a positions snapshot at the start. Ingresses and stations are found by sampling positions
 * and diffing consecutive samples with the existing phenomena detector, then bisected to ~10 s;
 * phases and eclipses come from the existing exact-instant searches.
 */
export function scanWindow(window: TimeWindow, flags: number = DEFAULT_CALC_FLAGS): WindowScan {
  const startJd = dateToJulianDayUT(window.start);
  const endJd = dateToJulianDayUT(window.end);
  if (!(endJd > startJd)) {
    throw new Error(`scanWindow: end (${window.end.toISOString()}) must be after start (${window.start.toISOString()})`);
  }

  const events: ScannedEvent[] = [
    ...scanIngressesAndStations(startJd, endJd, flags),
    ...scanPhases(startJd, endJd, flags),
    ...scanEclipses(startJd, endJd, flags),
  ];
  events.sort((a, b) => a.jdUt - b.jdUt);

  return { window, startPositions: computeAll(startJd, flags), events, flags };
}

/** A stretch of the window during which a body sits in one sign. */
export interface PlanetSegment {
  sign: ZodiacSign;
  from: Date;
  /** The body's degree at `from` (the window start for the first segment, the ingress for later ones). */
  degreeInSign: number;
  isRetrograde: boolean;
  /** True for the first segment — the sign the body was already in when the window opened. */
  startsAtWindowStart: boolean;
}

/** Each body's sign-by-sign path through the window (first segment = its sign at the start). */
export function planetSegments(scan: WindowScan): Record<Planet, PlanetSegment[]> {
  const segments = Object.fromEntries(
    PLANETS.map((planet) => {
      const position = scan.startPositions[planet];
      const first: PlanetSegment = {
        sign: position.sign,
        from: scan.window.start,
        degreeInSign: position.degreeInSign,
        isRetrograde: position.isRetrograde,
        startsAtWindowStart: true,
      };
      return [planet, [first]];
    }),
  ) as Record<Planet, PlanetSegment[]>;

  for (const event of scan.events) {
    if (event.type !== "ingress") continue;
    segments[event.planet].push({
      sign: event.toSign,
      from: event.at,
      degreeInSign: event.degreeInSign,
      isRetrograde: event.isRetrograde,
      startsAtWindowStart: false,
    });
  }
  return segments;
}
