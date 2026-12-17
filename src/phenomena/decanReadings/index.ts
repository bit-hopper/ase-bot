import { MINOR_CARD_GLOSS } from "../../horoscope/copy/cards.js";
import type { Planet } from "../../data/types.js";
import { JUPITER_DECAN_READINGS } from "./jupiter.js";
import { MARS_DECAN_READINGS } from "./mars.js";
import { MERCURY_DECAN_READINGS } from "./mercury.js";
import { MOON_DECAN_READINGS } from "./moon.js";
import { NEPTUNE_DECAN_READINGS } from "./neptune.js";
import { PLUTO_DECAN_READINGS } from "./pluto.js";
import { SATURN_DECAN_READINGS } from "./saturn.js";
import { SUN_DECAN_READINGS } from "./sun.js";
import { URANUS_DECAN_READINGS } from "./uranus.js";
import { VENUS_DECAN_READINGS } from "./venus.js";

/**
 * Per-body readings for a decan crossing: what it means for that body to move into that card, keyed by
 * `DecanEntry.cardKey`. Authored one body at a time, so a body missing here (or a card missing for it) falls back to
 * the card's horoscope gloss rather than posting no reading.
 */
export const DECAN_TRANSIT_READINGS: Partial<Record<Planet, Record<string, string>>> = {
  moon: MOON_DECAN_READINGS,
  sun: SUN_DECAN_READINGS,
  mercury: MERCURY_DECAN_READINGS,
  venus: VENUS_DECAN_READINGS,
  mars: MARS_DECAN_READINGS,
  jupiter: JUPITER_DECAN_READINGS,
  saturn: SATURN_DECAN_READINGS,
  uranus: URANUS_DECAN_READINGS,
  neptune: NEPTUNE_DECAN_READINGS,
  pluto: PLUTO_DECAN_READINGS,
};

export function decanTransitReading(planet: Planet, cardKey: string): string {
  const reading = DECAN_TRANSIT_READINGS[planet]?.[cardKey] ?? MINOR_CARD_GLOSS[cardKey];
  if (!reading) throw new Error(`No decan reading for ${planet} in ${cardKey}`);
  return reading;
}
