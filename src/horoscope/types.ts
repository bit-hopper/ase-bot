import type { DecanEntry, Planet, ZodiacSign } from "../data/types.js";
import type { MajorArcanaEntry } from "../data/majorArcana.js";
import type { EclipseKind } from "../astro/eclipses.js";
import type { NotableMoonPhase } from "../astro/moonPhaseExact.js";

/** §16 — how long a horoscope thread covers. The cadence picks the planet-weight column. */
export type Cadence = "daily" | "weekly" | "monthly";

export const CADENCES: readonly Cadence[] = ["daily", "weekly", "monthly"];

/** A forward-looking span of time: `start` inclusive, `end` exclusive. */
export interface TimeWindow {
  start: Date;
  end: Date;
}

/** The four whole-sign aspects of the §16 ranking table, named by how many signs apart they are. */
export type WholeSignAspect = "sextile" | "square" | "trine" | "opposition";

export type CandidateKind =
  | "ingress"
  | "station"
  | "occupancy"
  | "aspect"
  | "phase"
  | "eclipse"
  | "moon_in_sign"
  | "house_fallback";

/** What a candidate is "about", beyond its kind. `kind` is the discriminant. */
export type CandidateDetail =
  | { kind: "ingress"; fromSign: ZodiacSign }
  | { kind: "station"; direction: "retrograde" | "direct" }
  | { kind: "occupancy" }
  | { kind: "aspect"; aspect: WholeSignAspect }
  | { kind: "phase"; phase: NotableMoonPhase }
  | { kind: "eclipse"; eclipse: EclipseKind }
  | { kind: "moon_in_sign" }
  | { kind: "house_fallback" };

export interface CandidateBase {
  /** The sign this horoscope is addressed to. */
  sign: ZodiacSign;
  /**
   * The body doing the thing. For lunar phases and lunar eclipses that is the Moon; for a
   * solar eclipse the Sun; for the ruler-house fallback it is S's ruling planet.
   */
  planet: Planet;
  /** True when the event is a station/ingress of S's own ruling planet, anywhere in the zodiac (base 110). */
  isRulerEvent: boolean;
  /** The sign `planet` is in at the moment the card should be drawn (post-ingress sign for an ingress). */
  planetSign: ZodiacSign;
  /** `planet`'s degree within `planetSign` at that same moment — feeds the Minor Arcana decan lookup. */
  degreeInSign: number;
  /** Whether `planet` is retrograde at that moment (drives the ×1.25 multiplier). */
  isRetrograde: boolean;
  /** Whole Sign House of `planetSign` counted from S (S itself = 1) — the "your house of partnerships" slot. */
  house: number;
  /** Event instant for ingress / station / phase / eclipse; null for state-based candidates. */
  at: Date | null;
  /** The raw §16 base score before any multiplier. */
  base: number;
  /** planetWeight[cadence][planet] (or 1 for lunar phases / eclipses). */
  weight: number;
  retrogradeMultiplier: number;
  /** ×1.15 for the phase (or the eclipse covering it) that opens the window; otherwise 1. */
  anchorMultiplier: number;
  repeatMultiplier: number;
  /** base × weight × retrogradeMultiplier × anchorMultiplier × repeatMultiplier. */
  score: number;
  /**
   * Slow-planet (Saturn–Pluto) *aspect*: "background, not news" (§16). Ranked below every
   * non-background candidate regardless of score. (Their occupancy of the sign itself is not.)
   */
  background: boolean;
}

export type Candidate = CandidateBase & CandidateDetail;

/** What the repeat penalty and the `horoscope_headline_log` (session 3) remember about a headline. */
export interface HeadlineKey {
  planet: Planet;
  kind: CandidateKind;
}

/**
 * Read side of the "recent headlines per sign + cadence" log (§16 repeat penalty). The real
 * table lands in session 3; the scorer only needs this. Synchronous on purpose — the caller
 * loads the (≤ 12 × 3-row) history up front, so selection itself stays pure.
 */
export interface RecentHeadlinesLookup {
  /** The sign's most recent headlines for this cadence, newest first. May return more than 3; only the newest 3 count. */
  recent(sign: ZodiacSign, cadence: Cadence): readonly HeadlineKey[];
}

export interface HoroscopeSelection {
  sign: ZodiacSign;
  cadence: Cadence;
  headline: Candidate;
  /** The next-ranked candidate by a *different planet*; null only if nothing else scored. */
  supporting: Candidate | null;
  /** The headline planet's Major Arcana, or the sign's own card for Moon-in-sign / ruler-house fallbacks. */
  majorCard: MajorArcanaEntry;
  /** The decan Minor Arcana at the headline planet's degree at event time. */
  minorDecanCard: DecanEntry;
}
