import type { Planet, ZodiacSign } from "../data/types.js";
import { rulingPlanetOf } from "../data/rulingPlanet.js";
import { ZODIAC } from "../data/zodiac.js";
import { houseOf } from "../reading/houseSystem.js";
import {
  ANCHOR_PHASE_MULTIPLIER,
  BASE_SCORE,
  isBackgroundCandidate,
  isRepeat,
  LUMINARY_EVENT_WEIGHT,
  PLANET_WEIGHT,
  REPEAT_PENALTY,
  RETROGRADE_MULTIPLIER,
  roundScore,
  wholeSignAspect,
} from "./ranking.js";
import type { Cadence, Candidate, CandidateDetail, HeadlineKey, RecentHeadlinesLookup } from "./types.js";
import { PHASE_EDGE_SLACK_DAYS, planetSegments, type EclipseScan, type PhaseScan, type WindowScan } from "./windowScanner.js";

interface Draft {
  sign: ZodiacSign;
  planet: Planet;
  isRulerEvent: boolean;
  planetSign: ZodiacSign;
  degreeInSign: number;
  isRetrograde: boolean;
  at: Date | null;
  base: number;
  weight: number;
  anchored?: boolean;
  detail: CandidateDetail;
}

/** Whole-sign distance, 0-6. */
function signDistance(a: ZodiacSign, b: ZodiacSign): number {
  const diff = Math.abs(ZODIAC[a].order - ZODIAC[b].order);
  return Math.min(diff, 12 - diff);
}

const ONE_DAY_MS = 86_400_000;

/** True when `eclipse` is the eclipse of `phase` (new moon ↔ solar, full moon ↔ lunar, within a day). */
function eclipseCoversPhase(eclipse: EclipseScan, phase: PhaseScan): boolean {
  const matching = phase.phase === "new_moon" ? "solar" : phase.phase === "full_moon" ? "lunar" : null;
  return matching !== null && eclipse.eclipse === matching && Math.abs(eclipse.at.getTime() - phase.at.getTime()) < ONE_DAY_MS;
}

/** A phase that *is* an eclipse is reported once, as the eclipse. */
function isCoveredByEclipse(phase: PhaseScan, eclipses: readonly EclipseScan[]): boolean {
  return eclipses.some((e) => eclipseCoversPhase(e, phase));
}

const ANCHOR_TOLERANCE_MS = PHASE_EDGE_SLACK_DAYS * ONE_DAY_MS;

/** The phase this window opens on, if any (weekly: a principal phase; monthly: a New Moon). */
function isAnchorPhase(phase: PhaseScan, windowStart: Date): boolean {
  return Math.abs(phase.at.getTime() - windowStart.getTime()) <= ANCHOR_TOLERANCE_MS;
}

/**
 * Every scored candidate for one sign over the scanned window (§16 table). Score-0 candidates
 * (e.g. anything the Moon does in a monthly window) are dropped. Unordered — see `compareCandidates`.
 */
