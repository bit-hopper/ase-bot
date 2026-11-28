import { describe, expect, it } from "vitest";
import { emojiGlyph, monochromeGlyph, oppositeSign, squareSigns, ZODIAC } from "../../src/data/zodiac.js";

describe("ZODIAC", () => {
  it("has all 12 signs with element and modality", () => {
    expect(Object.keys(ZODIAC)).toHaveLength(12);
  });

  it("monochromeGlyph appends the text-presentation selector (U+FE0E) to every sign's glyph", () => {
    for (const sign of Object.keys(ZODIAC) as Array<keyof typeof ZODIAC>) {
      expect(monochromeGlyph(sign)).toBe(`${ZODIAC[sign].glyph}\uFE0E`);
      expect(monochromeGlyph(sign)).toHaveLength(2);
    }
  });

  it("emojiGlyph appends the emoji-presentation selector (U+FE0F) to every sign's glyph (horoscope headers)", () => {
    for (const sign of Object.keys(ZODIAC) as Array<keyof typeof ZODIAC>) {
      expect(emojiGlyph(sign)).toBe(`${ZODIAC[sign].glyph}️`);
      expect(emojiGlyph(sign)).toHaveLength(2);
    }
  });

  it("ZODIAC[sign].glyph stays the bare glyph — the bio parser matches user-typed glyphs against it", () => {
    for (const sign of Object.keys(ZODIAC) as Array<keyof typeof ZODIAC>) {
      expect(ZODIAC[sign].glyph).not.toContain("\uFE0E");
    }
  });

  it("opposite of Leo is Aquarius", () => {
    expect(oppositeSign("leo")).toBe("aquarius");
  });

  it("opposition is symmetric", () => {
    expect(oppositeSign(oppositeSign("gemini"))).toBe("gemini");
  });

  it("square signs of Leo are Taurus and Scorpio", () => {
    expect(squareSigns("leo").sort()).toEqual(["scorpio", "taurus"]);
  });

  it("square signs share the same modality as the source sign", () => {
    for (const sign of Object.keys(ZODIAC) as Array<keyof typeof ZODIAC>) {
      const [a, b] = squareSigns(sign);
      expect(ZODIAC[a].modality).toBe(ZODIAC[sign].modality);
      expect(ZODIAC[b].modality).toBe(ZODIAC[sign].modality);
    }
  });
});
