import type { PlanetPosition } from "../astro/ephemeris.js";
import { PLANETS, type Planet } from "../data/types.js";
import type { PhenomenaState } from "./detectStationsAndIngresses.js";

/**
 * Decan crossings: a body passing a multiple of 10 degrees of ecliptic longitude, which changes its Minor Arcana
 * card (36 decans, index 0-35 = sign index * 3 + decan - 1, the order of DECAN_MATRIX).
 *
 * A crossing registers only once the body is this far past the boundary. Without the margin a body parked on a
 * boundary near a station could cross back and forth between two 2-hour checks and post every time; with it the
 * stored decan only changes when the body has really left. 0.1 degrees is under 2 hours of the fastest body that
 * can station (Mercury) and about 11 minutes of the Moon, so the delay is not noticeable.
 */
export const DECAN_HYSTERESIS_DEGREES = 0.1;

const DECAN_SPAN = 10;
const DECAN_COUNT = 36;

export function decanIndexOf(longitude: number): number {
  return Math.floor((((longitude % 360) + 360) % 360) / DECAN_SPAN) % DECAN_COUNT;
}

/**
 * The decan to record for a body at `longitude`, given the one recorded last time. Stays on `previousDecan`
 * while the body is inside it or within the margin on either side; `undefined` (no prior record) just takes the
 * body's raw decan.
 */
export function registeredDecan(previousDecan: number | undefined, longitude: number): number {
  if (previousDecan === undefined) return decanIndexOf(longitude);
  const offset = (((longitude - previousDecan * DECAN_SPAN) % 360) + 360) % 360;
  if (offset < DECAN_SPAN + DECAN_HYSTERESIS_DEGREES || offset > 360 - DECAN_HYSTERESIS_DEGREES) return previousDecan;
  return decanIndexOf(longitude);
}

export interface DecanCrossingEvent {
  type: "decanCrossing";
  planet: Planet;
  fromDecan: number;
  toDecan: number;
  direction: "forward" | "backward";
  /** The crossing is also a sign change (0 to 30 degrees wraps), so an ingress post goes out beside it. */
  signChange: boolean;
}

/**
 * Pure diff of the last persisted decans against fresh positions. `previous === null` is a cold start and a body
 * with no recorded decan is a first sighting; both return no event (the state write seeds them), so a fresh
 * deploy can't announce a crossing for every body. Direction is the shorter way round the 36-decan wheel, so
 * Pisces' last decan to Aries' first is forward.
 */
export function detectDecanCrossings(previous: PhenomenaState | null, current: Record<Planet, PlanetPosition>): DecanCrossingEvent[] {
  if (previous === null) return [];

  const events: DecanCrossingEvent[] = [];
  for (const planet of PLANETS) {
    const fromDecan = previous[planet].decan;
    if (fromDecan === undefined) continue;

    const toDecan = registeredDecan(fromDecan, current[planet].longitude);
    if (toDecan === fromDecan) continue;

    const forwardSteps = (toDecan - fromDecan + DECAN_COUNT) % DECAN_COUNT;
    events.push({
      type: "decanCrossing",
      planet,
      fromDecan,
      toDecan,
      direction: forwardSteps <= DECAN_COUNT / 2 ? "forward" : "backward",
      signChange: Math.floor(fromDecan / 3) !== Math.floor(toDecan / 3),
    });
  }
  return events;
}
