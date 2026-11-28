import { constants } from "sweph";
import { describe, expect, it } from "vitest";
import type { EclipseKind } from "../../src/astro/eclipses.js";
import { NOTABLE_MOON_PHASES } from "../../src/astro/moonPhaseExact.js";
import { rulingPlanetOf } from "../../src/data/rulingPlanet.js";
import { PLANETS, RETROGRADE_CAPABLE_PLANETS, ZODIAC_SIGNS, type Planet, type ZodiacSign } from "../../src/data/types.js";
import { ZODIAC, monochromeGlyph } from "../../src/data/zodiac.js";
import { titleCase } from "../../src/output/textUtils.js";
import { houseOf } from "../../src/reading/houseSystem.js";
import { adviceLineFor } from "../../src/horoscope/copy/adviceLine.js";
import { ASPECT_LINES, aspectLine, type AspectTone } from "../../src/horoscope/copy/aspects.js";
import { LONGEST_CONNECTOR, renderEventFrame } from "../../src/horoscope/copy/frames.js";
import { HOUSE_FALLBACK_LINES, houseFallbackLine } from "../../src/horoscope/copy/houseFallbacks.js";
import { ingressLine } from "../../src/horoscope/copy/ingresses.js";
import { ECLIPSE_LINES, PHASE_LINES } from "../../src/horoscope/copy/lunations.js";
import { MOON_IN_SIGN_LINES } from "../../src/horoscope/copy/moonInSign.js";
import { OCCUPANCY_LINES, occupancyLine } from "../../src/horoscope/copy/occupancies.js";
import { stationLine } from "../../src/horoscope/copy/stations.js";
import type { AdviceLine } from "../../src/horoscope/copy/types.js";
import { aspectTone, wholeSignAspect } from "../../src/horoscope/ranking.js";
import { NO_RECENT_HEADLINES } from "../../src/horoscope/recentHeadlines.js";
import { selectHoroscopes } from "../../src/horoscope/selectHoroscopes.js";
import { CADENCES, type Candidate } from "../../src/horoscope/types.js";
import { scanWindow } from "../../src/horoscope/windowScanner.js";
import { FORBIDDEN_PATTERNS, graphemes, makeCandidate, SIGN_NAMES } from "./copyLint.js";

const TEST_FLAGS = constants.SEFLG_MOSEPH | constants.SEFLG_SPEED;

// ---- the whole authored library (batches A + B + C), flattened ---------------------------------------

interface Line {
  id: string;
  /** The body the candidate is about; a headline and supporting line are never from the same planet. */
  planet: Planet;
  role: "headline" | "supporting";
  text: string;
  batch: "A" | "B" | "C";
}

function catalog(): Line[] {
  const lines: Line[] = [];
  const add = (id: string, planet: Planet, batch: "A" | "B" | "C", advice: AdviceLine) => {
    lines.push({ id: `${id}/headline`, planet, role: "headline", text: advice.headline, batch });
    lines.push({ id: `${id}/supporting`, planet, role: "supporting", text: advice.supporting, batch });
  };

  for (const planet of PLANETS) add(`${planet}/ingress`, planet, "A", ingressLine(planet));
  for (const planet of RETROGRADE_CAPABLE_PLANETS) {
    add(`${planet}/station_retrograde`, planet, "A", stationLine(planet, "retrograde"));
    add(`${planet}/station_direct`, planet, "A", stationLine(planet, "direct"));
  }
  for (const planet of PLANETS.filter((p) => p !== "moon")) {
    add(`${planet}/occupancy`, planet, "B", occupancyLine(planet));
    add(`${planet}/aspect_harmonious`, planet, "B", aspectLine(planet, "harmonious"));
    add(`${planet}/aspect_challenging`, planet, "B", aspectLine(planet, "challenging"));
  }
  for (const phase of NOTABLE_MOON_PHASES) add(`phase/${phase}`, "moon", "B", PHASE_LINES[phase]);
  for (const eclipse of ["lunar", "solar"] as EclipseKind[]) add(`eclipse/${eclipse}`, eclipse === "lunar" ? "moon" : "sun", "B", ECLIPSE_LINES[eclipse]);
  for (const sign of ZODIAC_SIGNS) add(`moon_in_sign/${sign}`, "moon", "B", MOON_IN_SIGN_LINES[sign]);
  for (const planet of PLANETS) add(`${planet}/house_fallback`, planet, "C", houseFallbackLine(planet));
  return lines;
}

