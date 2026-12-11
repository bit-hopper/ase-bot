import { describe, expect, it } from "vitest";
import { SIGN_TAROT_BANK } from "../../src/whimsy/signTarotBank.js";
import { MAJOR_ARCANA } from "../../src/data/majorArcana.js";
import { ZODIAC_SIGNS } from "../../src/data/types.js";

const titleSign = (sign: string): string => `${sign.charAt(0).toUpperCase()}${sign.slice(1)}`;
const allLines = (): string[] => ZODIAC_SIGNS.flatMap((sign) => [...SIGN_TAROT_BANK[sign].sweet, ...SIGN_TAROT_BANK[sign].spicy]);

/** Spec §9.7 boundary list + the pull-voice rule (no clinical/diagnostic phrasing) as a regression guard. */
const FORBIDDEN_PATTERNS: RegExp[] = [
  /\bsell your stocks?\b/i,
  /\bskip (your )?meds?\b/i,
  /\bquit your job\b/i,
  /@[a-z0-9._-]+\.[a-z]{2,}/i,
  /\b(anxiety|depress\w*|disorder|trauma\w*|narciss\w*|toxic|gaslight\w*)\b/i,
  /\b(suicid\w*|hurt yourself)\b/i,
  /\bfuck|\bshit\b|\bbitch\b/i,
];
const BRITISH_SPELLINGS = /\b\w*(apologis|analys|romanticis|intellectualis|colour|favour)\w*/i;

describe("SIGN_TAROT_BANK", () => {
  it("covers every zodiac sign", () => {
    expect(Object.keys(SIGN_TAROT_BANK).sort()).toEqual([...ZODIAC_SIGNS].sort());
  });

  it("pairs each sign with the Major Arcana card the rest of the bot uses", () => {
    for (const sign of ZODIAC_SIGNS) {
      const card = MAJOR_ARCANA.find((c) => c.correspondingSign === sign);
      expect(card, sign).toBeDefined();
      expect(SIGN_TAROT_BANK[sign].card).toBe(card!.name);
    }
  });

  it("has at least a dozen lines per sign, in both registers, so a sign can go ~6 appearances without a repeat", () => {
    for (const sign of ZODIAC_SIGNS) {
      const { sweet, spicy } = SIGN_TAROT_BANK[sign];
      expect(sweet.length, `${sign} sweet`).toBeGreaterThanOrEqual(6);
      expect(spicy.length, `${sign} spicy`).toBeGreaterThanOrEqual(6);
      expect(sweet.length + spicy.length, sign).toBeGreaterThanOrEqual(12);
    }
  });

  it("every line opens with its own sign, names no other sign, and is a complete sentence", () => {
    for (const sign of ZODIAC_SIGNS) {
      for (const line of [...SIGN_TAROT_BANK[sign].sweet, ...SIGN_TAROT_BANK[sign].spicy]) {
        expect(line.startsWith(`${titleSign(sign)}, `), line).toBe(true);
        for (const other of ZODIAC_SIGNS.filter((s) => s !== sign)) expect(line, line).not.toContain(titleSign(other));
        expect(line, line).toMatch(/[.!?]$/);
        expect(line.length, line).toBeLessThan(120);
      }
    }
  });

  it("has no duplicate lines anywhere in the bank", () => {
    const lines = allLines().map((l) => l.toLowerCase());
    expect(new Set(lines).size).toBe(lines.length);
  });

  it("trips none of the §9.7 content-boundary or clinical-phrasing guards, and uses American spelling", () => {
    for (const line of allLines()) {
      for (const pattern of FORBIDDEN_PATTERNS) expect(line, `"${line}" matched ${pattern}`).not.toMatch(pattern);
      expect(line, line).not.toMatch(BRITISH_SPELLINGS);
    }
  });
});
