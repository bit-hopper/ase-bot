import { PLANET_RETROGRADE_NOTE } from "../../data/planetInterpretations.js";
import { RETROGRADE_CAPABLE_PLANETS, type Planet } from "../../data/types.js";
import type { AdviceLine } from "./types.js";

/** The Sun and Moon never turn retrograde, so only these 8 bodies station (spec §16). */
export type StationPlanet = Exclude<Planet, "sun" | "moon">;

/**
 * The headline reuses `PLANET_RETROGRADE_NOTE` (the /check wording, single source of truth) minus its
 * "Retrograde:" label — the event frame already says "turns retrograde", so keeping the label would
 * say it twice. The notes continue in lower case after the colon, so the first letter is capitalised,
 * and any em-dash becomes a semicolon (no em-dashes anywhere in horoscope copy).
 */
export function stripRetrogradeLabel(note: string): string {
  const rest = note.replace(/^Retrograde:\s*/, "").replace(/\s*—\s*/g, "; ");
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}

/** Lighter second beats for the retrograde headlines above (follow "Meanwhile, X turns retrograde in Y."). */
const RETROGRADE_SUPPORTING: Record<StationPlanet, string> = {
  mercury: "Second drafts are welcome.",
  venus: "Revisit what still feels true.",
  mars: "Rest the engine, keep the aim.",
  jupiter: "Take the inner route for now.",
  saturn: "Check the beams first.",
  uranus: "Let a new idea take its time.",
  neptune: "Trust what comes into focus.",
  pluto: "What's changing needs no audience.",
};

export const RETROGRADE_STATION_LINES: Record<StationPlanet, AdviceLine> = Object.fromEntries(
  (RETROGRADE_CAPABLE_PLANETS as readonly StationPlanet[]).map((planet) => [
    planet,
    { headline: stripRetrogradeLabel(PLANET_RETROGRADE_NOTE[planet]), supporting: RETROGRADE_SUPPORTING[planet] },
  ]),
) as Record<StationPlanet, AdviceLine>;

/** Direct stations: the motion resumes, so the headline looks forward; the supporting line is one small step. */
export const DIRECT_STATION_LINES: Record<StationPlanet, AdviceLine> = {
  mercury: { headline: "Clarity returns; pick up the thread you set down.", supporting: "Say what you've been rehearsing." },
  venus: { headline: "What you value comes back into focus; step toward it.", supporting: "Reach for what feels worth keeping." },
  mars: { headline: "Your drive has its direction back; go where it points.", supporting: "Start the thing you keep circling." },
  jupiter: { headline: "Growth surfaces again; take the next generous step.", supporting: "Say yes to something bigger." },
  saturn: { headline: "What you reinforced is ready to carry real weight.", supporting: "Commit to the plan you trust." },
  uranus: { headline: "What shifted inside is ready to show; let it.", supporting: "Try the door you keep passing." },
  neptune: { headline: "The clearer picture is yours; trust what you saw.", supporting: "Follow the pull you can't explain." },
  pluto: { headline: "The deep change surfaces; meet it with open hands.", supporting: "Let go of what's ready to go." },
};

/** The authored line for a station. Throws for the Sun and Moon — they never station, so a caller asking is a bug. */
export function stationLine(planet: Planet, direction: "retrograde" | "direct"): AdviceLine {
  if (planet === "sun" || planet === "moon") {
    throw new Error(`${planet} never stations, so it has no station line`);
  }
  return (direction === "retrograde" ? RETROGRADE_STATION_LINES : DIRECT_STATION_LINES)[planet];
}
