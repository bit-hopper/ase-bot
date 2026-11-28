import { constants } from "sweph";
import { describe, expect, it } from "vitest";
import { dateToJulianDayUT } from "../../src/astro/ephemeris.js";
import { findNextExactMoonPhase, findPreviousExactMoonPhase } from "../../src/astro/moonPhaseExact.js";
import { DECAN_MATRIX } from "../../src/data/decans.js";
import { MAJOR_ARCANA } from "../../src/data/majorArcana.js";
import { PLANET_RETROGRADE_NOTE } from "../../src/data/planetInterpretations.js";
import { rulingPlanetOf } from "../../src/data/rulingPlanet.js";
import { PLANETS, RETROGRADE_CAPABLE_PLANETS, ZODIAC_SIGNS, type Planet } from "../../src/data/types.js";
import { monochromeGlyph } from "../../src/data/zodiac.js";
import { titleCase } from "../../src/output/textUtils.js";
import { houseOf } from "../../src/reading/houseSystem.js";
import {
  ASPECT_VERB,
  ECLIPSE_LABEL,
  EVENT_FRAME,
  frameKeyOf,
  HOUSE_TAIL,
  houseTail,
  PHASE_LABEL,
  renderEventFrame,
  SUPPORTING_FRAME,
  subjectPhrase,
  TIME_SLOT,
  type FrameKey,
} from "../../src/horoscope/copy/frames.js";
import { ingressLine, INGRESS_LINES } from "../../src/horoscope/copy/ingresses.js";
import { DIRECT_STATION_LINES, RETROGRADE_STATION_LINES, stationLine, stripRetrogradeLabel } from "../../src/horoscope/copy/stations.js";
import { NO_RECENT_HEADLINES } from "../../src/horoscope/recentHeadlines.js";
import { selectHoroscopes } from "../../src/horoscope/selectHoroscopes.js";
import { CADENCES, type Cadence, type Candidate } from "../../src/horoscope/types.js";
import { scanWindow } from "../../src/horoscope/windowScanner.js";

const TEST_FLAGS = constants.SEFLG_MOSEPH | constants.SEFLG_SPEED;

// ---- the authored library, flattened ------------------------------------------------------------

interface Line {
  id: string;
  planet: Planet;
  kind: "ingress" | "station_retrograde" | "station_direct";
  role: "headline" | "supporting";
  text: string;
}

function allLines(): Line[] {
  const lines: Line[] = [];
  for (const planet of PLANETS) {
    const { headline, supporting } = ingressLine(planet);
    lines.push({ id: `${planet}/ingress/headline`, planet, kind: "ingress", role: "headline", text: headline });
    lines.push({ id: `${planet}/ingress/supporting`, planet, kind: "ingress", role: "supporting", text: supporting });
  }
  for (const planet of RETROGRADE_CAPABLE_PLANETS) {
    for (const direction of ["retrograde", "direct"] as const) {
      const { headline, supporting } = stationLine(planet, direction);
      const kind = direction === "retrograde" ? "station_retrograde" : "station_direct";
      lines.push({ id: `${planet}/${kind}/headline`, planet, kind, role: "headline", text: headline });
      lines.push({ id: `${planet}/${kind}/supporting`, planet, kind, role: "supporting", text: supporting });
    }
  }
  return lines;
}

/** Everything authored in this batch, frames and house phrases included, for the voice lint. */
function allAuthoredText(): { id: string; text: string }[] {
  return [
    ...allLines().map(({ id, text }) => ({ id, text })),
    ...Object.entries(EVENT_FRAME).map(([k, text]) => ({ id: `frame/${k}`, text })),
    ...Object.entries(SUPPORTING_FRAME).map(([k, text]) => ({ id: `short-frame/${k}`, text })),
    ...HOUSE_TAIL.map((text, i) => ({ id: `house-tail/${i + 1}`, text })),
    ...Object.entries(TIME_SLOT).map(([k, text]) => ({ id: `time-slot/${k}`, text })),
  ];
}

const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
const graphemes = (s: string): number => [...segmenter.segment(s)].length;

