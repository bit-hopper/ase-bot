import type { NotableMoonPhase } from "../../astro/moonPhaseExact.js";
import type { EclipseKind } from "../../astro/eclipses.js";
import type { Planet } from "../../data/types.js";
import { titleCase } from "../../output/textUtils.js";
import type { Cadence, Candidate, WholeSignAspect } from "../types.js";

/**
 * Spec §16 "Event frame": one sentence template per kind of event, so the same few frames serve all
 * 12 signs, all 12 houses and all 3 cadences. Sessions 5-6 will add the advice lines for the kinds
 * whose lines aren't written yet (occupancy, aspect, phase/eclipse, Moon-in-sign, house fallback);
 * their frames live here already so the whole sentence layer is reviewable in one place.
 *
 * Slots: `{When}` cadence time-slot · `{subject}` the planet (see `subjectPhrase`) · `{sign}` the sign
 * the planet is in · `{tail}` where that lands for the reader (see `HOUSE_TAIL`) · `{aspectVerb}` ·
 * `{phase}` · `{eclipse}`.
 */

export type FrameKey =
  | "ingress"
  /** A retrograde planet slipping back into the previous sign (an ingress with isRetrograde = true). */
  | "ingress_retrograde"
  | "station_retrograde"
  | "station_direct"
  | "occupancy"
  | "aspect"
  | "phase"
  | "eclipse"
  | "moon_in_sign"
  | "house_fallback";

export type FrameForm = "full" | "short";

/**
 * One frame serves all 3 cadences by swapping this time-slot (a monthly thread runs New Moon → New Moon).
 * A daily has no time-slot (user, 2026-12-10): it opens straight on the sky ("Mars in Leo, your house of ..."),
 * so `renderEventFrame` drops the slot and its comma when the slot is empty.
 */
export const TIME_SLOT: Record<Cadence, string> = {
  daily: "",
  weekly: "This week",
  monthly: "This lunar cycle",
};

/** The headline sentence: leads with the cadence time-slot and says where the event lands for the reader. */
export const EVENT_FRAME: Record<FrameKey, string> = {
  ingress: "{When}, {subject} enters {sign}, {tail}.",
  ingress_retrograde: "{When}, {subject} slips back into {sign}, {tail}.",
  station_retrograde: "{When}, {subject} turns retrograde in {sign}, {tail}.",
  station_direct: "{When}, {subject} turns direct in {sign}, {tail}.",
  occupancy: "{When}, {subject} is moving through {sign}, {tail}.",
  aspect: "{When}, {subject} in {sign}, {tail}, {aspectVerb} your sign.",
  phase: "{When}, the {phase} lands in {sign}, {tail}.",
  eclipse: "{When}, a {eclipse} falls in {sign}, {tail}.",
  moon_in_sign: "{When}, the Moon is in {sign}, {tail}.",
  house_fallback: "{When}, {subject} is in {sign}, {tail}.",
};

/**
 * The words that open the supporting sentence: "Meanwhile" or "Alongside this" (user, 2026-11-27; a third,
 * "Elsewhere", was tried and dropped). They alternate so a thread's twelve replies don't all open the same
 * way. The pick is a pure function of a seed (see `pickConnector`), never random: a resumed thread has to
 * rebuild exactly the post it would have posted.
 */
export const SUPPORTING_CONNECTORS = ["Meanwhile", "Alongside this"] as const;
export const DEFAULT_CONNECTOR = SUPPORTING_CONNECTORS[0];

/** The longest connector, so budget tests can price the worst case. */
export const LONGEST_CONNECTOR = [...SUPPORTING_CONNECTORS].sort((a, b) => b.length - a.length)[0]!;

/**
 * Deterministic, evenly-spread connector for a given seed (FNV-1a hash, high bit so the two buckets don't
 * track the seed's last character). Suggested seed: `${cadence}|${periodKey}|${sign}`: stable across a
 * restart, varies from sign to sign and thread to thread.
 */
export function pickConnector(seed: string): (typeof SUPPORTING_CONNECTORS)[number] {
  return SUPPORTING_CONNECTORS[seededIndex(seed, SUPPORTING_CONNECTORS.length)]!;
}

/** Deterministic index in [0, count) for a seed (the FNV-1a hash `pickConnector` has always used). Never random. */
export function seededIndex(seed: string, count: number): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  hash = (hash ^ (hash >>> 15)) >>> 0; // fold the high bits down before taking the remainder
  return hash % count;
}

/**
 * The supporting sentence: `{Connector}, …` with the same event but no time-slot and no house tail
 * (the headline already placed the reader; this is the lighter second beat, and it saves the budget).
 */
export const SUPPORTING_FRAME: Record<FrameKey, string> = {
  ingress: "{Connector}, {subject} enters {sign}.",
  ingress_retrograde: "{Connector}, {subject} slips back into {sign}.",
  station_retrograde: "{Connector}, {subject} turns retrograde in {sign}.",
  station_direct: "{Connector}, {subject} turns direct in {sign}.",
  occupancy: "{Connector}, {subject} is moving through {sign}.",
  aspect: "{Connector}, {subject} in {sign} {aspectVerb} your sign.",
  phase: "{Connector}, the {phase} lands in {sign}.",
  eclipse: "{Connector}, a {eclipse} falls in {sign}.",
  moon_in_sign: "{Connector}, the Moon is in {sign}.",
  house_fallback: "{Connector}, {subject} is in {sign}.",
};

