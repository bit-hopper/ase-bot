import { describe, expect, it } from "vitest";
import { formatHelpFull, formatHelpQuick, HOROSCOPE_HELP_NOTE } from "../../src/output/formatHelp.js";
import { fitsInOnePost } from "../../src/output/replyThread.js";

describe("formatHelpQuick (default /help)", () => {
  it("fits in a single post", () => {
    const thread = formatHelpQuick();
    expect(thread).toHaveLength(1);
    expect(fitsInOnePost(thread[0]!)).toBe(true);
  });

  it("points to /help list-all for the rest of the commands", () => {
    expect(formatHelpQuick()[0]).toContain("help list-all");
  });

  it("introduces the bot as Hottie and leads with a copy-pasteable draw example", () => {
    const post = formatHelpQuick()[0]!;
    expect(post).toContain("Hi, I'm Hottie — what's your star sign?");
    expect(post).toContain("Try '@hottie.tinylil.world draw' for a random card");
  });

  it("mentions the daily, weekly and monthly horoscope threads, and still fits one post", () => {
    const post = formatHelpQuick()[0]!;
    expect(post).toContain("horoscopes daily, weekly & monthly");
    expect(post.trimEnd().endsWith("🪐 I also post horoscopes daily, weekly & monthly")).toBe(true);
    expect([...post].length).toBeLessThanOrEqual(300);
  });

  it("includes the two most important commands", () => {
    const post = formatHelpQuick()[0]!;
    expect(post).toContain("set sun [sign] moon [sign] rising [sign]");
    expect(post).toContain("reading");
  });
});

describe("formatHelpFull (help list-all)", () => {
  it("mentions every command", () => {
    const full = formatHelpFull().join("\n");
    for (const cmd of ["set", "reading", "divine", "draw", "chart", "moon", "check", "sign", "help"]) {
      expect(full).toContain(cmd);
    }
  });

  it("opens with the same Hottie greeting and draw example as the quick help", () => {
    const first = formatHelpFull()[0]!;
    expect(first).toContain("Hi, I'm Hottie — what's your star sign?");
    expect(first).toContain("Try '@hottie.tinylil.world draw' for a random card");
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
