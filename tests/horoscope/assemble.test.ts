import { constants } from "sweph";
import { describe, expect, it } from "vitest";
import { majorArcanaByPlanet } from "../../src/data/majorArcana.js";
import { PLANETS, ZODIAC_SIGNS } from "../../src/data/types.js";
import { emojiGlyph } from "../../src/data/zodiac.js";
import { horoscopeComposer } from "../../src/horoscope/composer.js";
import { POSTS_PER_SIGN, renderSignHeader, renderSignPost, renderSignReply } from "../../src/horoscope/copy/assemble.js";
import { CARD_DIVIDER, renderCardsPost } from "../../src/horoscope/copy/cards.js";
import { renderEventFrame, SUPPORTING_CONNECTORS } from "../../src/horoscope/copy/frames.js";
import { adviceLineFor } from "../../src/horoscope/copy/adviceLine.js";
import { renderThreadRoot, rootSkyFrom } from "../../src/horoscope/copy/threadRoot.js";
import { NO_RECENT_HEADLINES } from "../../src/horoscope/recentHeadlines.js";
import { selectHoroscopes } from "../../src/horoscope/selectHoroscopes.js";
import { CADENCES, type Cadence, type HoroscopeSelection } from "../../src/horoscope/types.js";
import { scanWindow } from "../../src/horoscope/windowScanner.js";
import { routeToDecan } from "../../src/tarot/decanRouter.js";
import { candidatesFor } from "./candidateSpace.js";
import { FORBIDDEN_PATTERNS, graphemes, makeCandidate } from "./copyLint.js";

const TEST_FLAGS = constants.SEFLG_MOSEPH | constants.SEFLG_SPEED;
const DAY_MS = 86_400_000;
const LIMIT = 300;

/** A hand-built selection (post 1 only reads sign, cadence, headline, supporting; the cards fields are filled in for post 2). */
function selectionOf(over: Partial<HoroscopeSelection> & Pick<HoroscopeSelection, "headline">): HoroscopeSelection {
  return {
    sign: "virgo",
    cadence: "daily",
    supporting: null,
    majorCard: majorArcanaByPlanet(over.headline.planet),
    minorDecanCard: routeToDecan({ sign: over.headline.planetSign, degreeInSign: over.headline.degreeInSign }),
    ...over,
  };
}

const window = (cadence: Cadence, start: Date) => ({ start, end: new Date(start.getTime() + (cadence === "daily" ? 1 : cadence === "weekly" ? 8 : 30) * DAY_MS) });

describe("reply assembler: layout", () => {
  const headline = makeCandidate({ kind: "ingress", planet: "mercury", planetSign: "virgo", house: 1, isRulerEvent: true, degreeInSign: 3.25, sign: "virgo" });
  const supporting = makeCandidate({ kind: "occupancy", planet: "venus", planetSign: "leo", house: 12, sign: "virgo" });

  it("post 1 is header, headline sentence + advice, then the supporting sentence + advice, one per line", () => {
    const post = renderSignPost(selectionOf({ headline, supporting }), "2026-12-01", "Meanwhile");
    expect(post.split("\n")).toEqual([
      "♍️ Virgo",
      `Your ruling planet Mercury enters Virgo, your own sign. ${adviceLineFor(headline).headline}`,
      `Meanwhile, Venus is moving through Leo. ${adviceLineFor(supporting).supporting}`, // short frame: no time-slot, no house tail
    ]);
  });

  it("the supporting sentence uses the short frame: no time-slot and no house tail", () => {
    const [, , line] = renderSignPost(selectionOf({ headline, supporting }), "k", "Alongside this").split("\n");
    expect(line).toMatch(/^Alongside this, Venus is moving through Leo\. /);
    expect(line).not.toMatch(/house|Today/);
  });

  it("the supporting sentence is left out entirely when there is none (always the case for the ruler-house fallback)", () => {
    const fallback = makeCandidate({ kind: "house_fallback", planet: "mercury", planetSign: "scorpio", house: 3, sign: "virgo" });
    const post = renderSignPost(selectionOf({ headline: fallback, supporting: null }), "k");
    expect(post.split("\n")).toHaveLength(2);
    expect(post).toBe(`${renderSignHeader("virgo")}\n${renderEventFrame(fallback, "daily", "full")} ${adviceLineFor(fallback).headline}`);
  });

  it("post 2 is the card layer, and a reply is exactly two posts [post 1, post 2]", () => {
    const sel = selectionOf({ headline, supporting });
    const reply = renderSignReply(sel, "k");
    expect(reply).toHaveLength(POSTS_PER_SIGN);
    expect(reply[0]).toBe(renderSignPost(sel, "k"));
    expect(reply[1]).toBe(renderCardsPost(sel));
    expect(reply[1]!.endsWith(" 🪐")).toBe(true);
  });

  it("the header glyph is the colour-emoji one (U+FE0F) for every sign, never the monochrome one", () => {
    for (const sign of ZODIAC_SIGNS) {
      expect(renderSignHeader(sign)).toBe(`${emojiGlyph(sign)} ${sign[0]!.toUpperCase()}${sign.slice(1)}`);
      expect(renderSignHeader(sign)).toContain("️");
      expect(renderSignHeader(sign)).not.toContain("︎");
    }
  });
});