/**
 * The "{tail}" slot, indexed by Whole Sign house (1-12), written to follow "…, ". Dedicated short
 * phrases rather than `houseDomain(n).name`: the stock names carry "&" and run up to 34 characters
 * ("Transformation & Shared Resources"), which reads badly in a sentence and eats the 300-grapheme
 * budget. House 1 is the reader's own sign, so it says so instead of "your house of identity".
 */
export const HOUSE_TAIL: readonly string[] = [
  "your own sign",
  "your house of money and value",
  "your house of conversation",
  "your house of home and roots",
  "your house of creativity and romance",
  "your house of work and routines",
  "your house of partnerships",
  "your house of shared resources",
  "your house of travel and beliefs",
  "your house of career and legacy",
  "your house of community and hopes",
  "your house of rest and dreams",
];

if (HOUSE_TAIL.length !== 12) {
  throw new Error(`HOUSE_TAIL must have exactly 12 entries, got ${HOUSE_TAIL.length}`);
}

export function houseTail(house: number): string {
  const tail = HOUSE_TAIL[house - 1];
  if (!tail) throw new Error(`Invalid house number: ${house}`);
  return tail;
}

/** The Sun and Moon take an article; the other planets are bare names. */
export const PLANET_LABEL: Record<Planet, string> = {
  sun: "the Sun",
  moon: "the Moon",
  mercury: "Mercury",
  venus: "Venus",
  mars: "Mars",
  jupiter: "Jupiter",
  saturn: "Saturn",
  uranus: "Uranus",
  neptune: "Neptune",
  pluto: "Pluto",
};

/**
 * The planet as a sentence subject. When it is the reader's own ruling planet it always says the full
 * words (never "your ruler"), followed by the body as a plain apposition: "your ruling planet Mars
 * enters Gemini". The Sun and Moon are luminaries rather than planets, so they read "your ruling body
 * the Moon enters Leo". Not a ruler event → just the bare name ("Mars enters Virgo").
 *
 * The horoscope engine does know whose ruler it is: every reply is addressed to one sign, and
 * `isRulerEvent` is set per sign (Mercury is "your ruling planet" in the Gemini and Virgo replies only).
 */
export function subjectPhrase(planet: Planet, isRuler: boolean): string {
  const label = PLANET_LABEL[planet];
  if (!isRuler) return label;
  return `your ruling ${planet === "sun" || planet === "moon" ? "body" : "planet"} ${label}`;
}

export const ASPECT_VERB: Record<WholeSignAspect, string> = {
  sextile: "sextiles",
  square: "squares",
  trine: "trines",
  opposition: "opposes",
};

export const PHASE_LABEL: Record<NotableMoonPhase, string> = {
  new_moon: "New Moon",
  first_quarter: "First Quarter Moon",
  full_moon: "Full Moon",
  last_quarter: "Last Quarter Moon",
};

export const ECLIPSE_LABEL: Record<EclipseKind, string> = {
  lunar: "lunar eclipse",
  solar: "solar eclipse",
};

/** Which frame describes this candidate. */
export function frameKeyOf(candidate: Candidate): FrameKey {
  switch (candidate.kind) {
    case "ingress":
      return candidate.isRetrograde ? "ingress_retrograde" : "ingress";
    case "station":
      return candidate.direction === "retrograde" ? "station_retrograde" : "station_direct";
    default:
      return candidate.kind;
  }
}

/** Fills `{slot}`s from `slots`; throws on a slot the template names but the caller didn't supply. */
export function fillFrame(template: string, slots: Readonly<Record<string, string>>): string {
  return template.replace(/\{(\w+)\}/g, (_match, name: string) => {
    const value = slots[name];
    if (value === undefined) throw new Error(`Frame slot {${name}} has no value in "${template}"`);
    return value;
  });
}

/**
 * Renders one candidate as a sentence: the full headline frame (time-slot + house tail) or the
 * short "Meanwhile, …" supporting frame. Pure — the caller owns what goes around it.
 */
export function renderEventFrame(candidate: Candidate, cadence: Cadence, form: FrameForm = "full", connector: string = DEFAULT_CONNECTOR): string {
  const key = frameKeyOf(candidate);
  const template = form === "full" ? EVENT_FRAME[key] : SUPPORTING_FRAME[key];

  // The ruler-house fallback is *about* the ruling planet, so it always says so.
  const isRuler = candidate.isRulerEvent || candidate.kind === "house_fallback";

  const sentence = fillFrame(template, {
    When: TIME_SLOT[cadence],
    Connector: connector,
    subject: subjectPhrase(candidate.planet, isRuler),
    sign: titleCase(candidate.planetSign),
    tail: houseTail(candidate.house),
    aspectVerb: candidate.kind === "aspect" ? ASPECT_VERB[candidate.aspect] : "",
    phase: candidate.kind === "phase" ? PHASE_LABEL[candidate.phase] : "",
    eclipse: candidate.kind === "eclipse" ? ECLIPSE_LABEL[candidate.eclipse] : "",
  });

  // No time-slot: drop the orphaned ", " and capitalise what now opens the sentence ("the Moon" → "The Moon").
  if (form === "full" && TIME_SLOT[cadence] === "") {
    const trimmed = sentence.replace(/^,\s*/, "");
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  }
  return sentence;
}
