import type { ReplyThread } from "./replyThread.js";

/** Default help — a quick getting-started summary that fits in a single post. */
export function formatHelpQuick(): ReplyThread {
  return [
    `🧚🏾‍♀️ Hi, I'm Hottie — what's your star sign?

Try '@hottie.tinylil.world draw' for a random card

For more:

set sun [sign] moon [sign] rising [sign]
reading  — for a Sun, Moon & Rising reading
help list-all     — to list all commands

🪐 I also post horoscopes daily, weekly & monthly`,
  ];
}

/** The horoscope threads are automatic posts, not a command, so help describes them rather than listing them
 *  among the commands. Written for the full help's closing post. */
export const HOROSCOPE_HELP_NOTE = `🪐 Horoscopes: I post a thread daily, weekly & monthly, with a reply for every sign. Find yours in the replies.`;

/** help list-all — the full command reference. Over the 300-char limit for 9 commands,
 *  so it's split into a 2-post thread, plus a short closing post about the horoscope threads. */
export function formatHelpFull(): ReplyThread {
  return [
    `🧚🏾‍♀️ Hi, I'm Hottie — what's your star sign?

Try '@hottie.tinylil.world draw' for a random card

All commands:

set sun [sign] moon [sign] rising [sign]
reading  — for a Sun, Moon & Rising reading
chart    — your element balance
draw     — one card from the full deck`,
    `moon     — current moon sign & phase
check [planet] — sky position & retrograde
check all — every planet at once
check retrograde — which planets are retrograde right now
sign     — your sun sign
divine   — a card drawn from today's sky
help     — this message`,
    HOROSCOPE_HELP_NOTE,
  ];
}
