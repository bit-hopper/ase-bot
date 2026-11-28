import type { EclipseKind } from "../../astro/eclipses.js";
import type { NotableMoonPhase } from "../../astro/moonPhaseExact.js";
import type { AdviceLine } from "./types.js";

/**
 * A New / Full Moon, quarter or eclipse in the reader's own sign (§16, base 90; quarters 70). Because these
 * only headline the sign the Moon (or Sun, for a solar eclipse) is actually in, the frame always ends
 * "…, your own sign." — so no line needs to name a sign or a house.
 *
 * Eclipses are written as clearings and doorways, never as omens (§9.5: nothing fatalistic). Voice (user,
 * 2026-11-27): positive, present-tense invitations.
 */
export const PHASE_LINES: Record<NotableMoonPhase, AdviceLine> = {
  new_moon: { headline: "A fresh page opens; set an intention and plant it.", supporting: "Allow a small, sincere beginning." },
  first_quarter: { headline: "Your intention gathers strength; commit to it.", supporting: "Take one decisive step." },
  full_moon: { headline: "What you started comes into the light; notice how far it's come.", supporting: "Celebrate what's ripe." },
  last_quarter: { headline: "Time to edit and let go; keep what still serves you.", supporting: "Allow yourself to rest." },
};

export const ECLIPSE_LINES: Record<EclipseKind, AdviceLine> = {
  lunar: { headline: "A big release is in the air; set down what's finished.", supporting: "Trust the clearing." },
  solar: { headline: "A doorway to a new chapter opens; step in when you're ready.", supporting: "Welcome a fresh start." },
};

export function phaseLine(phase: NotableMoonPhase): AdviceLine {
  return PHASE_LINES[phase];
}

export function eclipseLine(eclipse: EclipseKind): AdviceLine {
  return ECLIPSE_LINES[eclipse];
}