const batchB = () => catalog().filter((l) => l.batch === "B");
/** Every line held to the positive voice: all of batches B and C, plus batch A except the retrograde headlines (the /check notes, reused as written). */
const positiveVoiceLines = () => catalog().filter((l) => l.batch !== "A" || !l.id.endsWith("/station_retrograde/headline"));

// ---- completeness -------------------------------------------------------------------------------

describe("horoscope copy batches B + C: completeness", () => {
  it("has the agreed counts: 9 occupancy, 18 aspect (2 tones × 9), 4 phases, 2 eclipses, 12 Moon-in-sign", () => {
    expect(Object.keys(OCCUPANCY_LINES)).toHaveLength(9);
    expect(Object.keys(ASPECT_LINES.harmonious)).toHaveLength(9);
    expect(Object.keys(ASPECT_LINES.challenging)).toHaveLength(9);
    expect(Object.keys(PHASE_LINES)).toHaveLength(4);
    expect(Object.keys(ECLIPSE_LINES)).toHaveLength(2);
    expect(Object.keys(MOON_IN_SIGN_LINES)).toHaveLength(12);
    expect(batchB()).toHaveLength(2 * (9 + 18 + 4 + 2 + 12));
  });

  it("batch C: one ruler-house fallback line per body (all ten can rule a sign), planet-keyed", () => {
    expect(Object.keys(HOUSE_FALLBACK_LINES).sort()).toEqual([...PLANETS].sort());
    expect(catalog().filter((l) => l.batch === "C")).toHaveLength(2 * 10);
  });

  it("every line has non-empty text, and the Moon is refused where it has no candidate (occupancy, aspect)", () => {
    for (const { id, text } of catalog()) expect(text.trim().length, id).toBeGreaterThan(0);
    expect(() => occupancyLine("moon")).toThrow();
    expect(() => aspectLine("moon", "harmonious")).toThrow();
  });

  it("adviceLineFor covers every candidate kind the engine can emit, house_fallback included", () => {
    for (const planet of PLANETS) expect(adviceLineFor(makeCandidate({ kind: "ingress", planet, fromSign: "aries" }))).toEqual(ingressLine(planet));
    expect(adviceLineFor(makeCandidate({ kind: "station", planet: "venus", direction: "retrograde" }))).toEqual(stationLine("venus", "retrograde"));
    expect(adviceLineFor(makeCandidate({ kind: "occupancy", planet: "saturn" }))).toEqual(OCCUPANCY_LINES.saturn);
    expect(adviceLineFor(makeCandidate({ kind: "aspect", planet: "mars", aspect: "square" }))).toEqual(ASPECT_LINES.challenging.mars);
    expect(adviceLineFor(makeCandidate({ kind: "aspect", planet: "mars", aspect: "trine" }))).toEqual(ASPECT_LINES.harmonious.mars);
    expect(adviceLineFor(makeCandidate({ kind: "phase", planet: "moon", phase: "full_moon" }))).toEqual(PHASE_LINES.full_moon);
    expect(adviceLineFor(makeCandidate({ kind: "eclipse", planet: "sun", eclipse: "solar" }))).toEqual(ECLIPSE_LINES.solar);
    expect(adviceLineFor(makeCandidate({ kind: "moon_in_sign", planet: "moon", planetSign: "virgo" }))).toEqual(MOON_IN_SIGN_LINES.virgo);
    for (const planet of PLANETS) expect(adviceLineFor(makeCandidate({ kind: "house_fallback", planet }))).toEqual(HOUSE_FALLBACK_LINES[planet]);
  });

  it("the four aspect names map onto the two tones exactly as ranking.ts does", () => {
    const tones: Record<string, AspectTone> = { sextile: "harmonious", trine: "harmonious", square: "challenging", opposition: "challenging" };
    for (const [aspect, tone] of Object.entries(tones)) expect(aspectTone(aspect as never)).toBe(tone);
  });
});

// ---- voice lint ---------------------------------------------------------------------------------

