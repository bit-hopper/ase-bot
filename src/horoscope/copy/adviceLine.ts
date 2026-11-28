import { aspectTone } from "../ranking.js";
import type { Candidate } from "../types.js";
import { aspectLine } from "./aspects.js";
import { ingressLine } from "./ingresses.js";
import { eclipseLine, phaseLine } from "./lunations.js";
import { moonInSignLine } from "./moonInSign.js";
import { occupancyLine } from "./occupancies.js";
import { stationLine } from "./stations.js";
import type { AdviceLine } from "./types.js";

/**
 * The authored advice (headline + supporting companion) for whatever the engine picked: one switch over
 * every candidate kind so the assembler (session 7) never has to know which file a line lives in, and a
 * kind that gains no line fails loudly instead of posting a bare frame.
 *
 * `house_fallback` is the one kind without a line yet: its line is session 6 content.
 */
export function adviceLineFor(candidate: Candidate): AdviceLine {
  switch (candidate.kind) {
    case "ingress":
      return ingressLine(candidate.planet);
    case "station":
      return stationLine(candidate.planet, candidate.direction);
    case "occupancy":
      return occupancyLine(candidate.planet);
    case "aspect":
      return aspectLine(candidate.planet, aspectTone(candidate.aspect));
    case "phase":
      return phaseLine(candidate.phase);
    case "eclipse":
      return eclipseLine(candidate.eclipse);
    case "moon_in_sign":
      return moonInSignLine(candidate.planetSign);
    case "house_fallback":
      throw new Error("house_fallback has no advice line yet (session 6 content)");
  }
}
