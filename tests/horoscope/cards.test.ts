import { constants } from "sweph";
import { describe, expect, it } from "vitest";
import { DECAN_MATRIX } from "../../src/data/decans.js";
import { MAJOR_ARCANA, majorArcanaByPlanet, majorArcanaBySign } from "../../src/data/majorArcana.js";
import { PLANETS, TAROT_SUITS, ZODIAC_SIGNS, type Planet } from "../../src/data/types.js";
import { titleCase } from "../../src/output/textUtils.js";
import {
  formatDegree,
  majorCardLines,
  majorCardOwnerLabel,
  MAJOR_CARD_EMOJI,
  MAJOR_CARD_GLOSS,
  CARD_DIVIDER,
  minorCardLines,
  MINOR_CARD_GLOSS,
  possessive,
  renderCardsPost,
  SUIT_EMOJI,
} from "../../src/horoscope/copy/cards.js";
import { NO_RECENT_HEADLINES } from "../../src/horoscope/recentHeadlines.js";
import { selectHoroscopes } from "../../src/horoscope/selectHoroscopes.js";
import { CADENCES } from "../../src/horoscope/types.js";
import { scanWindow } from "../../src/horoscope/windowScanner.js";
import { routeToDecan } from "../../src/tarot/decanRouter.js";
import { FORBIDDEN_PATTERNS, graphemes, SIGN_NAMES } from "./copyLint.js";

const TEST_FLAGS = constants.SEFLG_MOSEPH | constants.SEFLG_SPEED;

const allGlosses = (): { id: string; text: string }[] => [
  ...Object.entries(MAJOR_CARD_GLOSS).map(([n, text]) => ({ id: `major/${n}`, text })),
  ...Object.entries(MINOR_CARD_GLOSS).map(([k, text]) => ({ id: `minor/${k}`, text })),
];

describe("horoscope card copy: completeness", () => {
  it("every Major Arcana (all 22: 10 via a planet, 12 via a sign) has an emoji and a gloss", () => {
    expect(MAJOR_ARCANA).toHaveLength(22);
    for (const major of MAJOR_ARCANA) {
      expect(MAJOR_CARD_EMOJI[major.arcanaNumber], `${major.name} emoji`).toBeTruthy();
      expect(MAJOR_CARD_GLOSS[major.arcanaNumber], `${major.name} gloss`).toBeTruthy();
    }
    expect(Object.keys(MAJOR_CARD_GLOSS)).toHaveLength(22);
    expect(Object.keys(MAJOR_CARD_EMOJI)).toHaveLength(22);
  });

  it("every one of the 36 decan cards has a gloss, and each suit has an emoji", () => {
    expect(DECAN_MATRIX).toHaveLength(36);
    for (const decan of DECAN_MATRIX) expect(MINOR_CARD_GLOSS[decan.cardKey], `${decan.cardName} gloss`).toBeTruthy();
    expect(Object.keys(MINOR_CARD_GLOSS).sort()).toEqual(DECAN_MATRIX.map((d) => d.cardKey).sort());
    for (const suit of TAROT_SUITS) expect(SUIT_EMOJI[suit]).toBeTruthy();
  });

  it("every planet and every sign resolves to a Major that has card copy", () => {
    for (const planet of PLANETS) expect(MAJOR_CARD_GLOSS[majorArcanaByPlanet(planet).arcanaNumber]).toBeTruthy();
    for (const sign of ZODIAC_SIGNS) expect(MAJOR_CARD_GLOSS[majorArcanaBySign(sign).arcanaNumber]).toBeTruthy();
  });
});

describe("horoscope card copy: voice lint", () => {
  it("no gloss trips a forbidden pattern (clinical, Victorian, fatalistic, certainty, medical/financial advice)", () => {
    for (const { id, text } of allGlosses()) {
      for (const pattern of FORBIDDEN_PATTERNS) expect(text, `${id}: "${text}" matched ${pattern}`).not.toMatch(pattern);
    }
  });

  it("glosses are plain sentences: capitalised, one full stop at the end, no em-dash, no doubled punctuation", () => {
    for (const { id, text } of allGlosses()) {
      expect(text, id).toMatch(/^[A-Z]/);
      expect(text, id).toMatch(/\.$/);
      expect(text.slice(0, -1), `${id}: stray terminal punctuation`).not.toMatch(/[.!?]/);
      expect(text, id).not.toMatch(/—|\s{2,}|,,|\.\.|\s[,.;]/);
      expect(text, id).toBe(text.trim());
      expect(text, id).not.toMatch(/\p{Extended_Pictographic}/u);
    }
  });

  it("glosses are brief (at most 60 graphemes) and none names a sign (they describe the card, not the placement)", () => {
    for (const { id, text } of allGlosses()) {
      expect(graphemes(text), id).toBeLessThanOrEqual(60);
      expect(text, id).not.toMatch(SIGN_NAMES);
    }
  });

  it("no duplicate glosses (case-insensitive), across Majors and Minors", () => {
    const seen = new Map<string, string>();
    for (const { id, text } of allGlosses()) {
      const key = text.toLowerCase();
      expect(seen.has(key), `${id} duplicates ${seen.get(key)}: "${text}"`).toBe(false);
      seen.set(key, id);
    }
  });

  it("each emoji is exactly one grapheme, none repeats, and none is 🪐 (the closing mark of the reply)", () => {
    const emoji = [...Object.values(MAJOR_CARD_EMOJI), ...Object.values(SUIT_EMOJI)];
    for (const e of emoji) {
      expect(graphemes(e), e).toBe(1);
      expect(e).toMatch(/\p{Extended_Pictographic}/u);
    }
    expect(new Set(emoji).size).toBe(emoji.length);
    expect(emoji).not.toContain("🪐");
  });
});

