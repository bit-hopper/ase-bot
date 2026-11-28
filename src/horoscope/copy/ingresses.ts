import type { Planet } from "../../data/types.js";
import type { AdviceLine } from "./types.js";

/**
 * Ingress lines for all 10 bodies. The spec's draft counted 9; the Moon is the tenth, because the engine
 * treats "Moon enters S" as an ordinary ingress (and it is Cancer's ruling-planet event), so it needs
 * its own line. Each line is neutral about direction so it also serves a retrograde planet that
 * "slips back into" the previous sign.
 */
export const INGRESS_LINES: Record<Planet, AdviceLine> = {
  sun: { headline: "A new season of attention begins; follow what lights you up.", supporting: "Let your focus follow the light." },
  moon: { headline: "Your emotional weather shifts; check in with what you need.", supporting: "Let your feelings set the pace." },
  mercury: { headline: "Your thinking takes on a new tone; choose words on purpose.", supporting: "Ask the question you've been saving." },
  venus: { headline: "Your tastes shift shape; notice what draws you in.", supporting: "Give your tastes a little room." },
  mars: { headline: "Your energy finds a new style; aim it at what you care about.", supporting: "Spend your effort where it counts." },
  jupiter: { headline: "Growth opens a new doorway; walk through what feels true.", supporting: "Aim a little higher." },
  saturn: { headline: "A new chapter of structure begins; build what's meant to last.", supporting: "Choose what deserves your steadiness." },
  uranus: { headline: "Something old loosens its grip; leave room for surprise.", supporting: "Try one thing you've never tried." },
  neptune: { headline: "The dream layer shifts; let your intuition do the talking.", supporting: "Let imagination take the lead." },
  pluto: { headline: "A deep current changes course; notice what's ready to move.", supporting: "Release what has already left." },
};

export function ingressLine(planet: Planet): AdviceLine {
  return INGRESS_LINES[planet];
}
