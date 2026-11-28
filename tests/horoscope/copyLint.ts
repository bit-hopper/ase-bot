import { ZODIAC_SIGNS } from "../../src/data/types.js";
import type { Candidate } from "../../src/horoscope/types.js";

/** §9.5 forbidden list + the clinical/diagnostic and Victorian-moralizing registers from the /draw tone pass. */
export const FORBIDDEN_PATTERNS: RegExp[] = [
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

const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
export const graphemes = (s: string): number => [...segmenter.segment(s)].length;

export const SIGN_NAMES = new RegExp(String.raw`\b(${ZODIAC_SIGNS.join("|")})\b`, "i");

/** A fully-populated Candidate for rendering tests; `over` sets the kind and its detail. */
export function makeCandidate(over: Record<string, unknown>): Candidate {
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