describe("horoscope copy batches B + C: voice lint (spec §9.5 / §16 guards)", () => {
  it("no line trips a forbidden pattern (clinical, Victorian, fatalistic, certainty, medical/financial advice)", () => {
    for (const { id, text } of catalog()) {
      for (const pattern of FORBIDDEN_PATTERNS) expect(text, `${id}: "${text}" matched ${pattern}`).not.toMatch(pattern);
    }
  });

  it("lines are plain sentences: capitalised, one full stop at the end, no em-dash, no doubled punctuation, no emoji", () => {
    for (const { id, text } of catalog()) {
      expect(text, id).toMatch(/^[A-Z]/);
      expect(text, id).toMatch(/\.$/);
      expect(text.slice(0, -1), `${id}: stray terminal punctuation`).not.toMatch(/[.!?]/);
      expect(text, id).not.toMatch(/—|\s{2,}|,,|\.\.|\s[,.;]/);
      expect(text, id).not.toMatch(/\p{Extended_Pictographic}/u);
      expect(text, id).toBe(text.trim());
    }
  });

  it("lines are combinable: no sign, house, time, cadence or connector baked in (the frame owns all of that)", () => {
    const slotWords = /\b(today|tonight|tomorrow|yesterday|this (week|month|year|cycle)|lunar cycle|daily|weekly|monthly|house|your sign|your own sign|your ruling|meanwhile|alongside this|elsewhere|retrograde|direct)\b/i;
    for (const { id, text } of catalog()) {
      expect(text, `${id}: names a sign`).not.toMatch(SIGN_NAMES);
      expect(text, `${id}: names a time/house/slot`).not.toMatch(slotWords);
      expect(text, id).not.toMatch(/^(meanwhile|alongside|elsewhere|also|and|but|so|then)\b/i);
    }
  });

  it("every line but the reused /check retrograde headlines is positive and present-tense: invitations, not warnings (no negations or doom words)", () => {
    const negative = /\b(don't|do not|doesn't|never|stop|avoid|fail\w*|lose|loss|bad|worst|wrong|can't|cannot|no one|nothing|without|resurface\w*)\b/i;
    for (const { id, text } of positiveVoiceLines()) expect(text, `${id}: "${text}"`).not.toMatch(negative);
  });

  it("lines are brief: headline ≤ 66 graphemes, supporting ≤ 40", () => {
    for (const { id, role, text } of catalog()) expect(graphemes(text), `${id}: "${text}"`).toBeLessThanOrEqual(role === "headline" ? 66 : 40);
  });
});

// ---- no repeats across the whole library --------------------------------------------------------

const STOP = new Set([
  "the", "a", "an", "to", "of", "and", "you", "your", "you've", "it", "is", "in", "for", "on", "what", "what's", "that", "with", "as", "at", "be", "its",
  "up", "just", "keep", "has", "have", "can't", "ready", "feels", "one", "into", "when", "can", "are", "them", "this", "it's", "i", "we",
]);

function ngrams(text: string, n: number): Set<string> {
  const words = text.toLowerCase().match(/[a-z']+/g) ?? [];
  const out = new Set<string>();
  for (let i = 0; i + n <= words.length; i++) {
    const gram = words.slice(i, i + n);
    if (gram.every((w) => STOP.has(w))) continue;
    out.add(gram.join(" "));
  }
  return out;
}

describe("horoscope copy batches A + B + C: no repeats", () => {
  it("no case-insensitive duplicate line anywhere in the library", () => {
    const seen = new Map<string, string>();
    for (const { id, text } of catalog()) {
      const key = text.toLowerCase();
      expect(seen.has(key), `${id} duplicates ${seen.get(key)}: "${text}"`).toBe(false);
      seen.set(key, id);
    }
  });

  it("no two lines share a stock four-word phrase", () => {
    const owner = new Map<string, string>();
    const clashes: string[] = [];
    for (const { id, text } of catalog()) {
      for (const gram of ngrams(text, 4)) {
        const first = owner.get(gram);
        if (first !== undefined && first !== id) clashes.push(`"${gram}" in both ${first} and ${id}`);
        owner.set(gram, id);
      }
    }
    expect(clashes).toEqual([]);
  });

  it("every headline × supporting pairing the engine can produce (different planets) shares no three-word phrase", () => {
    const headlines = catalog().filter((l) => l.role === "headline");
    const supportings = catalog().filter((l) => l.role === "supporting");
    const clashes = new Set<string>();
    for (const h of headlines) {
      const hg = ngrams(h.text, 3);
      for (const s of supportings) {
        if (s.planet === h.planet) continue; // the engine never pairs a planet with itself
        for (const gram of ngrams(s.text, 3)) if (hg.has(gram)) clashes.add(`"${gram}": ${h.id} + ${s.id}`);
        if (s.text.toLowerCase() === h.text.toLowerCase()) clashes.add(`identical: ${h.id} + ${s.id}`);
      }
    }
    expect([...clashes]).toEqual([]);
  });
});

// ---- real skies ---------------------------------------------------------------------------------

describe("horoscope copy batches A + B + C: real engine output", () => {
  it("every real headline and supporting candidate across sample skies has advice, and renders cleanly with it", () => {
    let checked = 0;
    for (const day of ["2026-01-15", "2026-03-20", "2026-06-29", "2026-08-12", "2026-10-24", "2026-11-27"]) {
      const start = new Date(`${day}T15:00:00Z`);
      for (const cadence of CADENCES) {
        const days = cadence === "daily" ? 1 : cadence === "weekly" ? 7 : 29;
        const scan = scanWindow({ start, end: new Date(start.getTime() + days * 86_400_000) }, TEST_FLAGS);
        for (const sel of selectHoroscopes(scan, cadence, NO_RECENT_HEADLINES)) {
          const headline = `${renderEventFrame(sel.headline, cadence, "full")} ${adviceLineFor(sel.headline).headline}`;
          const supporting = sel.supporting ? `${renderEventFrame(sel.supporting, cadence, "short")} ${adviceLineFor(sel.supporting).supporting}` : null;
          for (const text of [headline, supporting]) {
            if (!text) continue;
            expect(text, `${day} ${cadence} ${sel.sign}`).not.toMatch(/[{}]|\s{2,}|,,|\.\.|\s[,.]|undefined|\bruler\b/i);
            checked++;
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(400);
  }, 60_000);

  it("across those skies the engine really does reach most of the new kinds (so the sample isn't trivially green)", () => {
    const kinds = new Set<string>();
    for (const day of ["2026-01-15", "2026-03-20", "2026-06-29", "2026-08-12", "2026-10-24", "2026-11-27"]) {
      const start = new Date(`${day}T15:00:00Z`);
      for (const cadence of CADENCES) {
        const days = cadence === "daily" ? 1 : cadence === "weekly" ? 7 : 29;
        const scan = scanWindow({ start, end: new Date(start.getTime() + days * 86_400_000) }, TEST_FLAGS);
        for (const sel of selectHoroscopes(scan, cadence, NO_RECENT_HEADLINES)) {
          kinds.add(sel.headline.kind);
          if (sel.supporting) kinds.add(sel.supporting.kind);
        }
      }
    }
    for (const kind of ["ingress", "aspect", "occupancy"]) expect(kinds.has(kind), `no real ${kind} candidate surfaced`).toBe(true);
  }, 60_000);
});

// ---- the 300-grapheme budget for post 1, every candidate kind -----------------------------------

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
function candidatesFor(addressee: ZodiacSign): Candidate[] {
  const ruler = rulingPlanetOf(addressee);
  const out: Candidate[] = [];
  const make = (planet: Planet, planetSign: ZodiacSign, extra: Record<string, unknown>, isRulerEvent = false) =>
    out.push(makeCandidate({ ...extra, planet, planetSign, house: houseOf(addressee, planetSign), isRulerEvent }));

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

describe("horoscope copy batches A + B + C: 300-grapheme budget for post 1 (header + headline + supporting)", () => {
  it("fits in every sign × headline × cadence × supporting combination, for every candidate kind with a line", () => {
    const NEWLINES = 2; // header / headline / supporting
    let worst = 0;
    let worstDesc = "";
    let combos = 0;

    for (const addressee of ZODIAC_SIGNS) {
      const header = graphemes(`${monochromeGlyph(addressee)} ${titleCase(addressee)}`);
      const candidates = candidatesFor(addressee);

      // Longest supporting sentence once `exclude` has been used as the headline planet.
      const supportingMax = new Map<Planet, { len: number; text: string }>();
      for (const exclude of PLANETS) {
        let best = { len: 0, text: "" };
        for (const c of candidates) {
          if (c.planet === exclude) continue;
          const text = `${renderEventFrame(c, "daily", "short", LONGEST_CONNECTOR)} ${adviceLineFor(c).supporting}`;
          if (graphemes(text) > best.len) best = { len: graphemes(text), text };
        }
        supportingMax.set(exclude, best);
      }

      for (const c of candidates) {
        for (const cadence of c.kind === "moon_in_sign" ? (["daily"] as const) : CADENCES) {
          const headline = `${renderEventFrame(c, cadence, "full")} ${adviceLineFor(c).headline}`;
          const supporting = supportingMax.get(c.planet)!;
          const total = header + graphemes(headline) + supporting.len + NEWLINES;
          combos++;
          if (total > worst) {
            worst = total;
            worstDesc = `${addressee}\n${headline}\n${supporting.text}`;
          }
        }
      }
    }

    expect(combos).toBeGreaterThan(5000);
    expect(worst, `post 1 worst case is ${worst}:\n${worstDesc}`).toBeLessThanOrEqual(300);
  }, 60_000);
});
