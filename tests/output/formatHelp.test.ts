import { describe, expect, it } from "vitest";
import { formatHelpFull, formatHelpQuick, HOROSCOPE_HELP_NOTE } from "../../src/output/formatHelp.js";
import { fitsInOnePost } from "../../src/output/replyThread.js";

describe("formatHelpQuick (default /help)", () => {
  it("fits in a single post", () => {
    const thread = formatHelpQuick();
    expect(thread).toHaveLength(1);
    expect(fitsInOnePost(thread[0]!)).toBe(true);
  });

  it("is exactly the wording the user chose (2026-11-27, greeting updated and proofread 2026-12-25)", () => {
    expect(formatHelpQuick()).toEqual([
      [
        "🧚🏾‍♀️ Hi, I'm Hottie, an astrology bot 🪐",
        "",
        "What's your sign?",
        "",
        "Try '@hottie.tinylil.world draw' to draw a random card.",
        "",
        "For more:",
        "",
        "set sun [sign] e.g., set sun libra",
        "reading — for a Sun sign reading",
        "list all — to list all commands",
      ].join("\n"),
    ]);
  });

  it("introduces the bot as Hottie and leads with a copy-pasteable draw example", () => {
    const post = formatHelpQuick()[0]!;
    expect(post).toContain("Hi, I'm Hottie, an astrology bot 🪐\n\nWhat's your sign?");
    expect(post).toContain("Try '@hottie.tinylil.world draw' to draw a random card.");
  });

  it("includes the two most important commands, with a copy-pasteable set example", () => {
    const post = formatHelpQuick()[0]!;
    expect(post).toContain("set sun [sign] e.g., set sun libra");
    expect(post).toContain("reading");
  });

  it("points to \"list all\", which really does open the full help when sent on its own", async () => {
    expect(formatHelpQuick()[0]).toContain("list all — to list all commands");
    const { parseCommand } = await import("../../src/commands/parser.js");
    expect(parseCommand("@hottie.tinylil.world list all")).toEqual({ command: "help", args: "list-all" });
  });
});

describe("formatHelpFull (help list-all)", () => {
  it("mentions every command", () => {
    const full = formatHelpFull().join("\n");
    for (const cmd of ["set", "reading", "divine", "draw", "chart", "moon", "check", "sign", "help"]) {
      expect(full).toContain(cmd);
    }
  });

  it("opens with the Hottie greeting, then goes straight to the command list (no sign question or draw example)", () => {
    const first = formatHelpFull()[0]!;
    expect(first).toContain("Hi, I'm Hottie, an astrology bot 🪐\n\nAll commands:");
    expect(first).not.toContain("What's your");
    expect(first).not.toContain("to draw a random card");
  });

  it("writes Sun and Moon capitalized, like the rest of the bot's replies", () => {
    const full = formatHelpFull().join("\n");
    expect(full).toContain("sign — your Sun sign");
    expect(full).toContain("moon — current Moon sign & phase");
    expect(full).not.toMatch(/\b(sun|moon) sign\b/);
  });

  it("does not pad commands into columns: Bluesky's font is proportional, so spaces never line up", () => {
    for (const post of [...formatHelpQuick(), ...formatHelpFull()]) expect(post).not.toMatch(/\S {2,}\S/);
  });

  it("does not advertise the silent pull alias", () => {
    const text = [...formatHelpFull(), ...formatHelpQuick()].join("\n");
    expect(text).not.toMatch(/\bpull\b/i);
  });

  it("mentions the check all and check retrograde subcommands", () => {
    const full = formatHelpFull().join("\n");
    expect(full).toContain("check all");
    expect(full).toContain("check retrograde");
  });

  it("closes with a post about the horoscope threads, and does not list them as a command", () => {
    const thread = formatHelpFull();
    expect(thread).toHaveLength(3);
    expect(thread[2]).toBe(HOROSCOPE_HELP_NOTE);
    expect(HOROSCOPE_HELP_NOTE).toContain("daily, weekly & monthly");
    expect(thread.slice(0, 2).join("\n")).not.toMatch(/horoscope/i);
  });

  it("splits into multiple posts, each within the 300-char limit", () => {
    const thread = formatHelpFull();
    expect(thread.length).toBeGreaterThan(1);
    for (const post of thread) expect(fitsInOnePost(post)).toBe(true);
  });
});
