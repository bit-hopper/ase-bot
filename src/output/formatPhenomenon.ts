import type { EclipseEvent } from "../astro/eclipses.js";
import type { MoonPhaseExactEvent } from "../astro/moonPhaseExact.js";
import { DECAN_MATRIX } from "../data/decans.js";
import { PLANET_LABEL } from "../horoscope/copy/frames.js";
import type { DecanCrossingEvent } from "../phenomena/decanCrossings.js";
import type { IngressEvent, StationEvent } from "../phenomena/detectStationsAndIngresses.js";
import { decanTransitReading } from "../phenomena/decanReadings/index.js";
import { phenomenaTemplate } from "../phenomena/phenomenaTemplates.js";
import { interpolateSlots } from "../templates/slots.js";
import type { ReplyThread } from "./replyThread.js";
import { moonPhaseLabel, titleCase } from "./textUtils.js";

/** Phenomena posts are one short factual sentence (a decan crossing adds a reading reply, see below) — no ✨
 *  (that's whimsy's marker) — closed with a 🔮 so they're recognizable at a glance. The template's trailing full
 *  stop is dropped (the 🔮 takes its place), matching whimsy posts. */
const CRYSTAL_BALL = "🔮";

function withCrystalBall(sentence: string): ReplyThread {
  return [`${sentence.replace(/(?<!\.)\.$/, "")} ${CRYSTAL_BALL}`];
}

export function formatStationEvent(event: StationEvent): ReplyThread {
  const key = event.direction === "retrograde" ? "stationRetrograde" : "stationDirect";
  return withCrystalBall(interpolateSlots(phenomenaTemplate(key), { planet: titleCase(event.planet), sign: titleCase(event.sign) }));
}

export function formatIngressEvent(event: IngressEvent): ReplyThread {
  return withCrystalBall(interpolateSlots(phenomenaTemplate("ingress"), { planet: titleCase(event.planet), sign: titleCase(event.toSign) }));
}

/**
 * A two-post thread: "Venus enters the Three of Cups 🔮", then that body's reading for the card (no 🔮, it is a
 * continuation of the first post). The Sun and Moon take their article ("The Moon").
 */
export function formatDecanCrossingEvent(event: DecanCrossingEvent): ReplyThread {
  const key = event.direction === "forward" ? "decanForward" : "decanBackward";
  const entered = DECAN_MATRIX[event.toDecan]!;
  const [headline] = withCrystalBall(
    interpolateSlots(phenomenaTemplate(key), {
      planet: titleCase(PLANET_LABEL[event.planet]),
      to: entered.cardName,
    }),
  );
  return [headline!, decanTransitReading(event.planet, entered.cardKey)];
}

export function formatEclipseEvent(event: EclipseEvent): ReplyThread {
  const key = event.kind === "lunar" ? "lunarEclipse" : "solarEclipse";
  const date = event.date.toISOString().slice(0, 10);
  return withCrystalBall(interpolateSlots(phenomenaTemplate(key), { sign: titleCase(event.sign), date }));
}

export function formatMoonPhaseEvent(event: MoonPhaseExactEvent): ReplyThread {
  return withCrystalBall(interpolateSlots(phenomenaTemplate("moonPhase"), { phase: moonPhaseLabel(event.phase) }));
}
