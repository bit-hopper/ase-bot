import type { PlanetPosition } from "../astro/ephemeris.js";
import { PLANETS, RETROGRADE_CAPABLE_PLANETS, type Planet, type ZodiacSign } from "../data/types.js";
import { registeredDecan } from "./decanCrossings.js";

export interface PlanetPhenomenaState {
  sign: ZodiacSign;
  isRetrograde: boolean;
  /** Last registered decan, 0-35 (see decanCrossings.ts). Absent on state written before decans were tracked. */
  decan?: number;
}

export type PhenomenaState = Record<Planet, PlanetPhenomenaState>;

export interface StationEvent {
  type: "station";
  planet: Planet;
  direction: "retrograde" | "direct";
  sign: ZodiacSign;
}

export interface IngressEvent {
  type: "ingress";
  planet: Planet;
  fromSign: ZodiacSign;
  toSign: ZodiacSign;
}

export type DetectedEvent = StationEvent | IngressEvent;

/** `previous` is the state last stored, so each body's decan keeps its crossing margin (decanCrossings.ts). */
export function toPhenomenaState(positions: Record<Planet, PlanetPosition>, previous?: PhenomenaState | null): PhenomenaState {
  const entries = PLANETS.map(
    (planet) =>
      [
        planet,
        {
          sign: positions[planet].sign,
          isRetrograde: positions[planet].isRetrograde,
          decan: registeredDecan(previous?.[planet]?.decan, positions[planet].longitude),
        },
      ] as const,
  );
  return Object.fromEntries(entries) as PhenomenaState;
}

const RETROGRADE_CAPABLE = new Set<Planet>(RETROGRADE_CAPABLE_PLANETS);

/**
 * Pure diff: given the last persisted state and freshly computed current positions, returns
 * every station/ingress that occurred in between. `previous === null` means a cold start (no
 * prior row ever written) — returns [] so a fresh deploy doesn't fire a false "event" for every
 * planet's current state.
 */
export function detectStationsAndIngresses(previous: PhenomenaState | null, current: Record<Planet, PlanetPosition>): DetectedEvent[] {
  if (previous === null) return [];

  const events: DetectedEvent[] = [];

  for (const planet of PLANETS) {
    const prev = previous[planet];
    const now = current[planet];

    if (prev.sign !== now.sign) {
      events.push({ type: "ingress", planet, fromSign: prev.sign, toSign: now.sign });
    }

    if (RETROGRADE_CAPABLE.has(planet) && prev.isRetrograde !== now.isRetrograde) {
      events.push({ type: "station", planet, direction: now.isRetrograde ? "retrograde" : "direct", sign: now.sign });
    }
  }

  return events;
}