describe("reply assembler: determinism", () => {
  const headline = makeCandidate({ kind: "ingress", planet: "mars", planetSign: "gemini", house: 1, sign: "gemini" });
  const supporting = makeCandidate({ kind: "occupancy", planet: "venus", planetSign: "gemini", house: 1, sign: "gemini" });

  it("the same selection and period key always rebuild the same two posts (a resumed thread must not drift)", () => {
    const sel = selectionOf({ sign: "gemini", headline, supporting });
    expect(renderSignReply(sel, "2026-12-01")).toEqual(renderSignReply(sel, "2026-12-01"));
  });

  it("the connector alternates across signs and threads, so a thread's replies don't all open alike", () => {
    const seen = new Set<string>();
    for (const sign of ZODIAC_SIGNS) {
      const line = renderSignPost(selectionOf({ sign, headline, supporting }), "2026-12-01").split("\n")[2]!;
      seen.add(line.split(",")[0]!);
    }
    expect([...seen].sort()).toEqual([...SUPPORTING_CONNECTORS].sort());
  });
});

describe("reply assembler: the 300-grapheme budget, every combination through the REAL assembler", () => {
  it("post 1 fits for every sign × headline × cadence × supporting × connector the engine could produce", () => {
    let combos = 0;
    let worst = 0;
    let worstText = "";

    for (const sign of ZODIAC_SIGNS) {
      const candidates = candidatesFor(sign);
      for (const headline of candidates) {
        for (const cadence of headline.kind === "moon_in_sign" ? (["daily"] as const) : CADENCES) {
          // the engine's supporting line is the next-ranked candidate by a *different planet*; or none at all
          const options: (typeof headline | null)[] = [null, ...candidates.filter((c) => c.planet !== headline.planet)];
          for (const supporting of options) {
            for (const connector of supporting ? SUPPORTING_CONNECTORS : ["Meanwhile"]) {
              // post 1 never reads the card fields, so skip building them for 2.6M combinations
              const text = renderSignPost({ sign, cadence, headline, supporting } as HoroscopeSelection, "k", connector);
              combos++;
              // UTF-16 length is an upper bound on graphemes, so the (slow) segmenter only runs when it could set a new worst
              if (text.length > worst) {
                const count = graphemes(text);
                if (count > worst) {
                  worst = count;
                  worstText = text;
                }
              }
            }
          }
        }
      }
    }

    expect(combos).toBeGreaterThan(1_000_000);
    expect(worst, `post 1 worst case is ${worst}:\n${worstText}`).toBeLessThanOrEqual(LIMIT);
  }, 300_000);
});

describe("reply assembler: voice lint over the assembled sentences", () => {
  /** Every distinct sentence the assembler can put in post 1, headline and supporting, with its advice line. */
  function assembledLines(): string[] {
    const lines = new Set<string>();
    for (const sign of ZODIAC_SIGNS) {
      for (const c of candidatesFor(sign)) {
        for (const cadence of CADENCES) lines.add(`${renderEventFrame(c, cadence, "full")} ${adviceLineFor(c).headline}`);
        for (const connector of SUPPORTING_CONNECTORS) lines.add(`${renderEventFrame(c, "daily", "short", connector)} ${adviceLineFor(c).supporting}`);
      }
    }
    return [...lines];
  }

  it("no assembled sentence trips a forbidden pattern, an em-dash, a stray slot, or doubled punctuation", () => {
    const lines = assembledLines();
    expect(lines.length).toBeGreaterThan(5000);
    for (const text of lines) {
      for (const pattern of FORBIDDEN_PATTERNS) expect(text, `"${text}" matched ${pattern}`).not.toMatch(pattern);
      expect(text, text).not.toMatch(/[{}—]|\s{2,}|,,|\.\.|\s[,.;]|undefined|NaN/);
      expect(text, text).toMatch(/^[A-Z].*\.$/);
    }
  });

  it('"your ruling planet" / "your ruling body", never "your ruler": the Sun and Moon are bodies, every other planet a planet', () => {
    for (const text of assembledLines()) {
      for (const [, word, what] of text.matchAll(/your ruling (\w+) (the \w+|\w+)/g)) {
        const luminary = what === "the Sun" || what === "the Moon";
        expect(word, text).toBe(luminary ? "body" : "planet");
      }
      expect(text, text).not.toMatch(/your ruling (?!planet |body )/);
    }
  });
});

