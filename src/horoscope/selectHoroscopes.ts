import { majorArcanaByPlanet, majorArcanaBySign } from "../data/majorArcana.js";
import { rulingPlanetOf } from "../data/rulingPlanet.js";
import { ZODIAC_SIGNS, type ZodiacSign } from "../data/types.js";
import { houseOf } from "../reading/houseSystem.js";
import { routeToDecan } from "../tarot/decanRouter.js";
import { buildCandidates } from "./candidates.js";
import { compareCandidates } from "./ranking.js";
import type { Cadence, Candidate, HoroscopeSelection, RecentHeadlinesLookup } from "./types.js";
import type { WindowScan } from "./windowScanner.js";

/**
 * The never-empty floor (§16): the sign's ruling planet, wherever it sits at the start of the
 * window, read as a house placement — `houseOf` + `houseDomain` supply the actual prose later.
 */
function houseFallback(scan: WindowScan, sign: ZodiacSign): Candidate {
  const planet = rulingPlanetOf(sign);
  const position = scan.startPositions[planet];
  return {
    sign,
    kind: "house_fallback",
    planet,
    isRulerEvent: false,
    planetSign: position.sign,
    degreeInSign: position.degreeInSign,
    isRetrograde: position.isRetrograde,
    house: houseOf(sign, position.sign),
    at: null,
    base: 0,
    weight: 0,
    retrogradeMultiplier: 1,
    anchorMultiplier: 1,
    repeatMultiplier: 1,
    score: 0,
    background: false,
  };
}

/** Moon-in-sign and ruler-house fallbacks have no planet-card of their own worth showing: use the sign's. */
export function usesSignCard(headline: Candidate): boolean {
  return headline.kind === "moon_in_sign" || headline.kind === "house_fallback";
}

/** Headline + supporting + tarot for one sign. */
export function selectHoroscope(scan: WindowScan, sign: ZodiacSign, cadence: Cadence, recent: RecentHeadlinesLookup): HoroscopeSelection {
  const ranked = buildCandidates(scan, sign, cadence, recent).sort(compareCandidates);

  const headline = ranked[0] ?? houseFallback(scan, sign);
  // The supporting line must be a different planet *and* therefore a different event.
  const supporting = ranked.find((c) => c.planet !== headline.planet) ?? null;

  const majorCard = usesSignCard(headline) ? majorArcanaBySign(sign) : majorArcanaByPlanet(headline.planet);
  const minorDecanCard = routeToDecan({ sign: headline.planetSign, degreeInSign: headline.degreeInSign });

  return { sign, cadence, headline, supporting, majorCard, minorDecanCard };
}

/** One selection per sign, in zodiac order. */
export function selectHoroscopes(scan: WindowScan, cadence: Cadence, recent: RecentHeadlinesLookup): HoroscopeSelection[] {
  return ZODIAC_SIGNS.map((sign) => selectHoroscope(scan, sign, cadence, recent));
}
