/** §4.1 — the v1 commands. v2 commands (/compat, /transit, /weekly, ...) are
 *  intentionally absent. `divine` is the renamed original /reading engine —
 *  `reading` now means the new Sun/Moon/Rising Big Three command.
 *  `/daily` was dropped: it shared /reading's exact pipeline and, in practice, its output too
 *  (the only difference — a 00:00 UTC ephemeris pin vs. live "now" — almost never showed up,
 *  since the Moon rarely crosses a sign boundary within the same UTC day). */
export const V1_COMMANDS = ["help", "set", "sign", "draw", "reading", "divine", "moon", "chart", "check"] as const;
export type CommandName = (typeof V1_COMMANDS)[number];

/** Silent aliases: still parse (so nobody who learned the old word is stranded), resolve to the
 *  canonical command, and are deliberately left out of /help. `pull` was renamed `draw`, so
 *  everything downstream (router, rate limiter, job processing) only ever sees "draw". */
const COMMAND_ALIASES: Readonly<Record<string, CommandName>> = { pull: "draw" };

export interface ParsedCommand {
  /** null when no recognized command token is present (§4.3: reply with help summary). */
  command: CommandName | null;
  /** Everything after the command token, trimmed. */
  args: string;
}

/** Any run of leading @mentions (with optional trailing comma/colon), e.g. "@ase.tinylil.world, " or
 *  "@alice.bsky.social @ase.tinylil.world ". Bluesky puts the mention text in the post body, so it
 *  has to be skipped to reach the command word. */
const LEADING_MENTIONS = /^(?:\s*@[\w.-]+[,:]?)*\s*/;
const WRAPPING_QUOTES = /^["'“”‘’]+|["'“”‘’]+$/g;
const COMMAND_TOKEN = /^(\w+)\s*([\s\S]*)$/;
/** "list all" or "list-all", alone (trailing punctuation allowed). */
export const LIST_ALL = /^list[\s-]+all[\s.!?]*$/i;

/** §4.3 — case-insensitive; the command is the FIRST word of the post after any leading @mentions
 *  (no slash — "@ase draw", not "@ase /draw"). Anything later in the text is ignored as a command
 *  candidate, so ordinary chat that happens to contain "draw" or "moon" never fires one. A
 *  slash-prefixed "/draw" no longer parses and falls through to the /help reply. (Mention-facet
 *  detection happens upstream — §11.2; this only skips the mention *text* to reach the command.) */
export function parseCommand(text: string): ParsedCommand {
  // Forgive a command pasted with its quotes still on ('@ase draw'), as examples are often quoted.
  const unquoted = text.trim().replace(WRAPPING_QUOTES, "");
  const body = unquoted.replace(LEADING_MENTIONS, "");
  const match = body.match(COMMAND_TOKEN);
  if (!match) return { command: null, args: body.trim() };

  // The quick help tells people to send "list all" on its own, so it has to work without the "help" in front.
  // The hyphenated "list-all" (the old spelling, and what "help list-all" uses) works too. It must be the WHOLE
  // post, so ordinary chat that starts with those words ("list all my signs") never fires it. Checked on the raw
  // body: the token regex stops at the hyphen and would read "list-all" as "list".
  if (LIST_ALL.test(body)) return { command: "help", args: "list-all" };

  const [, token, rest] = match;
  const lower = token!.toLowerCase();
  const args = (rest ?? "").trim();

  const alias = COMMAND_ALIASES[lower];
  if (alias) return { command: alias, args };

  if (!(V1_COMMANDS as readonly string[]).includes(lower)) {
    return { command: null, args };
  }

  return { command: lower as CommandName, args };
}
