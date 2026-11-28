import type { Planet } from "../../data/types.js";
import type { AdviceLine } from "./types.js";

/**
 * The ruler-house fallback (§16): the never-empty floor, used when a sign has no scoring candidate at all.
 * The candidate is the sign's ruling planet wherever it sits at the start of the window, so the frame says
 * "Today, your ruling planet Venus is in Pisces, your house of work and routines." and these lines carry on
 * from there. Because the ruler can be any of the ten bodies and sit in any of the twelve houses, the lines
 * are keyed by planet only and written about the planet's *style*, never its place: the frame already names
 * the sign and the house.
 *
 * The quietest posts the bot makes, so the voice is the gentlest: a steady undercurrent, nothing urgent.
 * Voice (user, 2026-11-27): positive, present-tense invitations.
 *
 * Note: the engine only reaches for a fallback when *nothing else* scored, so there is no second candidate
 * and `supporting` is not rendered today. It is authored anyway so the line has the same shape as every
 * other and a future engine change cannot post a hole.
 */
export const HOUSE_FALLBACK_LINES: Record<Planet, AdviceLine> = {
  sun: { headline: "Your own light sets the pace; shine at a natural speed.", supporting: "Keep your light plain and warm." },
  moon: { headline: "Your inner tides run steady; follow where they lead.", supporting: "Make room for a soft moment." },
  mercury: { headline: "Your mind is alert and curious; follow its best questions.", supporting: "Jot down what sparks you." },
  venus: { headline: "Your sense of beauty sets the tone; surround yourself with it.", supporting: "Notice what you love." },
  mars: { headline: "Your energy is steady and ready; give it honest work.", supporting: "Start where you stand." },
  jupiter: { headline: "Generosity grows where you plant it; plant a little more.", supporting: "Share what you know." },
  saturn: { headline: "Patient work holds its own reward; keep laying the bricks.", supporting: "Small, steady effort adds up." },
  uranus: { headline: "Your original streak is welcome; let it breathe.", supporting: "Be happily unconventional." },
  neptune: { headline: "Your imagination keeps a gentle rhythm; listen for its beat.", supporting: "Dream a little on purpose." },
  pluto: { headline: "Your quiet depth is a source of strength; draw from it.", supporting: "Trust your inner resolve." },
};

export function houseFallbackLine(planet: Planet): AdviceLine {
  return HOUSE_FALLBACK_LINES[planet];
}