export function buildCandidates(scan: WindowScan, sign: ZodiacSign, cadence: Cadence, recentLookup: RecentHeadlinesLookup): Candidate[] {
  const recent = recentLookup.recent(sign, cadence);
  const drafts: Draft[] = [];
  const ruler = rulingPlanetOf(sign);

  const eclipses = scan.events.filter((e): e is EclipseScan => e.type === "eclipse");

  for (const event of scan.events) {
    switch (event.type) {
      case "ingress": {
        const isRulerEvent = event.planet === ruler;
        if (!isRulerEvent && event.toSign !== sign) break;
        drafts.push({
          sign,
          planet: event.planet,
          isRulerEvent,
          planetSign: event.toSign,
          degreeInSign: event.degreeInSign,
          isRetrograde: event.isRetrograde,
          at: event.at,
          base: isRulerEvent ? BASE_SCORE.rulerEvent : BASE_SCORE.ingressOrStation,
          weight: PLANET_WEIGHT[cadence][event.planet],
          detail: { kind: "ingress", fromSign: event.fromSign },
        });
        break;
      }
      case "station": {
        const isRulerEvent = event.planet === ruler;
        if (!isRulerEvent && event.sign !== sign) break;
        drafts.push({
          sign,
          planet: event.planet,
          isRulerEvent,
          planetSign: event.sign,
          degreeInSign: event.degreeInSign,
          isRetrograde: event.direction === "retrograde",
          at: event.at,
          base: isRulerEvent ? BASE_SCORE.rulerEvent : BASE_SCORE.ingressOrStation,
          weight: PLANET_WEIGHT[cadence][event.planet],
          detail: { kind: "station", direction: event.direction },
        });
        break;
      }
      case "phase": {
        if (event.sign !== sign || isCoveredByEclipse(event, eclipses)) break;
        const quarter = event.phase === "first_quarter" || event.phase === "last_quarter";
        drafts.push({
          sign,
          planet: "moon",
          isRulerEvent: false,
          planetSign: event.sign,
          degreeInSign: event.degreeInSign,
          isRetrograde: false,
          at: event.at,
          base: quarter ? BASE_SCORE.quarterPhase : BASE_SCORE.phaseOrEclipse,
          weight: LUMINARY_EVENT_WEIGHT,
          anchored: isAnchorPhase(event, scan.window.start),
          detail: { kind: "phase", phase: event.phase },
        });
        break;
      }
      case "eclipse": {
        if (event.sign !== sign) break;
        drafts.push({
          sign,
          planet: event.eclipse === "lunar" ? "moon" : "sun",
          isRulerEvent: false,
          planetSign: event.sign,
          degreeInSign: event.degreeInSign,
          isRetrograde: false,
          at: event.at,
          base: BASE_SCORE.phaseOrEclipse,
          weight: LUMINARY_EVENT_WEIGHT,
          // An eclipse stands in for its own New/Full Moon, so it inherits that phase's anchor boost.
          anchored: scan.events.some((p) => p.type === "phase" && eclipseCoversPhase(event, p) && isAnchorPhase(p, scan.window.start)),
          detail: { kind: "eclipse", eclipse: event.eclipse },
        });
        break;
      }
    }
  }

  // State-based candidates: where each body sits during the window.
  const segments = planetSegments(scan);
  for (const planet of Object.keys(segments) as Planet[]) {
    for (const segment of segments[planet]) {
      const common = {
        sign,
        planet,
        isRulerEvent: false,
        planetSign: segment.sign,
        degreeInSign: segment.degreeInSign,
        isRetrograde: segment.isRetrograde,
        at: null,
        weight: PLANET_WEIGHT[cadence][planet],
      };

      if (planet === "moon") {
        // The Moon's occupancy is the daily "Moon in S" row (40), not the generic 80 — and the Moon
        // forms no whole-sign aspect candidates (it would drown every other daily story). A Moon
        // that *entered* S during the window is covered by its ingress candidate instead.
        if (cadence === "daily" && segment.sign === sign && segment.startsAtWindowStart) {
          drafts.push({ ...common, base: BASE_SCORE.moonInSign, detail: { kind: "moon_in_sign" } });
        }
        continue;
      }

      if (segment.sign === sign) {
        // A segment that began with an ingress is already covered by that ingress's own candidate
        // (same planet, same sign); emitting occupancy too would resurface the story once the
        // repeat penalty knocks the ingress down.
        if (segment.startsAtWindowStart) {
          drafts.push({ ...common, base: BASE_SCORE.occupancy, detail: { kind: "occupancy" } });
        }
        continue;
      }

      const aspect = wholeSignAspect(signDistance(sign, segment.sign));
      if (aspect) {
        drafts.push({ ...common, base: BASE_SCORE.aspect, detail: { kind: "aspect", aspect } });
      }
    }
  }

  return drafts.flatMap((draft) => {
    const candidate = scoreDraft(draft, recent);
    return candidate ? [candidate] : [];
  });
}

function scoreDraft(draft: Draft, recent: readonly HeadlineKey[]): Candidate | null {
  // The ×1.25 rewards a retrograde *event* (station, ingress) or an aspect from a retrograde body.
  // Plain occupancy is exempt (2026-11-27): a planet merely sitting in a sign has no event to reward, and
  // retrograde Uranus/Neptune/Saturn/Pluto (~40% of the year) would otherwise score 100 monthly and
  // outrank a Full Moon in the sign (90).
  const retrogradeMultiplier = draft.isRetrograde && draft.detail.kind !== "occupancy" ? RETROGRADE_MULTIPLIER : 1;
  const anchorMultiplier = draft.anchored ? ANCHOR_PHASE_MULTIPLIER : 1;
  const repeatMultiplier = isRepeat({ planet: draft.planet, kind: draft.detail.kind }, recent) ? REPEAT_PENALTY : 1;
  const score = roundScore(draft.base * draft.weight * retrogradeMultiplier * anchorMultiplier * repeatMultiplier);
  if (score <= 0) return null;

  const { detail, anchored: _anchored, ...rest } = draft;
  return {
    ...rest,
    ...detail,
    house: houseOf(draft.sign, draft.planetSign),
    retrogradeMultiplier,
    anchorMultiplier,
    repeatMultiplier,
    score,
    background: isBackgroundCandidate(draft.planet, detail.kind),
  };
}
