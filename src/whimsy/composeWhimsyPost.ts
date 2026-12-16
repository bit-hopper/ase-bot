import { ZODIAC_SIGNS, type ZodiacSign } from "../data/types.js";
import { randomBool, randomChoice } from "../random/csprng.js";
import { SIGN_TAROT_BANK } from "./signTarotBank.js";

/** Share of posts drawn from a sign's spicy (shadow-side) lines; the rest are sweet. */
const WHIMSY_SPICY_RATE = 0.5;

/** The dedup-relevant content of one whimsy post — the fields the repeat-avoidance log tracks and
 *  checks (see selectUniqueWhimsyFragments.ts). `directive` is the full line from the sign's
 *  tarot bank (it already names the sign); `punchline` is always null now and is kept only so the
 *  whimsy_post_log schema and the dedup rules stay unchanged. */
export interface WhimsyFragments {
  sign: ZodiacSign;
  directive: string;
  punchline: string | null;
}

/** Picks one candidate: a sign, then a sweet or spicy line from that sign's tarot-card bank
 *  (signTarotBank.ts). Pure and stateless — has no notion of what's already been posted;
 *  selectUniqueWhimsyFragments layers repeat-avoidance on top by calling this repeatedly against
 *  post history. */
export function pickWhimsyFragments(): WhimsyFragments {
  const sign = randomChoice(ZODIAC_SIGNS);
  const { sweet, spicy } = SIGN_TAROT_BANK[sign];
  const directive = randomChoice(randomBool(WHIMSY_SPICY_RATE) ? spicy : sweet);
  return { sign, directive, punchline: null };
}

/** Renders fragments into post text: the bank line, closed with the ✨ marker that distinguishes
 *  whimsy from both the oracular reading voice and the plain phenomena-post register. A single
 *  trailing full stop is dropped (the ✨ takes its place); "?" and "!" stay. The bank itself keeps
 *  its periods, since the dedup log stores lines verbatim. */
export function formatWhimsyPost(fragments: WhimsyFragments): string {
  return `${fragments.directive.replace(/(?<!\.)\.$/, "")} ✨`;
}

/** Convenience wrapper for callers that don't need repeat-avoidance (e.g. quick sampling/tests). */
export function composeWhimsyPost(): string {
  return formatWhimsyPost(pickWhimsyFragments());
}