describe("possessive and formatDegree", () => {
  it("possessive: names ending in s take a bare apostrophe", () => {
    expect(possessive("Mars")).toBe("Mars'");
    expect(possessive("Venus")).toBe("Venus'");
    expect(possessive("Pisces")).toBe("Pisces'");
    expect(possessive("Aries")).toBe("Aries'");
    expect(possessive("Mercury")).toBe("Mercury's");
    expect(possessive("the Moon")).toBe("the Moon's");
    expect(possessive("Gemini")).toBe("Gemini's");
  });

  it("formatDegree: degrees and arcminutes, truncated, never rolling over to 30°00'; whole degrees drop the minutes", () => {
    expect(formatDegree(0.01)).toBe("0°");
    expect(formatDegree(3.25)).toBe("3°15'");
    expect(formatDegree(14.5)).toBe("14°30'");
    expect(formatDegree(29.999)).toBe("29°59'");
    expect(formatDegree(29.99999999)).toBe("29°59'");
    expect(formatDegree(10)).toBe("10°");
  });
});

describe("renderCardsPost", () => {
  const selection = (planet: Planet, degreeInSign = 3.25, kind = "ingress", sign: "virgo" | "gemini" = "virgo") => ({
    sign,
    headline: { kind, planet, degreeInSign } as never,
    majorCard: majorArcanaByPlanet(planet),
    minorDecanCard: routeToDecan({ sign: "sagittarius", degreeInSign }),
  });

  it("renders the agreed layout: emoji, owner label, meaning, then the exact placement and decan, closing with 🪐", () => {
    expect(renderCardsPost(selection("mercury"))).toBe(
      [
        "🪄 The Magician · Mercury's card",
        "Focused will and clear intent turn ideas into action.",
        "˙⋆⋆｡°✩⋆˚࿔✶⋆.˚✧.·.",
        "🔥 Eight of Wands · Mercury at 3°15' Sagittarius, 1st decan",
        "Swift movement and quick alignment. 🪐",
      ].join("\n"),
    );
  });

  it("shows the planet's exact degree, and the decan it falls in (1st / 2nd / 3rd)", () => {
    expect(renderCardsPost(selection("mercury", 12.5))).toContain("Nine of Wands · Mercury at 12°30' Sagittarius, 2nd decan");
    expect(renderCardsPost(selection("mercury", 29.75))).toContain("Ten of Wands · Mercury at 29°45' Sagittarius, 3rd decan");
  });

  it("names the planet being placed, with the article for the luminaries", () => {
    expect(renderCardsPost(selection("sun", 0.01))).toContain("Eight of Wands · the Sun at 0° Sagittarius, 1st decan");
    expect(renderCardsPost(selection("moon", 15))).toContain("· the Moon at 15° Sagittarius, 2nd decan");
  });

  it("says whose card it is, with proper possessives", () => {
    const label = (planet: Planet, kind = "ingress", sign: "virgo" | "gemini" = "virgo") => majorCardOwnerLabel(selection(planet, 3.25, kind, sign));
    expect(label("mars")).toBe("Mars' card");
    expect(label("venus")).toBe("Venus' card");
    expect(label("pluto")).toBe("Pluto's card");
    expect(label("moon")).toBe("the Moon's card"); // the Moon's card is The High Priestess
    expect(label("moon", "moon_in_sign")).toBe("Virgo's card"); // fallbacks use the sign's own card
    expect(label("mercury", "house_fallback", "gemini")).toBe("Gemini's card");
  });

  it("drops the owner label when it would only repeat the card's own name", () => {
    expect(majorCardOwnerLabel(selection("sun"))).toBeNull();
    expect(renderCardsPost(selection("sun"))).toMatch(/^☀️ The Sun\n/u);
    // The Moon is Pisces' card, not the Moon's, so the label stays there.
    const piscesFallback = { sign: "pisces" as const, headline: { kind: "moon_in_sign", planet: "moon", degreeInSign: 3 } as never, majorCard: majorArcanaBySign("pisces") };
    expect(piscesFallback.majorCard.name).toBe("The Moon");
    expect(majorCardOwnerLabel(piscesFallback)).toBe("Pisces' card");
    // ...and no other card repeats its owner's name
    for (const planet of PLANETS) if (planet !== "sun") expect(majorCardOwnerLabel(selection(planet))).not.toBeNull();
    for (const sign of ZODIAC_SIGNS) {
      expect(majorCardOwnerLabel({ sign, headline: { kind: "house_fallback", planet: "mars", degreeInSign: 1 } as never, majorCard: majorArcanaBySign(sign) })).not.toBeNull();
    }
  });

  it("throws loudly (never posts a half-built card) if card copy is missing", () => {
    expect(() => majorCardLines({ ...majorArcanaByPlanet("mars"), arcanaNumber: 99 }, "x")).toThrow(/No card copy/);
    expect(() => minorCardLines({ ...DECAN_MATRIX[0]!, cardKey: "nope" }, { planet: "mars", degreeInSign: 1 })).toThrow(/No card copy/);
  });

  it("post 2 fits 300 graphemes for EVERY Major (as a planet card or a sign card) × EVERY decan card × EVERY planet", () => {
    let worst = 0;
    let worstText = "";
    for (const major of MAJOR_ARCANA) {
      const owners: (string | null)[] = [
        ...PLANETS.filter((p) => majorArcanaByPlanet(p).arcanaNumber === major.arcanaNumber).map((p) =>
          majorCardOwnerLabel({ sign: "virgo", headline: { kind: "ingress", planet: p, degreeInSign: 1 } as never, majorCard: major }),
        ),
        ...ZODIAC_SIGNS.filter((s) => majorArcanaBySign(s).arcanaNumber === major.arcanaNumber).map((s) =>
          majorCardOwnerLabel({ sign: s, headline: { kind: "house_fallback", planet: "mars", degreeInSign: 1 } as never, majorCard: major }),
        ),
      ];
      expect(owners.length, `${major.name} must belong to a planet or a sign`).toBeGreaterThan(0);
      for (const owner of owners) {
        const [majorTitle, majorGloss] = majorCardLines(major, owner);
        for (const decan of DECAN_MATRIX) {
          for (const planet of PLANETS) {
            const [minorTitle, minorGloss] = minorCardLines(decan, { planet, degreeInSign: decan.degreeEnd - 0.001 });
            const text = [majorTitle, majorGloss, CARD_DIVIDER, minorTitle, `${minorGloss} 🪐`].join("\n");
            if (graphemes(text) > worst) {
              worst = graphemes(text);
              worstText = text;
            }
          }
        }
      }
    }
    expect(worst, `post 2 worst case is ${worst}:\n${worstText}`).toBeLessThanOrEqual(300);
  });

  it("renders every real selection across sample skies, all 12 signs and 3 cadences", () => {
    let rendered = 0;
    for (const day of ["2026-01-15", "2026-06-29", "2026-11-27"]) {
      const start = new Date(`${day}T15:00:00Z`);
      for (const cadence of CADENCES) {
        const days = cadence === "daily" ? 1 : cadence === "weekly" ? 7 : 29;
        const scan = scanWindow({ start, end: new Date(start.getTime() + days * 86_400_000) }, TEST_FLAGS);
        for (const sel of selectHoroscopes(scan, cadence, NO_RECENT_HEADLINES)) {
          const post = renderCardsPost(sel);
          const shape = /^\S+ [^\n]+\n[^\n]+\.\nDIVIDER\n\S+ [^\n]+ · [^\n]+ at \d+°(\d\d')? [A-Z][a-z]+, (1st|2nd|3rd) decan\n[^\n]+\. 🪐$/u;
          expect(post.replace(`\n${CARD_DIVIDER}\n`, "\nDIVIDER\n"), `${day} ${cadence} ${sel.sign}`).toMatch(shape);
          // the placement shown is the decan the card was routed from
          expect(post).toContain(`${sel.minorDecanCard.cardName} · `);
          expect(post).toContain(` ${titleCase(sel.minorDecanCard.sign)}, `);
          expect(graphemes(post)).toBeLessThanOrEqual(300);
          rendered++;
        }
      }
    }
    expect(rendered).toBe(3 * 3 * 12);
  });
});
