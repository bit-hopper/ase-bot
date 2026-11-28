import type { MajorArcanaEntry } from "../../data/majorArcana.js";
import type { DecanEntry, Planet, TarotSuit } from "../../data/types.js";
import { titleCase } from "../../output/textUtils.js";
import { usesSignCard } from "../selectHoroscopes.js";
import type { HoroscopeSelection } from "../types.js";
import { PLANET_LABEL } from "./frames.js";

/**
 * The card layer of a horoscope reply (decided 2026-11-27): every sign's reply is a thread of 2 posts.
 * Post 1 is header + headline + supporting; **post 2 is this**: both tarot cards with an emoji, a short warm
 * meaning, whose card the Major is, and where the planet actually is (exact degree + decan) for the Minor,
 * closing with 🪐:
 *
 *   🪄 The Magician · Mercury's card
 *   Focused will and clear intent turn ideas into action.
 *   ——————————————
 *   🔥 Eight of Wands · Mercury at 3°12' Sagittarius, 1st decan
 *   Swift movement and quick alignment. 🪐
 *
 * The meanings are horoscope-voice glosses (agency, never fatalism; spec §9.5), authored fresh rather
 * than clipped from the /draw meanings, some of which are too heavy for a broadcast ("nowhere left to fall").
 * They are upright-only: a horoscope never reverses a card.
 */

/**
 * One pictographic emoji per Major Arcana, keyed by arcana number. A deliberate, user-requested exception to
 * §9.5's "prefer glyphs over pictographic emoji", scoped to the card lines only.
 */
export const MAJOR_CARD_EMOJI: Record<number, string> = {
  0: "🃏", // The Fool
  1: "🪄", // The Magician
  2: "🔮", // The High Priestess
  3: "🌹", // The Empress
  4: "🏛️", // The Emperor
  5: "📜", // The Hierophant
  6: "💞", // The Lovers
  7: "🛡️", // The Chariot
  8: "🦁", // Strength
  9: "🏮", // The Hermit
  10: "🎡", // Wheel of Fortune
  11: "⚖️", // Justice
  12: "🙃", // The Hanged Man
  13: "💀", // Death
  14: "🏺", // Temperance
  15: "😈", // The Devil
  16: "🗼", // The Tower
  17: "⭐", // The Star
  18: "🌙", // The Moon
  19: "☀️", // The Sun
  20: "📯", // Judgement
  21: "🌍", // The World
};

/** Spec §15.3's suit emoji (Swords is ⚔️, changed from 🪶 on 2026-11-27 at the user's request). */
export const SUIT_EMOJI: Record<TarotSuit, string> = {
  wands: "🔥",
  cups: "💧",
  swords: "⚔️",
  pentacles: "🪙",
};

/** Keyed by arcana number (0-21): all 22 appear, 10 via a planet and 12 via a sign (spec §15.1-15.2). */
export const MAJOR_CARD_GLOSS: Record<number, string> = {
  0: "A leap into the unknown, taken with an open heart.",
  1: "Focused will and clear intent turn ideas into action.",
  2: "Stillness and intuition; answers come when you listen.",
  3: "Abundance, pleasure and nurturing growth.",
  4: "Steady structure and a protective, guiding hand.",
  5: "Shared tradition and wisdom worth learning from.",
  6: "A choice made from your deepest values.",
  7: "Disciplined drive carries you toward the win.",
  8: "Quiet courage; gentleness is the stronger hand.",
  9: "Step back and look inward; your own light shows the way.",
  10: "A turning point; step back to see the wider pattern.",
  11: "Honest weighing; own the choices you make.",
  12: "Pause, and see it from another angle.",
  13: "An ending that clears space for what comes next.",
  14: "Patient balance, blending what seems opposite.",
  15: "Notice what you're gripping tightly; you can loosen it.",
  16: "A false structure falls and the air clears.",
  17: "Hope returns, gentle and steady.",
  18: "Things look strange in the dark; go gently until it clears.",
  19: "Warmth, clarity and a well-earned glow.",
  20: "A clear-eyed reckoning and a call to begin again.",
  21: "A cycle completes; you are whole and ready for the next.",
};

/** Keyed by `DecanEntry.cardKey` — all 36 decan cards. */
export const MINOR_CARD_GLOSS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Bold planning and a vision worth chasing.",
  three_of_wands: "Wide horizons; what you launched finds its way back.",
  four_of_wands: "Celebration and a steady, welcoming home.",
  // Taurus: Pentacles
  five_of_pentacles: "A tight stretch; accept the help that's offered.",
  six_of_pentacles: "Generosity in balance, giving and receiving evenly.",
  seven_of_pentacles: "Patient tending of what you've planted.",
  // Gemini: Swords
  eight_of_swords: "Feeling boxed in; the way out is closer than it looks.",
  nine_of_swords: "A busy mind that needs rest and kindness.",
  ten_of_swords: "A hard chapter ends and a fresh page waits.",
  // Cancer: Cups
  two_of_cups: "A meeting of hearts, with mutual care and respect.",
  three_of_cups: "Friends, celebration and shared joy.",
  four_of_cups: "Turning inward; look up and notice what's offered.",
  // Leo: Wands
  five_of_wands: "Friendly friction that sharpens everyone.",
  six_of_wands: "A hard-won win and well-earned recognition.",
  seven_of_wands: "Standing your ground from a place of strength.",
  // Virgo: Pentacles
  eight_of_pentacles: "Dedicated craft; skill builds with practice.",
  nine_of_pentacles: "Self-made comfort and graceful independence.",
  ten_of_pentacles: "Lasting foundations and a legacy built to hold.",
  // Libra: Swords
  two_of_swords: "A pause at the crossroads; weigh before you choose.",
  three_of_swords: "A heartache that asks to be felt, then released.",
  four_of_swords: "Rest and renewal; restoring your strength comes first.",
  // Scorpio: Cups
  five_of_cups: "Mourning what's spilled; see what still stands.",
  six_of_cups: "Sweet memories and gifts from the past.",
  seven_of_cups: "Many tempting dreams; choose the one that's real.",
  // Sagittarius: Wands
  eight_of_wands: "Swift movement and quick alignment.",
  nine_of_wands: "Resilience, and one last push before the finish.",
  ten_of_wands: "A heavy load; you can set some of it down.",
  // Capricorn: Pentacles
  two_of_pentacles: "Juggling it all with graceful adaptability.",
  three_of_pentacles: "Skilled teamwork and well-made plans.",
  four_of_pentacles: "Guarding your reserves; hold them with an open hand.",
  // Aquarius: Swords
  five_of_swords: "A win that costs more than it's worth.",
  six_of_swords: "Moving toward calmer waters.",
  seven_of_swords: "Quiet strategy and a clever workaround.",
  // Pisces: Cups
  eight_of_cups: "Walking away on purpose, toward something truer.",
  nine_of_cups: "A wish fulfilled and a full, content heart.",
  ten_of_cups: "Family harmony and a heart at home.",
};

