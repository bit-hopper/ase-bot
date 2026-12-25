import { describe, expect, it } from "vitest";
import { DECAN_MATRIX } from "../../src/data/decans.js";
import { MINOR_CARD_GLOSS } from "../../src/horoscope/copy/cards.js";
import { DECAN_TRANSIT_READINGS, decanTransitReading } from "../../src/phenomena/decanReadings/index.js";
import { JUPITER_DECAN_READINGS } from "../../src/phenomena/decanReadings/jupiter.js";
import { MARS_DECAN_READINGS } from "../../src/phenomena/decanReadings/mars.js";
import { MERCURY_DECAN_READINGS } from "../../src/phenomena/decanReadings/mercury.js";
import { MOON_DECAN_READINGS } from "../../src/phenomena/decanReadings/moon.js";
import { NEPTUNE_DECAN_READINGS } from "../../src/phenomena/decanReadings/neptune.js";
import { PLUTO_DECAN_READINGS } from "../../src/phenomena/decanReadings/pluto.js";
import { SATURN_DECAN_READINGS } from "../../src/phenomena/decanReadings/saturn.js";
import { SUN_DECAN_READINGS } from "../../src/phenomena/decanReadings/sun.js";
import { URANUS_DECAN_READINGS } from "../../src/phenomena/decanReadings/uranus.js";
import { VENUS_DECAN_READINGS } from "../../src/phenomena/decanReadings/venus.js";
import { FORBIDDEN_PATTERNS, graphemes } from "../horoscope/copyLint.js";

const CARD_KEYS = DECAN_MATRIX.map((d) => d.cardKey);

/**
 * A reading is Waite's upright divinatory meaning for the card, put in the body's voice. It is never a description of
 * the picture: no figures, objects or scenery. (The first version described the pictures, and a line about "resting on
 * a hoe" went out on Bluesky, where "hoe" reads as slang.) These are the words that gave those descriptions away.
 */
const PICTORIAL_WORDS =
  /\b(hoe|staff|staffs|staves|stave|wand|wands|cup|cups|coin|coins|pentacle|pentacles|sword|swords|blade|blades|blindfold\w*|bandage\w*|garden\w*|bridge|boat|ship|ships|sail|sails|river|hills?|tree|trees|flowers?|arch|laurel|wreath|rainbow|horizon|parapet|globe|window|bench|mason|scales|knight|cloak\w*|crowd|village|town|fortress|keel|hammer|bird|falcon|moonrise|ferryman|lantern|shelf)\b/i;

/**
 * Bodies whose 36 readings have been redone as meaning-only. The rewrite is going one body at a time (a body per
 * session), so each batch adds its body here; once all ten are in, delete this list and run the check on every body.
 */
const MEANING_ONLY_BODIES = ["moon", "sun", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"];

describe("decan transit readings", () => {
  for (const [planet, readings] of Object.entries(DECAN_TRANSIT_READINGS)) {
    describe(planet, () => {
      if (MEANING_ONLY_BODIES.includes(planet)) {
        it("gives the card's meaning, not a description of its picture: no figures, objects or scenery", () => {
          const hits: string[] = [];
          for (const key of CARD_KEYS) {
            const match = readings[key]!.match(PICTORIAL_WORDS);
            if (match) hits.push(`${key}: "${match[0]}"`);
          }
          expect(hits).toEqual([]);
        });
      }

      it("has exactly one reading for each of the 36 decan cards", () => {
        expect(Object.keys(readings).sort()).toEqual([...CARD_KEYS].sort());
      });

      it("is its own text: no two cards share a reading, none repeats the horoscope gloss", () => {
        const texts = Object.values(readings);
        expect(new Set(texts).size).toBe(texts.length);
        for (const key of CARD_KEYS) expect(readings[key]).not.toBe(MINOR_CARD_GLOSS[key]);
      });

      it("is a short plain reply: under 200 graphemes, no em-dash, no emoji, ends in a full stop", () => {
        for (const key of CARD_KEYS) {
          const text = readings[key]!;
          expect(graphemes(text), key).toBeLessThanOrEqual(200);
          expect(text, key).not.toContain("—");
          expect(text, key).not.toMatch(/\p{Extended_Pictographic}/u);
          expect(text, key).toMatch(/[.!?]$/);
        }
      });

      it("keeps to the voice: no clinical, Victorian-moralizing, fatalistic or advice-giving wording", () => {
        const hits: string[] = [];
        for (const key of CARD_KEYS) {
          for (const pattern of FORBIDDEN_PATTERNS) {
            const match = readings[key]!.match(pattern);
            if (match) hits.push(`${key}: "${match[0]}"`);
          }
        }
        expect(hits).toEqual([]);
      });
    });
  }

  it("all ten bodies are authored: 360 readings, one per body and card", () => {
    expect(DECAN_TRANSIT_READINGS.moon).toBe(MOON_DECAN_READINGS);
    expect(DECAN_TRANSIT_READINGS.sun).toBe(SUN_DECAN_READINGS);
    expect(DECAN_TRANSIT_READINGS.mercury).toBe(MERCURY_DECAN_READINGS);
    expect(DECAN_TRANSIT_READINGS.venus).toBe(VENUS_DECAN_READINGS);
    expect(DECAN_TRANSIT_READINGS.mars).toBe(MARS_DECAN_READINGS);
    expect(DECAN_TRANSIT_READINGS.jupiter).toBe(JUPITER_DECAN_READINGS);
    expect(DECAN_TRANSIT_READINGS.saturn).toBe(SATURN_DECAN_READINGS);
    expect(DECAN_TRANSIT_READINGS.uranus).toBe(URANUS_DECAN_READINGS);
    expect(DECAN_TRANSIT_READINGS.neptune).toBe(NEPTUNE_DECAN_READINGS);
    expect(DECAN_TRANSIT_READINGS.pluto).toBe(PLUTO_DECAN_READINGS);
    expect(Object.keys(DECAN_TRANSIT_READINGS)).toHaveLength(10);
    expect(Object.values(DECAN_TRANSIT_READINGS).reduce((n, readings) => n + Object.keys(readings!).length, 0)).toBe(360);
  });

  it("no two bodies share a reading for the same card", () => {
    for (const key of CARD_KEYS) {
      const texts = Object.values(DECAN_TRANSIT_READINGS).map((readings) => readings![key]);
      expect(new Set(texts).size, key).toBe(texts.length);
    }
  });

  it("only the Moon, which stays about 18 hours, may speak of today or tonight", () => {
    for (const [planet, readings] of Object.entries(DECAN_TRANSIT_READINGS)) {
      if (planet === "moon") continue;
      for (const key of CARD_KEYS) expect(readings[key], `${planet}/${key}`).not.toMatch(/\b(today|tonight|tomorrow|this week)\b/i);
    }
  });

  it("still falls back to the card gloss if a body's readings are ever missing", () => {
    const authored = DECAN_TRANSIT_READINGS.pluto;
    try {
      delete DECAN_TRANSIT_READINGS.pluto;
      expect(decanTransitReading("pluto", "five_of_swords")).toBe(MINOR_CARD_GLOSS.five_of_swords);
    } finally {
      DECAN_TRANSIT_READINGS.pluto = authored;
    }
  });

  it("throws on a card key that exists nowhere, rather than posting an empty reply", () => {
    expect(() => decanTransitReading("moon", "eleven_of_cups")).toThrow(/No decan reading/);
  });
});