// ---- completeness -------------------------------------------------------------------------------

describe("horoscope copy batch A — completeness", () => {
  it("has an ingress line for all 10 bodies (the Moon included) with both a headline and a supporting line", () => {
    expect(Object.keys(INGRESS_LINES).sort()).toEqual([...PLANETS].sort());
    for (const planet of PLANETS) {
      const line = ingressLine(planet);
      expect(line.headline.trim().length, `${planet} ingress headline`).toBeGreaterThan(0);
      expect(line.supporting.trim().length, `${planet} ingress supporting`).toBeGreaterThan(0);
    }
  });

  it("has a retrograde AND a direct station line for each of the 8 retrograde-capable planets", () => {
    expect(Object.keys(RETROGRADE_STATION_LINES).sort()).toEqual([...RETROGRADE_CAPABLE_PLANETS].sort());
    expect(Object.keys(DIRECT_STATION_LINES).sort()).toEqual([...RETROGRADE_CAPABLE_PLANETS].sort());
    for (const planet of RETROGRADE_CAPABLE_PLANETS) {
      for (const direction of ["retrograde", "direct"] as const) {
        const line = stationLine(planet, direction);
        expect(line.headline.trim().length, `${planet} ${direction} headline`).toBeGreaterThan(0);
        expect(line.supporting.trim().length, `${planet} ${direction} supporting`).toBeGreaterThan(0);
      }
    }
  });

  it("the Sun and Moon never station, so asking for a station line is a loud error", () => {
    expect(() => stationLine("sun", "direct")).toThrow(/never stations/);
    expect(() => stationLine("moon", "retrograde")).toThrow(/never stations/);
  });

  it("reuses PLANET_RETROGRADE_NOTE for the retrograde headlines, minus the redundant 'Retrograde:' label", () => {
    for (const planet of RETROGRADE_CAPABLE_PLANETS) {
      const note = PLANET_RETROGRADE_NOTE[planet];
      const { headline } = RETROGRADE_STATION_LINES[planet];
      expect(note.replace(/\s*—\s*/g, "; ").toLowerCase().endsWith(headline.toLowerCase()), `${planet}: headline should be the note's own words`).toBe(true);
      expect(headline).not.toMatch(/retrograde:/i);
      expect(headline).toBe(stripRetrogradeLabel(note));
    }
  });

  it("every frame kind has both a full and a short template, and each template names the slots the renderer fills", () => {
    const keys = Object.keys(EVENT_FRAME) as FrameKey[];
    expect(Object.keys(SUPPORTING_FRAME).sort()).toEqual([...keys].sort());
    const knownSlots = new Set(["When", "subject", "sign", "tail", "aspectVerb", "phase", "eclipse"]);
    for (const template of [...Object.values(EVENT_FRAME), ...Object.values(SUPPORTING_FRAME)]) {
      for (const [, slot] of template.matchAll(/\{(\w+)\}/g)) expect(knownSlots.has(slot!), `unknown slot {${slot}} in "${template}"`).toBe(true);
    }
    for (const template of Object.values(EVENT_FRAME)) expect(template.startsWith("{When}, "), template).toBe(true);
    for (const template of Object.values(SUPPORTING_FRAME)) expect(template.startsWith("Meanwhile, "), template).toBe(true);
  });

  it("covers all 12 houses with a distinct tail, and house 1 says 'your own sign'", () => {
    expect(HOUSE_TAIL).toHaveLength(12);
    expect(new Set(HOUSE_TAIL).size).toBe(12);
    expect(houseTail(1)).toBe("your own sign");
    for (let house = 2; house <= 12; house++) expect(houseTail(house)).toMatch(/^your house of [a-z ]+$/);
    expect(() => houseTail(0)).toThrow();
    expect(() => houseTail(13)).toThrow();
  });
});

// ---- voice lint ---------------------------------------------------------------------------------

