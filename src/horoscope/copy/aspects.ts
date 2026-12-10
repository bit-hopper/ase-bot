import type { Planet } from "../../data/types.js";
import type { AdviceLine } from "./types.js";

/**
 * Whole-sign aspects of a planet to the reader's sign (§16, base 60). Two tones, because the engine only
 * needs the felt quality, not the exact angle: sextile / trine are **harmonious**, square / opposition
 * **challenging** (`aspectTone` in ranking.ts). The frame already names the exact aspect
 * ("Mars in Libra, your house of partnerships, opposes your sign."), so the advice doesn't repeat it.
 *
 * Voice (user, 2026-11-27): positive, present-tense invitations. Challenging lines frame tension as
 * something to work with, never a warning (§9.5: agency, not prediction). The Moon forms no aspect
 * candidates, so there are nine planets.
 */
export type AspectPlanet = Exclude<Planet, "moon">;
export type AspectTone = "harmonious" | "challenging";

export const ASPECT_LINES: Record<AspectTone, Record<AspectPlanet, AdviceLine>> = {
  harmonious: {
    sun: { headline: "Confidence comes easily; let it carry you somewhere good.", supporting: "Allow yourself to shine." },
    mercury: { headline: "Words come easily; voice what's been on your mind.", supporting: "Share the words you've been saving." },
    venus: { headline: "Affection and ease are close; accept them gladly.", supporting: "Be generous with your appreciation." },
    mars: { headline: "Your drive has a clear path; put it to good use.", supporting: "Act on the good idea." },
    jupiter: { headline: "Doors open more easily; step through the one that fits.", supporting: "Say yes with confidence." },
    saturn: { headline: "Steady effort builds firm ground under you.", supporting: "Keep going at your own pace." },
    uranus: { headline: "A fresh angle appears with little effort; try it out.", supporting: "Embrace playful experiments." },
    neptune: { headline: "Intuition runs clear and kind; listen closely.", supporting: "Honor the gentle nudge." },
    pluto: { headline: "Deep change feels supported; take a courageous look inside.", supporting: "Recognize your own strength." },
  },
  challenging: {
    sun: { headline: "Pressure sharpens who you are; answer with honesty.", supporting: "Stand tall and stay open." },
    mercury: { headline: "Messages need a little care; pause and double-check.", supporting: "Choose clear, simple words." },
    venus: { headline: "Your wants and values are talking; name each one.", supporting: "Choose with care." },
    mars: { headline: "Strong feeling is fuel; aim it at the real obstacle.", supporting: "Breathe first, then move." },
    jupiter: { headline: "Your appetite is big; shape it with a clear plan.", supporting: "Pick what's worth expanding." },
    saturn: { headline: "A firm limit offers structure; work with it.", supporting: "Honor the boundary as a guide." },
    uranus: { headline: "Restless energy wants a change; channel it into something real.", supporting: "Shake things up on purpose." },
    neptune: { headline: "Details soften at the edges; ground yourself in what's real.", supporting: "Check the facts, then trust." },
    pluto: { headline: "Old patterns stir; choose your response with intention.", supporting: "Hold your center." },
  },
};

export function aspectLine(planet: Planet, tone: AspectTone): AdviceLine {
  if (planet === "moon") throw new Error("the Moon forms no aspect candidates, so it has no aspect line");
  return ASPECT_LINES[tone][planet];
}
