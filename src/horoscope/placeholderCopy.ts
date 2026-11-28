import { monochromeGlyph } from "../data/zodiac.js";
import { titleCase } from "../output/textUtils.js";
import type { Cadence, HoroscopeSelection, TimeWindow } from "./types.js";

/**
 * What the thread poster needs from the copy layer. Session 3 ships the PLACEHOLDER implementation
 * below purely so the scheduler can be exercised end to end; sessions 4-7 replace it with the real
 * assembler (spec §16: header → headline → supporting → tarot line + 🪐) behind this same interface.
 */
export interface HoroscopeComposer {
  /** True for stand-in copy that must never reach a live audience. */
  readonly isPlaceholder: boolean;
  composeRoot(cadence: Cadence, window: TimeWindow): string;
  composeReply(selection: HoroscopeSelection): string;
}

export const placeholderComposer: HoroscopeComposer = {
  isPlaceholder: true,

  composeRoot(cadence, window) {
    return `[placeholder] ${titleCase(cadence)} horoscopes, ${window.start.toISOString().slice(0, 10)} → ${window.end.toISOString().slice(0, 10)} 🪐`;
  },

  composeReply(selection) {
    const { sign, headline, majorCard, minorDecanCard } = selection;
    return [
      `${monochromeGlyph(sign)} ${titleCase(sign)}`,
      `[placeholder] ${titleCase(headline.planet)} · ${headline.kind}`,
      `${majorCard.name} · ${minorDecanCard.cardName} 🪐`,
    ].join("\n");
  },
};
