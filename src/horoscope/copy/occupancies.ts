import type { Planet } from "../../data/types.js";
import type { AdviceLine } from "./types.js";

/**
 * "A planet occupies the sign for part of the window" (§16, base 80). Nine bodies: the Moon never gets
 * an occupancy candidate (its only state-based story is "Moon in sign", see moonInSign.ts).
 *
 * Follows the occupancy frame ("This week, Saturn is moving through Pisces, your house of rest and
 * dreams."), so these lines describe the *climate* of a stretch rather than an event, and stay neutral
 * about direction: the planet may be retrograde while it occupies the sign.
 *
 * Voice (user, 2026-11-27): positive, present-tense invitations ("Allow yourself to be noticed").
 */
export type OccupancyPlanet = Exclude<Planet, "moon">;

export const OCCUPANCY_LINES: Record<OccupancyPlanet, AdviceLine> = {
  sun: { headline: "Your vitality is in the spotlight; step into it with intention.", supporting: "Allow yourself to be noticed." },
  mercury: { headline: "Ideas arrive fast; capture the good ones.", supporting: "Welcome every question." },
  venus: { headline: "Warmth and appreciation gather; savor them.", supporting: "Let small pleasures count." },
  mars: { headline: "Energy rises and wants a worthy task; give it one.", supporting: "Take one brave, practical step." },
  jupiter: { headline: "Generosity and growth have room to stretch; welcome them.", supporting: "Think bigger and stay kind." },
  saturn: { headline: "A steady, serious focus settles in; build it slowly.", supporting: "Trust your patience." },
  uranus: { headline: "Fresh ideas brighten the routine; let them in.", supporting: "Make room for the unexpected." },
  neptune: { headline: "Imagination softens the edges; trust what you sense.", supporting: "Invite a little wonder." },
  pluto: { headline: "Deep change works quietly in the background; let it.", supporting: "Embrace what lies beneath." },
};

export function occupancyLine(planet: Planet): AdviceLine {
  if (planet === "moon") throw new Error("the Moon has no occupancy line (see moonInSignLine)");
  return OCCUPANCY_LINES[planet];
}
