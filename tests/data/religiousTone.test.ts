import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ACES, COURT_CARDS } from "../../src/data/courtCards.js";
import { DECAN_MATRIX } from "../../src/data/decans.js";
import { houseDomain } from "../../src/data/houseDomains.js";
import { MAJOR_ARCANA } from "../../src/data/majorArcana.js";
import { MOON_PHASE_INTERPRETATION } from "../../src/data/moonPhaseInterpretations.js";
import { PLANET_MEANING, PLANET_RETROGRADE_NOTE } from "../../src/data/planetInterpretations.js";
import { SIGN_KEYWORDS } from "../../src/data/signKeywords.js";
import { MAJOR_CARD_GLOSS, MINOR_CARD_GLOSS } from "../../src/horoscope/copy/cards.js";
import { DECAN_TRANSIT_READINGS } from "../../src/phenomena/decanReadings/index.js";

/**
 * The bot's voice is warm and oracular, not religious or dogmatic (spec §9.5). A flagged live example: the Hanged Man
 * reversed said "Needless martyrdom". This is the companion of the clinical / Victorian-moralizing rule: those registers
 * were already kept out, but nothing checked for *religious* wording, so it slipped through from the source material
 * (Waite and others write in a churchy register even about non-religious ideas).
 *
 * What it checks: every card MEANING (Majors, Minors, Aces, Courts), the /divine reading templates, the planet / moon /
 * house / sign text and the horoscope card glosses. Card NAMES are exempt: "The Hierophant", "Judgement", "The Devil"
 * and "The High Priestess" are the cards' names, not the bot's wording. The whimsy one-liners are deliberately out of
 * scope: they are jokes in a playful voice ("consider yourself blessed, mildly"), judged separately.
 */
export const RELIGIOUS_OR_DOGMATIC: RegExp[] = [
  // martyrdom, sin and salvation
  /\b(martyr\w*|sin|sins|sinful|sinner\w*|sacrific\w*|redempt\w*|redeem\w*|salvation|saviou?r|aton\w*|penance|penitent|repent\w*|absolv\w*|confess\w*|cleans\w*|purif\w*)\b/i,
  // the holy and the divine
  /\b(holy|sacred|sacrament\w*|divine|divinely|god|gods|goddess\w*|godly|heaven\w*|hell|hellish|damn\w*|angel\w*|demon\w*|bless\w*|miracle\w*|prophe\w+)\b/i,
  // worship, institutions and doctrine
  /\b(worship\w*|pray|prays|prayed|prayer\w*|devout|devot\w*|pious|piety|church|temple|priest\w*|saint\w*|doctrine\w*|dogma\w*|gospel|scripture\w*|sermon|preach\w*|commandment\w*|creed|cult|ritual\w*|crusad\w*|zealot\w*|heretic\w*|sacrilege)\b/i,
  // faith, virtue and moral verdicts
  /\b(faith\w*|virtue\w*|virtuous|righteous\w*|moral\w*|guilt\w*|punish\w*|wrath|mercy|merciful|spiritual\w*|karma\w*)\b/i,
  // the theological idiom
  /fall from grace|state of grace|\bgrace\b/i,
];

/** Every string we hold to the rule, with a label saying where it lives. */
function authoredText(): { id: string; text: string }[] {
  const out: { id: string; text: string }[] = [];
  const add = (id: string, text: string) => out.push({ id, text });

  for (const c of MAJOR_ARCANA) {
    add(`major/${c.name}/upright`, c.uprightMeaning);
    add(`major/${c.name}/reversed`, c.reversedMeaning);
  }
  for (const c of [...ACES, ...COURT_CARDS]) {
    add(`${c.key}/upright`, c.uprightMeaning);
    add(`${c.key}/reversed`, c.reversedMeaning);
  }
  for (const d of DECAN_MATRIX) {
    add(`decan/${d.cardKey}/upright`, d.uprightMeaning);
    add(`decan/${d.cardKey}/reversed`, d.reversedMeaning);
  }
  for (const [sign, text] of Object.entries(SIGN_KEYWORDS)) add(`signKeyword/${sign}`, text);
  for (const [planet, text] of Object.entries(PLANET_MEANING)) add(`planetMeaning/${planet}`, text);
  for (const [planet, text] of Object.entries(PLANET_RETROGRADE_NOTE)) add(`planetRetrogradeNote/${planet}`, text);
  for (const [phase, text] of Object.entries(MOON_PHASE_INTERPRETATION)) add(`moonPhase/${phase}`, text);
  for (let house = 1; house <= 12; house++) {
    const h = houseDomain(house);
    add(`house/${house}/name`, h.name);
    add(`house/${house}/blurb`, h.blurb);
  }
  for (const [n, text] of Object.entries(MAJOR_CARD_GLOSS)) add(`horoscopeGloss/major/${n}`, text);
  for (const [key, text] of Object.entries(MINOR_CARD_GLOSS)) add(`horoscopeGloss/minor/${key}`, text);
  for (const [planet, readings] of Object.entries(DECAN_TRANSIT_READINGS)) {
    for (const [key, text] of Object.entries(readings)) add(`decanTransit/${planet}/${key}`, text);
  }

  // the 432 /divine blocks: every string field (synthesis, closing question, ...), not the card or relationship keys
  const templates = JSON.parse(readFileSync(new URL("../../templates/readings.json", import.meta.url), "utf8")) as Array<Record<string, unknown>>;
  templates.forEach((t, i) => {
    for (const [field, value] of Object.entries(t)) {
      if (typeof value === "string" && !["card", "orientation", "relationshipType"].includes(field)) add(`template#${i}/${t.card}/${t.orientation}/${field}`, value);
    }
  });
  return out;
}

describe("voice: no religious or dogmatic wording in what the bot says (spec §9.5)", () => {
  it("covers a real amount of text (so a broken loader can't make this vacuously green)", () => {
    const all = authoredText();
    expect(all.length).toBeGreaterThan(900); // 22+16+4 cards ×2, 36 decans ×2, 432 templates × fields, glosses, planets...
    expect(all.filter((l) => l.id.startsWith("template#")).length).toBeGreaterThanOrEqual(432);
  });

  it("no meaning, reading template, gloss or description trips the religious / dogmatic lexicon", () => {
    const hits: string[] = [];
    for (const { id, text } of authoredText()) {
      for (const pattern of RELIGIOUS_OR_DOGMATIC) {
        const match = text.match(pattern);
        if (match) hits.push(`${id}: "${match[0]}" in "${text}"`);
      }
    }
    expect(hits).toEqual([]);
  });

  it("the lexicon itself still catches the example that started this (so it can't quietly go blind)", () => {
    const sample = ["Needless martyrdom, stalling instead of yielding", "Rigid dogma, hollow ritual", "cleansed of old guilt", "Fall from grace, hollow confidence", "faith running dry", "quiet virtue", "judgment without mercy"];
    for (const text of sample) expect(RELIGIOUS_OR_DOGMATIC.some((p) => p.test(text)), text).toBe(true);
    // and leaves ordinary secular wording alone ("graceful" is a movement word, not the theological "grace")
    for (const text of ["A graceful approach, an offer extended", "Surrender as strength", "Needless suffering, stalling instead of yielding", "trust over certainty"]) {
      expect(RELIGIOUS_OR_DOGMATIC.some((p) => p.test(text)), text).toBe(false);
    }
  });
});
