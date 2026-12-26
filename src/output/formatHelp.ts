import type { ReplyThread } from "./replyThread.js";

/**
 * Default help — a quick getting-started summary that fits in a single post. Wording is the user's (2026-11-27); on
 * 2026-12-25 the greeting became "Hi, I'm Hottie, an astrology bot 🪐" plus a "What's your star sign?" line, and the
 * text got a spelling, grammar and format pass (capitalized, "e.g.,", closing period, no column padding). On
 * 2026-12-26 the question was shortened to "What's your sign?", and the full help (formatHelpFull) dropped the
 * question and the draw example, keeping just the greeting.
 */
export function formatHelpQuick(): ReplyThread {
  return [
    `🧚🏾‍♀️ Hi, I'm Hottie, an astrology bot 🪐

What's your sign?

Try '@hottie.tinylil.world draw' to draw a random card.

For more:

set sun [sign] e.g., set sun libra
reading — for a Sun sign reading
list all — to list all commands`,
  ];
}

/** The horoscope threads are automatic posts, not a command, so help describes them rather than listing them
 *  among the commands. Written for the full help's closing post. */
export const HOROSCOPE_HELP_NOTE = `🪐 Horoscopes: I post a thread daily, weekly & monthly, with a reply for every sign. Find yours in the replies.`;

/** help list-all — the full command reference. Over the 300-char limit for 9 commands,
 *  so it's split into a 2-post thread, plus a short closing post about the horoscope threads. */
export function formatHelpFull(): ReplyThread {
  return [
    `🧚🏾‍♀️ Hi, I'm Hottie, an astrology bot 🪐

All commands:

set sun [sign] moon [sign] rising [sign]
reading — for a Sun, Moon & Rising reading
chart — your element balance
draw — one card from the full deck`,
    `moon — current Moon sign & phase
check [planet] — sky position & retrograde
check all — every planet at once
check retrograde — which planets are retrograde right now
sign — your Sun sign
divine — a card drawn from today's sky
help — this message`,
    HOROSCOPE_HELP_NOTE,
  ];
}
