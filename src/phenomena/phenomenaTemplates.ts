/**
 * Bare-fact templates for phenomena posts — deliberately plain/factual, no synthesis, no ✨
 * (contrast with the whimsy feature's whimsical voice). The closing 🔮 is added by
 * output/formatPhenomenon.ts, not stored here. Small hand-written library, same pattern
 * as reading/readingConnectors.ts, not the big JSON/fallback-chain system /divine uses.
 */
export type PhenomenaTemplateKey =
  | "stationRetrograde"
  | "stationDirect"
  | "ingress"
  | "decanForward"
  | "decanBackward"
  | "lunarEclipse"
  | "solarEclipse"
  | "moonPhase";

const PHENOMENA_TEMPLATES: Record<PhenomenaTemplateKey, string> = {
  stationRetrograde: "{{planet}} turns retrograde in {{sign}}.",
  stationDirect: "{{planet}} turns direct in {{sign}}.",
  ingress: "{{planet}} enters {{sign}}.",
  decanForward: "{{planet}} leaves the {{from}} and enters the {{to}}.",
  decanBackward: "{{planet}} slips back from the {{from}} into the {{to}}.",
  lunarEclipse: "Lunar eclipse in {{sign}} on {{date}}.",
  solarEclipse: "Solar eclipse in {{sign}} on {{date}}.",
  moonPhase: "{{phase}} today.",
};

export function phenomenaTemplate(key: PhenomenaTemplateKey): string {
  return PHENOMENA_TEMPLATES[key];
}
