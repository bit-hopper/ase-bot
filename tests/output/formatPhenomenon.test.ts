import { describe, expect, it } from "vitest";
import { DECAN_MATRIX } from "../../src/data/decans.js";
import { PLANETS } from "../../src/data/types.js";
import type { DecanCrossingEvent } from "../../src/phenomena/decanCrossings.js";
import {
  formatDecanCrossingEvent,
  formatEclipseEvent,
  formatIngressEvent,
  formatMoonPhaseEvent,
  formatStationEvent,
} from "../../src/output/formatPhenomenon.js";

describe("formatPhenomenon", () => {
  it("closes every phenomena post with a crystal ball, never ✨ (that's whimsy's marker)", () => {
    const posts = [
      ...formatStationEvent({ type: "station", planet: "mars", direction: "direct", sign: "leo" }),
      ...formatIngressEvent({ type: "ingress", planet: "venus", fromSign: "leo", toSign: "virgo" }),
      ...formatMoonPhaseEvent({ type: "moonPhase", phase: "full_moon" }),
    ];
    for (const post of posts) {
      expect(post.endsWith(" 🔮")).toBe(true);
      expect(post).not.toContain("✨");
    }
  });

  it("formats a retrograde station", () => {
    expect(formatStationEvent({ type: "station", planet: "mercury", direction: "retrograde", sign: "virgo" })).toEqual([
      "Mercury turns retrograde in Virgo. 🔮",
    ]);
  });

  it("formats a direct station", () => {
    expect(formatStationEvent({ type: "station", planet: "saturn", direction: "direct", sign: "pisces" })).toEqual([
      "Saturn turns direct in Pisces. 🔮",
    ]);
  });

  it("formats an ingress using the destination sign", () => {
    expect(formatIngressEvent({ type: "ingress", planet: "sun", fromSign: "virgo", toSign: "libra" })).toEqual([
      "Sun enters Libra. 🔮",
    ]);
  });

  it("formats a lunar eclipse", () => {
    expect(
      formatEclipseEvent({ kind: "lunar", jdUt: 0, date: new Date("2027-02-20T00:00:00Z"), sign: "virgo" }),
    ).toEqual(["Lunar eclipse in Virgo on 2027-02-20. 🔮"]);
  });

  it("formats a solar eclipse", () => {
    expect(
      formatEclipseEvent({ kind: "solar", jdUt: 0, date: new Date("2027-02-06T00:00:00Z"), sign: "aquarius" }),
    ).toEqual(["Solar eclipse in Aquarius on 2027-02-06. 🔮"]);
  });

  it("formats each of the 4 principal moon phases", () => {
    expect(formatMoonPhaseEvent({ type: "moonPhase", phase: "new_moon" })).toEqual(["New Moon today. 🔮"]);
    expect(formatMoonPhaseEvent({ type: "moonPhase", phase: "first_quarter" })).toEqual(["First Quarter today. 🔮"]);
    expect(formatMoonPhaseEvent({ type: "moonPhase", phase: "full_moon" })).toEqual(["Full Moon today. 🔮"]);
    expect(formatMoonPhaseEvent({ type: "moonPhase", phase: "last_quarter" })).toEqual(["Last Quarter today. 🔮"]);
  });
  describe("decan crossings", () => {
    const crossing = (planet: DecanCrossingEvent["planet"], fromDecan: number, toDecan: number, direction: "forward" | "backward"): DecanCrossingEvent => ({
      type: "decanCrossing",
      planet,
      fromDecan,
      toDecan,
      direction,
      signChange: Math.floor(fromDecan / 3) !== Math.floor(toDecan / 3),
    });

    it("formats a forward crossing as leaves / enters", () => {
      // Cancer 1st decan (Two of Cups) to Cancer 2nd decan (Three of Cups)
      expect(formatDecanCrossingEvent(crossing("venus", 9, 10, "forward"))).toEqual(["Venus leaves the Two of Cups and enters the Three of Cups. 🔮"]);
    });

    it("formats a backward crossing as slipping back", () => {
      expect(formatDecanCrossingEvent(crossing("mercury", 10, 9, "backward"))).toEqual([
        "Mercury slips back from the Three of Cups into the Two of Cups. 🔮",
      ]);
    });

    it("gives the Sun and Moon their article, capitalised at the start of the sentence", () => {
      expect(formatDecanCrossingEvent(crossing("moon", 9, 10, "forward"))[0]).toMatch(/^The Moon leaves the /);
      expect(formatDecanCrossingEvent(crossing("sun", 0, 1, "forward"))[0]).toMatch(/^The Sun leaves the /);
    });

    it("reads Pisces' last decan into Aries' first as an ordinary forward crossing", () => {
      expect(formatDecanCrossingEvent(crossing("sun", 35, 0, "forward"))).toEqual(["The Sun leaves the Ten of Cups and enters the Two of Wands. 🔮"]);
    });

    it("every body x every decan x both directions: one short line, 🔮, no ✨, no em-dash, within 300 graphemes", () => {
      for (const planet of PLANETS) {
        for (let from = 0; from < 36; from++) {
          for (const direction of ["forward", "backward"] as const) {
            const to = direction === "forward" ? (from + 1) % 36 : (from + 35) % 36;
            const [post] = formatDecanCrossingEvent(crossing(planet, from, to, direction));
            expect(post).toContain(DECAN_MATRIX[from]!.cardName);
            expect(post).toContain(DECAN_MATRIX[to]!.cardName);
            expect(post!.endsWith(" 🔮")).toBe(true);
            expect(post).not.toContain("✨");
            expect(post).not.toContain("—");
            expect([...post!].length).toBeLessThanOrEqual(300);
          }
        }
      }
    });
  });
});
