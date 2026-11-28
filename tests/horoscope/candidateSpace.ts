import { NOTABLE_MOON_PHASES } from "../../src/astro/moonPhaseExact.js";
import { rulingPlanetOf } from "../../src/data/rulingPlanet.js";
import { PLANETS, RETROGRADE_CAPABLE_PLANETS, ZODIAC_SIGNS, type Planet, type ZodiacSign } from "../../src/data/types.js";
import { ZODIAC } from "../../src/data/zodiac.js";
import { houseOf } from "../../src/reading/houseSystem.js";
import { wholeSignAspect } from "../../src/horoscope/ranking.js";
import type { Candidate } from "../../src/horoscope/types.js";
import { makeCandidate } from "./copyLint.js";

function signDistance(a: ZodiacSign, b: ZodiacSign): number {
  const diff = Math.abs(ZODIAC[a].order - ZODIAC[b].order);
  return Math.min(diff, 12 - diff);
}

/**
 * Every candidate the engine can produce for one addressee, with the real linkages: a planet's ingress or
 * station reaches a sign's reply only when it enters/stations IN that sign, unless it is that sign's ruling
 * planet (then anywhere); occupancy, phases, eclipses and Moon-in-sign are always in the reader's own sign;
 * an aspect needs a sign 2, 3, 4 or 6 away; the Moon has no occupancy or aspect candidates.
 */
export function candidatesFor(addressee: ZodiacSign): Candidate[] {
  const ruler = rulingPlanetOf(addressee);
  const out: Candidate[] = [];
  const make = (planet: Planet, planetSign: ZodiacSign, extra: Record<string, unknown>, isRulerEvent = false) =>
    out.push(makeCandidate({ ...extra, sign: addressee, planet, planetSign, house: houseOf(addressee, planetSign), isRulerEvent }));

  for (const planet of PLANETS) {
    const isRuler = planet === ruler;
    for (const planetSign of isRuler ? ZODIAC_SIGNS : [addressee]) {
      make(planet, planetSign, { kind: "ingress", fromSign: "aries" }, isRuler);
      if (RETROGRADE_CAPABLE_PLANETS.includes(planet)) {
        make(planet, planetSign, { kind: "ingress", fromSign: "aries", isRetrograde: true }, isRuler);
        make(planet, planetSign, { kind: "station", direction: "retrograde", isRetrograde: true }, isRuler);
        make(planet, planetSign, { kind: "station", direction: "direct" }, isRuler);
      }
    }
  }
  for (const planet of PLANETS.filter((p) => p !== "moon")) {
    make(planet, addressee, { kind: "occupancy" });
    for (const planetSign of ZODIAC_SIGNS) {
      const aspect = wholeSignAspect(signDistance(addressee, planetSign));
      if (aspect) make(planet, planetSign, { kind: "aspect", aspect });
    }
  }
  for (const phase of NOTABLE_MOON_PHASES) make("moon", addressee, { kind: "phase", phase });
  make("moon", addressee, { kind: "eclipse", eclipse: "lunar" });
  make("sun", addressee, { kind: "eclipse", eclipse: "solar" });
  make("moon", addressee, { kind: "moon_in_sign" });
  // The ruler-house fallback: the sign's ruling planet, wherever it sits (any of the 12 signs → any of the 12 houses).
  for (const planetSign of ZODIAC_SIGNS) make(ruler, planetSign, { kind: "house_fallback" });
  return out;
}
