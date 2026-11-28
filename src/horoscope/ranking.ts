import { PLANETS, type Planet } from "../data/types.js";
import type { Cadence, Candidate, CandidateKind, HeadlineKey, WholeSignAspect } from "./types.js";

/**
 * §16 "Proposed headline ranking" — the numbers, in one place so they can be tuned together.
 * score = base × planetWeight[cadence] × (retrograde ? 1.25 : 1) × repeatPenalty
 */

export const BASE_SCORE = {
  /** S's own ruling planet ingresses or stations, anywhere in the zodiac. Ranks highest (decided 2026-11-27). */
  rulerEvent: 110,
  /** A planet ingresses into S, or stations while in S. */
  ingressOrStation: 100,
  /** New/Full Moon or an eclipse in S. */
  phaseOrEclipse: 90,
  /** First/Last Quarter in S. */
  quarterPhase: 70,
  /** A planet occupies S for part of the window. */
  occupancy: 80,
  /** A planet is in a whole-sign aspect to S. */
  aspect: 60,
  /** The Moon is in S (daily only). */
  moonInSign: 40,
} as const;

export const RETROGRADE_MULTIPLIER = 1.25;
export const REPEAT_PENALTY = 0.5;
/**
 * The phase a window *opens on* (a weekly thread starts at a principal phase; a monthly one at a New
 * Moon) gets a small boost so it isn't lost to a coincidental tie: an unboosted New Moon in S
 * scores 90, exactly a Mercury/Venus/Mars ingress or station at 100 × 0.9. ×1.15 puts the anchor
 * phase ahead of those (103.5 / 80.5 for quarters) but still below a retrograde station (112.5)
 * and a ruler event at weight 1.0 (110). Agreed 2026-11-27.
 */
export const ANCHOR_PHASE_MULTIPLIER = 1.15;
/** A headline repeats if it matches one of the sign's last N headlines for the same cadence. */
export const REPEAT_LOOKBACK = 3;

/** Approved 2026-11-27 (daily / weekly / monthly), including Moon = 0 for monthly. */
export const PLANET_WEIGHT: Record<Cadence, Record<Planet, number>> = {
  daily: { moon: 1.0, mercury: 0.9, venus: 0.9, mars: 0.9, sun: 0.6, jupiter: 0.5, saturn: 0.5, uranus: 0.4, neptune: 0.4, pluto: 0.4 },
  weekly: { moon: 0.3, mercury: 0.9, venus: 0.9, mars: 0.9, sun: 0.8, jupiter: 0.7, saturn: 0.7, uranus: 0.6, neptune: 0.6, pluto: 0.6 },
  monthly: { moon: 0, mercury: 0.7, venus: 0.7, mars: 0.7, sun: 1.0, jupiter: 1.0, saturn: 1.0, uranus: 1.0, neptune: 1.0, pluto: 1.0 },
};

/**
 * Lunar phases and eclipses are not "the Moon's" story at monthly scale (a monthly thread *starts*
 * on a New Moon), so they skip the Moon's cadence weight and score at a flat 1.0.
 * DRAFT — flagged for sign-off.
 */
export const LUMINARY_EVENT_WEIGHT = 1.0;

/**
 * Saturn–Pluto *aspects* to a sign last years: background, not news (§16). Their *occupancy* of the
 * sign itself is deliberately NOT background (softened 2026-11-27): "Saturn is in your sign" is the
 * defining story for that sign, so it competes on its normal score (weekly 56, monthly 80) instead
 * of being buried under every passing aspect. Their ingresses and stations were never background.
 */
const BACKGROUND_PLANETS: ReadonlySet<Planet> = new Set<Planet>(["saturn", "uranus", "neptune", "pluto"]);

export function isBackgroundCandidate(planet: Planet, kind: CandidateKind): boolean {
  return BACKGROUND_PLANETS.has(planet) && kind === "aspect";
}

/** Whole-sign distance (in signs, 0-6) → the §16 aspect it forms, or null (conjunction, semisextile, quincunx). */
export function wholeSignAspect(signDistance: number): WholeSignAspect | null {
  switch (signDistance) {
    case 2:
      return "sextile";
    case 3:
      return "square";
    case 4:
      return "trine";
    case 6:
      return "opposition";
    default:
      return null;
  }
}

export function aspectTone(aspect: WholeSignAspect): "harmonious" | "challenging" {
  return aspect === "sextile" || aspect === "trine" ? "harmonious" : "challenging";
}

/** Slowest first. Average daily motion: Pluto < Neptune < Uranus < Saturn < Jupiter < Mars < Sun < Venus < Mercury < Moon. */
const SLOWNESS_ORDER: readonly Planet[] = ["pluto", "neptune", "uranus", "saturn", "jupiter", "mars", "sun", "venus", "mercury", "moon"];

const KIND_ORDER: readonly CandidateKind[] = ["ingress", "station", "phase", "eclipse", "occupancy", "aspect", "moon_in_sign", "house_fallback"];

export function headlineKeyOf(candidate: Pick<Candidate, "planet" | "kind">): HeadlineKey {
  return { planet: candidate.planet, kind: candidate.kind };
}

export function isRepeat(key: HeadlineKey, recent: readonly HeadlineKey[]): boolean {
  return recent.slice(0, REPEAT_LOOKBACK).some((r) => r.planet === key.planet && r.kind === key.kind);
}

/** Scores are products of short decimals; rounding keeps 100×0.9 and 90×1.0 a genuine tie. */
export function roundScore(score: number): number {
  return Math.round(score * 1e6) / 1e6;
}

function slownessRank(planet: Planet): number {
  return SLOWNESS_ORDER.indexOf(planet);
}

/** A stable string for the last-resort tie-break so ordering never depends on insertion order. */
function discriminator(c: Candidate): string {
  const detail = c.kind === "aspect" ? c.aspect : c.kind === "phase" ? c.phase : c.kind === "eclipse" ? c.eclipse : c.kind === "station" ? c.direction : "";
  return `${c.at?.getTime() ?? 0}|${detail}|${c.planetSign}`;
}

/**
 * Best-first ordering, fully deterministic (mirrors tarot/impactScore.ts's `isBetterAnchor` style):
 * non-background before background → higher score → ruler event → slower planet → PLANETS order
 * → kind → a stable discriminator.
 */
export function compareCandidates(a: Candidate, b: Candidate): number {
  if (a.background !== b.background) return a.background ? 1 : -1;
  if (a.score !== b.score) return b.score - a.score;
  if (a.isRulerEvent !== b.isRulerEvent) return a.isRulerEvent ? -1 : 1;
  const slow = slownessRank(a.planet) - slownessRank(b.planet);
  if (slow !== 0) return slow;
  const order = PLANETS.indexOf(a.planet) - PLANETS.indexOf(b.planet);
  if (order !== 0) return order;
  const kind = KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind);
  if (kind !== 0) return kind;
  const da = discriminator(a);
  const db = discriminator(b);
  return da < db ? -1 : da > db ? 1 : 0;
}
