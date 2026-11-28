import { monochromeGlyph } from "../data/zodiac.js";
import { titleCase } from "../output/textUtils.js";
import type { HoroscopeComposer } from "./composer.js";

/**
 * Stand-in copy that exists only so the scheduler and the resumable thread can be exercised end to end
 * without the real ephemeris-backed copy. The real composer is `horoscopeComposer` in `composer.ts`.
 * Same shape as the real one: a root, then two posts per sign.
 */
export const placeholderComposer: HoroscopeComposer = {
  isPlaceholder: true,

  composeRoot(cadence, window) {
    return `[placeholder] ${titleCase(cadence)} horoscopes, ${window.start.toISOString().slice(0, 10)} → ${window.end.toISOString().slice(0, 10)} 🪐`;
  },

  composeReply(selection) {
    const { sign, headline, majorCard, minorDecanCard } = selection;
    return [
      `${monochromeGlyph(sign)} ${titleCase(sign)}\n[placeholder] ${titleCase(headline.planet)} · ${headline.kind}`,
      `[placeholder] ${majorCard.name} · ${minorDecanCard.cardName} 🪐`,
    ];
  },
};
