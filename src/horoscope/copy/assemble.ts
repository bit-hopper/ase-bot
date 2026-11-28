import { monochromeGlyph } from "../../data/zodiac.js";
import { titleCase } from "../../output/textUtils.js";
import type { Cadence, HoroscopeSelection } from "../types.js";
import { adviceLineFor } from "./adviceLine.js";
import { renderCardsPost } from "./cards.js";
import { pickConnector, renderEventFrame } from "./frames.js";

/**
 * The reply assembler (spec §16 "Reply layout"): every sign's reply is a thread of exactly two posts.
 *
 *   post 1   ♍︎ Virgo
 *            Today and tonight, Mercury enters Virgo, your own sign. {headline advice}
 *            Meanwhile, Venus is moving through Leo, your house of work and routines. {supporting advice}
 *   post 2   the card layer (`renderCardsPost`), closing with 🪐
 *
 * The supporting sentence is left out when the engine had no second candidate (always the case for the
 * ruler-house fallback). Everything here is a pure function of the selection and the period key, never random:
 * a resumed thread must rebuild exactly the post it would have posted.
 */

/** Every sign's reply is this many posts. */
export const POSTS_PER_SIGN = 2;

/** The header line of post 1: a monochrome sign glyph (U+FE0E) and the sign's name. */
export function renderSignHeader(sign: HoroscopeSelection["sign"]): string {
  return `${monochromeGlyph(sign)} ${titleCase(sign)}`;
}

/** The seed that picks a sign's supporting connector: stable across a restart, varies by sign and by thread. */
export function connectorSeed(cadence: Cadence, periodKey: string, sign: HoroscopeSelection["sign"]): string {
  return `${cadence}|${periodKey}|${sign}`;
}

/**
 * Post 1: header, headline sentence + advice, and (when there is one) the supporting sentence + advice.
 * `connector` overrides the seeded pick; production never passes it, the budget tests do (to price both).
 */
export function renderSignPost(selection: HoroscopeSelection, periodKey: string, connector?: string): string {
  const { sign, cadence, headline, supporting } = selection;
  const lines = [renderSignHeader(sign), `${renderEventFrame(headline, cadence, "full")} ${adviceLineFor(headline).headline}`];
  if (supporting) {
    const opener = connector ?? pickConnector(connectorSeed(cadence, periodKey, sign));
    lines.push(`${renderEventFrame(supporting, cadence, "short", opener)} ${adviceLineFor(supporting).supporting}`);
  }
  return lines.join("\n");
}

/** Both posts of a sign's reply, in posting order. */
export function renderSignReply(selection: HoroscopeSelection, periodKey: string): [string, string] {
  return [renderSignPost(selection, periodKey), renderCardsPost(selection)];
}