/** §9.5 forbidden list + the clinical/diagnostic and Victorian-moralizing registers from the /draw tone pass. */
const FORBIDDEN_PATTERNS: RegExp[] = [
  // clinical / diagnostic register
  /\b(paralysis|paralyz\w*|anxiety|anxious|trauma\w*|toxic|nervous system|depress\w*|disorder|diagnos\w*|symptom\w*|syndrome|calcif\w*|pathology|neurotic|psychosis|mental(ly)? (ill|health))\b/i,
  // Victorian moralizing
  /\b(vice|vices|cruelty|cruel|malice|corruption|corrupt|perfidy|depravity|bigotry|prodigal\w*|roguery|sin|sinful|wicked|evil|shameful)\b/i,
  // predictions of death, illness, harm
  /\b(death|die|dies|dying|dead|illness|disease|disaster|doom\w*|ruin\w*|curse\w*|fatal\w*|danger\w*|harm)\b/i,
  // fatalistic absolutes and romantic/financial certainty
  /\bwill (fail|end|die|lose|break|never|always)\b/i,
  /\bno way out\b/i,
  /\bguarantee\w*/i,
  /\b(soulmate|true love|jackpot|windfall|get rich|fortune)\b/i,
  // medical or financial advice
  /\b(invest\w*|stocks?|medicat\w*|medicine|dosage|prescri\w*|lawsuit|loan)\b/i,
  // archaic register
  /\b(thee|thy|thou|hath)\b/i,
  // "your ruling planet" is always spelled out, never "your ruler" (or any bare "ruler")
  /\bruler\b/i,
];

describe("horoscope copy batch A — voice lint (spec §9.5 / §16 guards)", () => {
  it("no authored string trips a forbidden pattern", () => {
    for (const { id, text } of allAuthoredText()) {
      for (const pattern of FORBIDDEN_PATTERNS) expect(text, `${id}: "${text}" matched ${pattern}`).not.toMatch(pattern);
    }
  });

  it("every rendered subject for a ruler says 'your ruling planet' ('your ruling body' for the Sun and Moon) in full", () => {
    for (const planet of PLANETS) {
      expect(subjectPhrase(planet, true)).toContain(planet === "sun" || planet === "moon" ? "your ruling body" : "your ruling planet");
      expect(subjectPhrase(planet, true)).not.toMatch(/\bruler\b/i);
      expect(subjectPhrase(planet, false)).not.toContain("ruling");
    }
  });

  it("lines are combinable: no sign, house, cadence or time words baked in (the frame owns all of that)", () => {
    const signWords = new RegExp(`\\b(${ZODIAC_SIGNS.join("|")})\\b`, "i");
    const slotWords = /\b(today|tonight|tomorrow|yesterday|this (week|month|year|cycle)|lunar|daily|weekly|monthly|house|your sign|your ruling)\b/i;
    for (const { id, text } of allLines()) {
      expect(text, `${id}: names a sign`).not.toMatch(signWords);
      expect(text, `${id}: names a time/house/slot`).not.toMatch(slotWords);
    }
  });

  it("lines are plain sentences: capitalised, one terminal full stop, no doubled punctuation or spaces", () => {
    for (const { id, text } of allLines()) {
      expect(text, id).toMatch(/^[A-Z]/);
      expect(text, id).toMatch(/\.$/);
      expect(text.slice(0, -1), `${id}: stray terminal punctuation mid-line`).not.toMatch(/[.!?]/);
      expect(text, id).not.toMatch(/\s{2,}|,,|\.\.|\s[,.]/);
      expect(text, id).toBe(text.trim());
    }
  });

  it("lines don't open with a connector — the assembler supplies 'Meanwhile,' and the time-slot", () => {
    for (const { id, text } of allLines()) expect(text, id).not.toMatch(/^(meanwhile|also|and|but|so|then)\b/i);
  });

  it("no authored string contains an em-dash (semicolons instead)", () => {
    for (const { id, text } of allAuthoredText()) expect(text, id).not.toContain("—");
  });

  it("lines carry no emoji or glyphs (the assembler adds the closing 🪐 and the sign glyph)", () => {
    for (const { id, text } of allAuthoredText()) expect(text, id).not.toMatch(/\p{Extended_Pictographic}|︎|️/u);
  });
});

// ---- duplicates, doubled connectors, stock phrases ----------------------------------------------