export type CardPostInput = Pick<HoroscopeSelection, "sign" | "headline" | "majorCard" | "minorDecanCard">;

/** "Mars" → "Mars'", "Venus" → "Venus'", "Pisces" → "Pisces'", "the Moon" → "the Moon's", "Gemini" → "Gemini's". */
export function possessive(name: string): string {
  return name.endsWith("s") ? `${name}'` : `${name}'s`;
}

const withoutArticle = (name: string): string => name.replace(/^the\s+/i, "").toLowerCase();

/**
 * Whose card the Major is: the headline planet's ("Mercury's card", "the Moon's card"), or the sign's own
 * when the headline is a Moon-in-sign / ruler-house fallback ("Virgo's card"). `null` when the label would
 * only repeat the card's own name (the Sun's card is The Sun), so the line doesn't read "The Sun · the Sun's card".
 */
export function majorCardOwnerLabel(selection: Pick<HoroscopeSelection, "sign" | "headline" | "majorCard">): string | null {
  const owner = usesSignCard(selection.headline) ? titleCase(selection.sign) : PLANET_LABEL[selection.headline.planet];
  if (withoutArticle(owner) === withoutArticle(selection.majorCard.name)) return null;
  return `${possessive(owner)} card`;
}

export function majorCardLines(major: MajorArcanaEntry, ownerLabel: string | null): [string, string] {
  const emoji = MAJOR_CARD_EMOJI[major.arcanaNumber];
  const gloss = MAJOR_CARD_GLOSS[major.arcanaNumber];
  if (!emoji || !gloss) throw new Error(`No card copy for Major Arcana ${major.arcanaNumber} (${major.name})`);
  return [`${emoji} ${major.name}${ownerLabel ? ` · ${ownerLabel}` : ""}`, gloss];
}

/**
 * Sign-relative degree as degrees and arcminutes, truncated (never rounded up, so 29°59'59" can't become
 * "30°00'" and the shown degree always agrees with the decan the card was routed from): 14.5333 → "14°31'".
 * On a whole degree the minutes are left off ("0°" for an ingress, which always lands just past 0°).
 */
export function formatDegree(degreeInSign: number): string {
  const degrees = Math.floor(degreeInSign);
  const minutes = Math.min(59, Math.floor((degreeInSign - degrees) * 60));
  return minutes === 0 ? `${degrees}°` : `${degrees}°${String(minutes).padStart(2, "0")}'`;
}

const DECAN_ORDINAL: Record<number, string> = { 1: "1st", 2: "2nd", 3: "3rd" };

/** Where the planet actually is, so the reader sees *why* this card: "Mars at 14°31' Scorpio, 2nd decan". */
export interface DecanPlacement {
  planet: Planet;
  degreeInSign: number;
}

export function minorCardLines(decan: DecanEntry, placement: DecanPlacement): [string, string] {
  const gloss = MINOR_CARD_GLOSS[decan.cardKey];
  if (!gloss) throw new Error(`No card copy for ${decan.cardKey}`);
  const where = `${PLANET_LABEL[placement.planet]} at ${formatDegree(placement.degreeInSign)} ${titleCase(decan.sign)}, ${DECAN_ORDINAL[decan.decan]} decan`;
  return [`${SUIT_EMOJI[decan.suit]} ${decan.cardName} · ${where}`, gloss];
}

/**
 * The line between the two cards (user, 2026-11-27). Em-dashes, 14 of them: Bluesky's own font (Inter) sets an
 * em-dash one em wide, so 14 is 224px at the 16px post size. The user's first sketch was 22 (352px), which would
 * wrap on a phone; wrapping would turn the divider into two ragged lines. Not a column trick: a divider is one
 * unbroken run, so the proportional font can't misalign it.
 */
export const CARD_DIVIDER = "—".repeat(14);

/** The whole second post of a sign's reply: Major, divider, Minor, closing with 🪐. */
export function renderCardsPost(selection: CardPostInput): string {
  const [majorTitle, majorGloss] = majorCardLines(selection.majorCard, majorCardOwnerLabel(selection));
  const [minorTitle, minorGloss] = minorCardLines(selection.minorDecanCard, selection.headline);
  return [majorTitle, majorGloss, CARD_DIVIDER, minorTitle, `${minorGloss} 🪐`].join("\n");
}
