import { ZODIAC_SIGNS, type Element, type Modality, type ZodiacSign } from "./types.js";

export interface ZodiacEntry {
  sign: ZodiacSign;
  glyph: string;
  element: Element;
  modality: Modality;
  /** 0-11, Aries first. Used to derive opposite/square relationships. */
  order: number;
}

const GLYPHS: Record<ZodiacSign, string> = {
  aries: "♈",
  taurus: "♉",
  gemini: "♊",
  cancer: "♋",
  leo: "♌",
  virgo: "♍",
  libra: "♎",
  scorpio: "♏",
  sagittarius: "♐",
  capricorn: "♑",
  aquarius: "♒",
  pisces: "♓",
};

const ELEMENT_BY_SIGN: Record<ZodiacSign, Element> = {
  aries: "fire",
  taurus: "earth",
  gemini: "air",
  cancer: "water",
  leo: "fire",
  virgo: "earth",
  libra: "air",
  scorpio: "water",
  sagittarius: "fire",
  capricorn: "earth",
  aquarius: "air",
  pisces: "water",
};

const MODALITY_BY_SIGN: Record<ZodiacSign, Modality> = {
  aries: "cardinal",
  cancer: "cardinal",
  libra: "cardinal",
  capricorn: "cardinal",
  taurus: "fixed",
  leo: "fixed",
  scorpio: "fixed",
  aquarius: "fixed",
  gemini: "mutable",
  virgo: "mutable",
  sagittarius: "mutable",
  pisces: "mutable",
};

export const ZODIAC: Record<ZodiacSign, ZodiacEntry> = Object.fromEntries(
  ZODIAC_SIGNS.map((sign, order) => [
    sign,
    { sign, glyph: GLYPHS[sign], element: ELEMENT_BY_SIGN[sign], modality: MODALITY_BY_SIGN[sign], order },
  ]),
) as Record<ZodiacSign, ZodiacEntry>;

/** U+FE0E (VARIATION SELECTOR-15): asks for the text (monochrome) rendering of the preceding character. */
export const TEXT_PRESENTATION_SELECTOR = "\uFE0E";

/** The sign's glyph in monochrome form (glyph + U+FE0E). The bare U+2648-2653 characters default to
 *  colour emoji on most platforms, so user-facing reading/horoscope output uses this instead.
 *  `ZODIAC[sign].glyph` stays bare on purpose: signAliases.ts/bioParser.ts match *user-typed* glyphs
 *  against it, and a bio's "♌" has no selector. */
export function monochromeGlyph(sign: ZodiacSign): string {
  return ZODIAC[sign].glyph + TEXT_PRESENTATION_SELECTOR;
}

/** U+FE0F (VARIATION SELECTOR-16): asks for the colour emoji rendering of the preceding character. */
export const EMOJI_PRESENTATION_SELECTOR = "️";

/** The sign's glyph in explicit colour-emoji form (glyph + U+FE0F). Horoscope headers use this (user, 2026-11-27: the
 *  coloured signs sit well beside the tarot card emoji). The bare characters already default to colour on most
 *  platforms; the selector just makes it explicit everywhere. Still never written into `ZODIAC[sign].glyph`. */
export function emojiGlyph(sign: ZodiacSign): string {
  return ZODIAC[sign].glyph + EMOJI_PRESENTATION_SELECTOR;
}

export function oppositeSign(sign: ZodiacSign): ZodiacSign {
  const order = (ZODIAC[sign].order + 6) % 12;
  return ZODIAC_SIGNS[order]!;
}

/** The two signs square (90°) to the given sign — same modality, not the same sign. */
export function squareSigns(sign: ZodiacSign): [ZodiacSign, ZodiacSign] {
  const order = ZODIAC[sign].order;
  return [ZODIAC_SIGNS[(order + 3) % 12]!, ZODIAC_SIGNS[(order + 9) % 12]!];
}