const STOP = new Set(["the", "a", "an", "to", "of", "and", "you", "your", "you've", "it", "is", "in", "for", "on", "what", "what's", "that", "with", "as", "at", "be", "its", "up", "just", "keep", "has", "have", "can't", "ready", "feels", "one", "into"]);

function trigrams(text: string): Set<string> {
  const words = text.toLowerCase().match(/[a-z']+/g) ?? [];
  const out = new Set<string>();
  for (let i = 0; i + 2 < words.length; i++) {
    const gram = words.slice(i, i + 3);
    if (gram.every((w) => STOP.has(w))) continue;
    out.add(gram.join(" "));
  }
  return out;
}

describe("horoscope copy batch A — no repeats", () => {
  it("has no case-insensitive duplicate line anywhere in the library", () => {
    const seen = new Map<string, string>();
    for (const { id, text } of allLines()) {
      const key = text.toLowerCase();
      expect(seen.has(key), `${id} duplicates ${seen.get(key)}: "${text}"`).toBe(false);
      seen.set(key, id);
    }
  });

  it("no two lines share a stock three-word phrase, so headline + supporting can never echo each other", () => {
    const owner = new Map<string, string>();
    for (const { id, text } of allLines()) {
      for (const gram of trigrams(text)) {
        const first = owner.get(gram);
        expect(first === undefined || first === id, `"${gram}" appears in both ${first} and ${id}`).toBe(true);
        owner.set(gram, id);
      }
    }
  });

  it("headline and supporting line of every possible pairing (different planets) share no phrase and no sentence", () => {
    const headlines = allLines().filter((l) => l.role === "headline");
    const supportings = allLines().filter((l) => l.role === "supporting");
    for (const h of headlines) {
      const hg = trigrams(h.text);
      for (const s of supportings) {
        if (s.planet === h.planet) continue; // the engine never pairs a planet with itself
        for (const gram of trigrams(s.text)) expect(hg.has(gram), `"${gram}" in ${h.id} and ${s.id}`).toBe(false);
        expect(s.text.toLowerCase()).not.toBe(h.text.toLowerCase());
      }
    }
  });
});

// ---- rendering ----------------------------------------------------------------------------------

function makeCandidate(over: Record<string, unknown>): Candidate {
  return {
    sign: "gemini",
    planet: "mercury",
    isRulerEvent: false,
    planetSign: "gemini",
    degreeInSign: 0.01,
    isRetrograde: false,
    house: 1,
    at: null,
    base: 100,
    weight: 0.9,
    retrogradeMultiplier: 1,
    anchorMultiplier: 1,
    repeatMultiplier: 1,
    score: 90,
    background: false,
    kind: "ingress",
    fromSign: "taurus",
    ...over,
  } as Candidate;
}

describe("renderEventFrame", () => {
  it("renders an ingress into the reader's own sign, in all three cadences", () => {
    const c = makeCandidate({});
    expect(renderEventFrame(c, "daily")).toBe("Today, Mercury enters Gemini, your own sign.");
    expect(renderEventFrame(c, "weekly")).toBe("This week, Mercury enters Gemini, your own sign.");
    expect(renderEventFrame(c, "monthly")).toBe("This lunar cycle, Mercury enters Gemini, your own sign.");
  });

  it("names the house for other placements", () => {
    const c = makeCandidate({ planet: "venus", planetSign: "libra", house: 6 });
    expect(renderEventFrame(c, "daily")).toBe("Today, Venus enters Libra, your house of work and routines.");
  });

  it("uses the 'slips back into' variant for a retrograde re-entry", () => {
    const c = makeCandidate({ planet: "venus", planetSign: "libra", house: 7, isRetrograde: true, degreeInSign: 29.9 });
    expect(frameKeyOf(c)).toBe("ingress_retrograde");
    expect(renderEventFrame(c, "weekly")).toBe("This week, Venus slips back into Libra, your house of partnerships.");
  });

  it("says 'your ruling planet' in full for a ruler event, and the bare name otherwise", () => {
    const c = makeCandidate({ planet: "mars", isRulerEvent: true, planetSign: "gemini", house: 3 });
    expect(renderEventFrame(c, "daily")).toBe("Today, your ruling planet Mars enters Gemini, your house of conversation.");
    expect(renderEventFrame(c, "daily", "short")).toBe("Meanwhile, your ruling planet Mars enters Gemini.");
    expect(renderEventFrame({ ...c, isRulerEvent: false }, "daily", "short")).toBe("Meanwhile, Mars enters Gemini.");
  });

  it("gives the Sun and Moon their article, and calls them a ruling body rather than a ruling planet", () => {
    const moon = makeCandidate({ planet: "moon", isRulerEvent: true, planetSign: "leo", house: 5 });
    expect(renderEventFrame(moon, "daily")).toBe("Today, your ruling body the Moon enters Leo, your house of creativity and romance.");
    const sun = makeCandidate({ planet: "sun", planetSign: "pisces", house: 12 });
    expect(renderEventFrame(sun, "monthly", "short")).toBe("Meanwhile, the Sun enters Pisces.");
  });

  it("renders stations in both directions", () => {
    const rx = makeCandidate({ kind: "station", direction: "retrograde", isRetrograde: true, planet: "mercury", planetSign: "scorpio", house: 8 });
    const direct = makeCandidate({ kind: "station", direction: "direct", planet: "saturn", planetSign: "pisces", house: 12 });
    expect(renderEventFrame(rx, "daily")).toBe("Today, Mercury turns retrograde in Scorpio, your house of shared resources.");
    expect(renderEventFrame(direct, "monthly")).toBe("This lunar cycle, Saturn turns direct in Pisces, your house of rest and dreams.");
    expect(renderEventFrame(direct, "daily", "short")).toBe("Meanwhile, Saturn turns direct in Pisces.");
  });

  it("renders the frames whose advice lines come in sessions 5-6 (so the whole sentence layer is reviewable now)", () => {
    expect(renderEventFrame(makeCandidate({ kind: "occupancy", planet: "jupiter", planetSign: "cancer", house: 2 }), "weekly")).toBe(
      "This week, Jupiter is moving through Cancer, your house of money and value.",
    );
    expect(renderEventFrame(makeCandidate({ kind: "aspect", aspect: "opposition", planet: "mars", planetSign: "libra", house: 7 }), "daily")).toBe(
      "Today, Mars in Libra, your house of partnerships, opposes your sign.",
    );
    expect(renderEventFrame(makeCandidate({ kind: "phase", phase: "full_moon", planet: "moon", house: 1 }), "weekly")).toBe("This week, the Full Moon lands in Gemini, your own sign.");
    expect(renderEventFrame(makeCandidate({ kind: "eclipse", eclipse: "solar", planet: "sun", house: 1 }), "monthly")).toBe(
      "This lunar cycle, a solar eclipse falls in Gemini, your own sign.",
    );
    expect(renderEventFrame(makeCandidate({ kind: "moon_in_sign", planet: "moon", house: 1 }), "daily")).toBe("Today, the Moon is in Gemini, your own sign.");
    expect(renderEventFrame(makeCandidate({ kind: "house_fallback", planet: "venus", planetSign: "leo", house: 5 }), "weekly")).toBe(
      "This week, your ruling planet Venus is in Leo, your house of creativity and romance.",
    );
  });

  it("every frame × cadence × house × ruler renders cleanly: no unfilled slot, no doubled space or punctuation", () => {
    const details: Record<string, unknown>[] = [
      { kind: "ingress", fromSign: "aries" },
      { kind: "ingress", fromSign: "aries", isRetrograde: true },
      { kind: "station", direction: "retrograde", isRetrograde: true },
      { kind: "station", direction: "direct" },
      { kind: "occupancy" },
      ...(["sextile", "square", "trine", "opposition"] as const).map((aspect) => ({ kind: "aspect", aspect })),
      ...(Object.keys(PHASE_LABEL) as (keyof typeof PHASE_LABEL)[]).map((phase) => ({ kind: "phase", phase })),
      ...(Object.keys(ECLIPSE_LABEL) as (keyof typeof ECLIPSE_LABEL)[]).map((eclipse) => ({ kind: "eclipse", eclipse })),
      { kind: "moon_in_sign" },
      { kind: "house_fallback" },
    ];
    expect(new Set(details.map((d) => frameKeyOf(makeCandidate(d)))).size).toBe(Object.keys(EVENT_FRAME).length);
    expect(Object.keys(ASPECT_VERB)).toHaveLength(4);

    for (const detail of details) {
      for (const planet of PLANETS) {
        for (const isRulerEvent of [false, true]) {
          for (let house = 1; house <= 12; house++) {
            for (const cadence of CADENCES) {
              for (const form of ["full", "short"] as const) {
                const text = renderEventFrame(makeCandidate({ ...detail, planet, isRulerEvent, house, planetSign: "sagittarius" }), cadence, form);
                expect(text, text).not.toMatch(/[{}]|\s{2,}|,,|\.\.|\s[,.]|undefined/);
                expect(text, text).toMatch(/^[A-Z].*\.$/);
                expect(text).not.toMatch(/\bruler\b/i);
              }
            }
          }
        }
      }
    }
  });
});

// ---- real skies: the fragment-pool lesson — sample real engine output, not hand-picked cases ------

const SAMPLE_DAYS = ["2026-01-15", "2026-03-20", "2026-06-29", "2026-08-12", "2026-10-24", "2026-11-27"];

function realSelections(day: string, cadence: Cadence) {
  const start = new Date(`${day}T15:00:00Z`);
  const jd = dateToJulianDayUT(start);
  const phases = (["new_moon", "first_quarter", "full_moon", "last_quarter"] as const).map((p) => [findPreviousExactMoonPhase(jd, p, TEST_FLAGS), findNextExactMoonPhase(jd, p, TEST_FLAGS)] as const);
  const lastPhase = phases.map(([prev]) => prev).sort((a, b) => b.jdUt - a.jdUt)[0]!;
  const nextPhase = phases.map(([, next]) => next).sort((a, b) => a.jdUt - b.jdUt)[0]!;
  const lastNew = findPreviousExactMoonPhase(jd, "new_moon", TEST_FLAGS);
  const nextNew = findNextExactMoonPhase(jd, "new_moon", TEST_FLAGS);
  const window =
    cadence === "daily"
      ? { start, end: new Date(start.getTime() + 86_400_000) }
      : cadence === "weekly"
        ? { start: lastPhase.date, end: nextPhase.date }
        : { start: lastNew.date, end: nextNew.date };
  return selectHoroscopes(scanWindow(window, TEST_FLAGS), cadence, NO_RECENT_HEADLINES);
}

describe("horoscope copy batch A — real engine output", () => {
  it("renders every real headline and supporting event across sample skies, all 12 signs, all 3 cadences", () => {
    let rendered = 0;
    for (const day of SAMPLE_DAYS) {
      for (const cadence of CADENCES) {
        for (const selection of realSelections(day, cadence)) {
          const parts = [renderEventFrame(selection.headline, cadence, "full")];
          if (selection.supporting) parts.push(renderEventFrame(selection.supporting, cadence, "short"));
          for (const text of parts) {
            expect(text, `${day} ${cadence} ${selection.sign}: ${text}`).not.toMatch(/[{}]|\s{2,}|,,|\.\.|\s[,.]|undefined|\bruler\b/i);
            expect(text).toMatch(/^[A-Z].*\.$/);
            rendered++;
          }
        }
      }
    }
    expect(rendered).toBeGreaterThan(300);
  });

  it("every real ingress / station headline and supporting event has authored advice (no planet × kind falls through)", () => {
    for (const day of SAMPLE_DAYS) {
      for (const cadence of CADENCES) {
        for (const selection of realSelections(day, cadence)) {
          for (const candidate of [selection.headline, selection.supporting]) {
            if (!candidate) continue;
            if (candidate.kind === "ingress") expect(ingressLine(candidate.planet).headline.length).toBeGreaterThan(0);
            if (candidate.kind === "station") expect(stationLine(candidate.planet, candidate.direction).supporting.length).toBeGreaterThan(0);
          }
        }
      }
    }
  });
});

describe("horoscope copy batch A — 300-grapheme budget per post (a sign's reply may be a thread of 2)", () => {
  // The Sun and Moon never turn retrograde, so they have no re-entry or station frame.
  const FRAME_KINDS_WITH_LINES = (planet: Planet): FrameKey[] =>
    RETROGRADE_CAPABLE_PLANETS.includes(planet) ? ["ingress", "ingress_retrograde", "station_retrograde", "station_direct"] : ["ingress"];

  function lineFor(planet: Planet, key: FrameKey): { headline: string; supporting: string } {
    if (key === "ingress" || key === "ingress_retrograde") return ingressLine(planet);
    return stationLine(planet, key === "station_retrograde" ? "retrograde" : "direct");
  }

  function candidateFor(planet: Planet, key: FrameKey, isRulerEvent: boolean, planetSign: string, house: number): Candidate {
    const detail =
      key === "ingress" ? { kind: "ingress", fromSign: "aries" }
      : key === "ingress_retrograde" ? { kind: "ingress", fromSign: "aries", isRetrograde: true }
      : key === "station_retrograde" ? { kind: "station", direction: "retrograde", isRetrograde: true }
      : { kind: "station", direction: "direct" };
    return makeCandidate({ ...detail, planet, isRulerEvent, planetSign, house });
  }

  // Tarot line = "<Major> · <Minor> 🪐". Bounded by the longest pairing of any Major with any decan card
  // (session 7 enumerates it exactly with the assembler).
  const tarotBound = Math.max(...MAJOR_ARCANA.flatMap((m) => DECAN_MATRIX.map((d) => graphemes(`${m.name} · ${d.cardName} 🪐`))));

  /**
   * Reply layout (agreed 2026-11-27): header / tarot line / headline / supporting. When all four don't fit one
   * post the reply becomes a thread of 2, split before the supporting line:
   *   post 1 = header + tarot + headline      post 2 = supporting
   * So the guarantee this batch owes the assembler is that EACH of those fits 300 in every combination.
   * Exact for everything authored here: for every addressee sign the ruling planet is fixed (only that
   * planet's events carry "your ruling planet/body") and the house is the real `houseOf(addressee, planetSign)`.
   */
  it("post 1 (header + tarot + headline) and post 2 (supporting) each fit 300 graphemes in every combination", () => {
    let worstPost1 = 0;
    let worstPost1Desc = "";
    let worstPost2 = 0;
    let worstPost2Desc = "";

    for (const addressee of ZODIAC_SIGNS) {
      const ruler = rulingPlanetOf(addressee);
      const header = graphemes(`${monochromeGlyph(addressee)} ${titleCase(addressee)}`);

      for (const planet of PLANETS) {
        for (const key of FRAME_KINDS_WITH_LINES(planet)) {
          for (const planetSign of ZODIAC_SIGNS) {
            const house = houseOf(addressee, planetSign);
            for (const cadence of CADENCES) {
              const headline = `${renderEventFrame(candidateFor(planet, key, planet === ruler, planetSign, house), cadence, "full")} ${lineFor(planet, key).headline}`;
              const post1 = header + 1 + tarotBound + 1 + graphemes(headline);
              if (post1 > worstPost1) {
                worstPost1 = post1;
                worstPost1Desc = `${addressee}: ${headline}`;
              }
            }
            const supporting = `${renderEventFrame(candidateFor(planet, key, planet === ruler, planetSign, house), "daily", "short")} ${lineFor(planet, key).supporting}`;
            if (graphemes(supporting) > worstPost2) {
              worstPost2 = graphemes(supporting);
              worstPost2Desc = supporting;
            }
          }
        }
      }
    }

    expect(worstPost1, `post 1 worst case is ${worstPost1}: ${worstPost1Desc}`).toBeLessThanOrEqual(300);
    expect(worstPost2, `post 2 worst case is ${worstPost2}: ${worstPost2Desc}`).toBeLessThanOrEqual(300);
  }, 60_000);
});