describe("reply assembler: real skies", () => {
  const days = ["2026-01-15", "2026-02-20", "2026-03-20", "2026-05-09", "2026-06-29", "2026-08-12", "2026-10-24", "2026-11-27"];

  it("every real selection (12 signs × 3 cadences × 8 skies) assembles into two clean posts within 300 graphemes", () => {
    let replies = 0;
    let withoutSupporting = 0;
    for (const day of days) {
      const start = new Date(`${day}T15:00:00Z`);
      for (const cadence of CADENCES) {
        const scan = scanWindow(window(cadence, start), TEST_FLAGS);
        const selections = selectHoroscopes(scan, cadence, NO_RECENT_HEADLINES);
        expect(selections).toHaveLength(12);
        for (const sel of selections) {
          const label = `${day} ${cadence} ${sel.sign}`;
          const [post1, post2] = renderSignReply(sel, `${cadence}|${day}`);

          // Card names are proper nouns, not authored copy ("Wheel of Fortune" would trip the "fortune" pattern)
          const authored = (post: string) => post.replace(sel.majorCard.name, "").replace(sel.minorDecanCard.cardName, "");
          expect(post2.split("\n"), label).toContain(CARD_DIVIDER); // the line between the two cards
          for (const post of [post1, post2.replace(`\n${CARD_DIVIDER}\n`, "\n")]) {
            expect(graphemes(post), label).toBeLessThanOrEqual(LIMIT);
            expect(post, label).not.toMatch(/[{}—]|\s{2,}|,,|\.\.|\s[,.;]|undefined|NaN|\bruler\b/);
            for (const pattern of FORBIDDEN_PATTERNS) expect(authored(post), `${label} matched ${pattern}`).not.toMatch(pattern);
          }

          const lines = post1.split("\n");
          expect(lines[0], label).toBe(renderSignHeader(sel.sign));
          // A daily has no time-slot: it opens straight on the sky, capitalised, with no orphaned comma.
          expect(lines[1], label).toMatch(cadence === "daily" ? /^[A-Z]/ : /^(This week|This lunar cycle), /);
          expect(lines[1], label).not.toMatch(/^[,\s]|^(Today|Tonight)\b/);
          if (sel.supporting) {
            expect(lines, label).toHaveLength(3);
            expect(lines[2], label).toMatch(/^(Meanwhile|Alongside this), /);
          } else {
            expect(lines, label).toHaveLength(2);
            withoutSupporting++;
          }
          expect(post2.endsWith(" 🪐"), label).toBe(true);
          expect(post1.includes("🪐"), label).toBe(false);
          replies++;
        }
      }
    }
    expect(replies).toBe(days.length * 3 * 12);
    expect(withoutSupporting).toBeLessThan(replies); // the sample isn't all fallbacks
  }, 120_000);
});

describe("horoscopeComposer", () => {
  it("is the real composer, not the placeholder", () => {
    expect(horoscopeComposer.isPlaceholder).toBe(false);
  });

  it("composeRoot renders the real root from the Sun and Moon at the window start (all three cadences)", () => {
    for (const cadence of CADENCES) {
      const win = window(cadence, new Date("2026-11-27T15:00:00Z"));
      const { startPositions } = scanWindow(win, TEST_FLAGS);
      const root = horoscopeComposer.composeRoot(cadence, win, startPositions);
      expect(root).toBe(renderThreadRoot(cadence, win, rootSkyFrom(cadence, startPositions.sun, startPositions.moon)));
      expect(root.endsWith(" 🪐")).toBe(true);
      expect(graphemes(root)).toBeLessThanOrEqual(LIMIT);
      expect(root).not.toContain("placeholder");
    }
  });

  it("composeReply returns exactly two posts, and carries the period key into the connector choice", () => {
    const win = window("daily", new Date("2026-11-27T15:00:00Z"));
    const [sel] = selectHoroscopes(scanWindow(win, TEST_FLAGS), "daily", NO_RECENT_HEADLINES);
    expect(horoscopeComposer.composeReply(sel!, "2026-11-27")).toEqual(renderSignReply(sel!, "2026-11-27"));
    expect(horoscopeComposer.composeReply(sel!, "2026-11-27")).toHaveLength(POSTS_PER_SIGN);
  });
});

describe("the planets in play", () => {
  it("every one of the ten bodies is reachable as a headline (so the budget enumeration really covers them)", () => {
    const planets = new Set(ZODIAC_SIGNS.flatMap((s) => candidatesFor(s).map((c) => c.planet)));
    expect([...planets].sort()).toEqual([...PLANETS].sort());
  });
});
