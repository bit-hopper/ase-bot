import { describe, expect, it } from "vitest";
import { composeWhimsyPost, formatWhimsyPost, pickWhimsyFragments } from "../../src/whimsy/composeWhimsyPost.js";
import { fitsInOnePost } from "../../src/output/replyThread.js";
import { SIGN_TAROT_BANK } from "../../src/whimsy/signTarotBank.js";
import { ZODIAC_SIGNS } from "../../src/data/types.js";

const titleSign = (sign: string): string => `${sign.charAt(0).toUpperCase()}${sign.slice(1)}`;

describe("composeWhimsyPost (spec §9.7, sign-tarot register)", () => {
  it("always fits in one Bluesky post and ends with the whimsy ✨ marker", () => {
    for (let i = 0; i < 500; i++) {
      const post = composeWhimsyPost();
      expect(fitsInOnePost(post)).toBe(true);
      expect(post.endsWith(" ✨")).toBe(true);
    }
  });

  it("is exactly one bank line for the picked sign, plus the marker", () => {
    for (let i = 0; i < 300; i++) {
      const fragments = pickWhimsyFragments();
      const { sweet, spicy } = SIGN_TAROT_BANK[fragments.sign];
      expect([...sweet, ...spicy]).toContain(fragments.directive);
      expect(fragments.punchline).toBeNull();
      expect(formatWhimsyPost(fragments)).toBe(`${fragments.directive.replace(/\.$/, "")} ✨`);
    }
  });

  it("drops the trailing full stop before the ✨, but keeps ? and !", () => {
    const mk = (directive: string) => ({ sign: "libra" as const, directive, punchline: null });
    expect(formatWhimsyPost(mk("Libra, you deserve the same love you give."))).toBe("Libra, you deserve the same love you give ✨");
    expect(formatWhimsyPost(mk("Capricorn, who's really in control here?"))).toBe("Capricorn, who's really in control here? ✨");
    expect(formatWhimsyPost(mk("Wait for it..."))).toBe("Wait for it... ✨");
  });

  it("never leaves a full stop right before the ✨", () => {
    for (let i = 0; i < 500; i++) expect(composeWhimsyPost()).not.toMatch(/\. ✨$/);
  });

  it("always names exactly one zodiac sign, the picked one, and opens with it", () => {
    for (let i = 0; i < 300; i++) {
      const fragments = pickWhimsyFragments();
      const post = formatWhimsyPost(fragments);
      const named = ZODIAC_SIGNS.filter((sign) => post.includes(titleSign(sign)));
      expect(named).toEqual([fragments.sign]);
      expect(post.startsWith(`${titleSign(fragments.sign)}, `)).toBe(true);
    }
  });

  it("covers all 12 signs over many trials", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 3000; i++) seen.add(pickWhimsyFragments().sign);
    expect(seen.size).toBe(ZODIAC_SIGNS.length);
  });

  it("mixes sweet and spicy lines roughly 50/50", () => {
    const n = 4000;
    let spicyCount = 0;
    for (let i = 0; i < n; i++) {
      const { sign, directive } = pickWhimsyFragments();
      if (SIGN_TAROT_BANK[sign].spicy.includes(directive)) spicyCount++;
    }
    expect(spicyCount / n).toBeGreaterThan(0.45);
    expect(spicyCount / n).toBeLessThan(0.55);
  });
});
