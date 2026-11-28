import type { ZodiacSign } from "../../data/types.js";
import type { AdviceLine } from "./types.js";

/**
 * "The Moon is in your own sign" (§16, daily only, base 40): the one story that is genuinely different for
 * each of the 12 readers, so unlike every other line these are keyed by sign. They describe how feelings run
 * under that sign's Moon and name no sign themselves (the frame does: "Today, the Moon is in Gemini, your
 * own sign."). Voice (user, 2026-11-27): positive, present-tense invitations.
 */
export const MOON_IN_SIGN_LINES: Record<ZodiacSign, AdviceLine> = {
  aries: { headline: "Your instincts run bold and quick; trust the first spark.", supporting: "Act on your courage." },
  taurus: { headline: "You crave comfort and steadiness; give yourself both.", supporting: "Slow down and savor." },
  gemini: { headline: "Your feelings come through words; talk it out.", supporting: "Follow your curiosity." },
  cancer: { headline: "Home and heart call you close; tend to what feels safe.", supporting: "Be gentle with yourself." },
  leo: { headline: "Your heart wants to be seen; share your warmth freely.", supporting: "Let yourself be generous." },
  virgo: { headline: "Small, careful acts soothe you; tidy one corner of life.", supporting: "Care shows in the details." },
  libra: { headline: "Balance and beauty restore you; seek harmony around you.", supporting: "Choose peace when you can." },
  scorpio: { headline: "Your emotions run deep and private; honor what you feel.", supporting: "Trust your intensity." },
  sagittarius: { headline: "Your spirit wants room to roam; follow what excites you.", supporting: "Say yes to adventure." },
  capricorn: { headline: "Quiet determination steadies you; do the next right thing.", supporting: "Small steps still count." },
  aquarius: { headline: "Your heart feels freest among kindred minds; reach out.", supporting: "Be your own kind of original." },
  pisces: { headline: "Tender and dreamy, you soak up the mood; protect your energy.", supporting: "Allow your senses to rest." },
};

export function moonInSignLine(sign: ZodiacSign): AdviceLine {
  return MOON_IN_SIGN_LINES[sign];
}
