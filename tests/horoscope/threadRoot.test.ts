import { constants } from "sweph";
import { describe, expect, it } from "vitest";
import { rulingPlanetOf } from "../../src/data/rulingPlanet.js";
import { PLANETS, ZODIAC_SIGNS, type MoonPhase } from "../../src/data/types.js";
import { houseOf } from "../../src/reading/houseSystem.js";
import { renderEventFrame } from "../../src/horoscope/copy/frames.js";
import { HOUSE_FALLBACK_LINES } from "../../src/horoscope/copy/houseFallbacks.js";
import {
  MOON_PHASE_NAME,
  pickRootVariant,
  renderRootVariant,
  renderThreadRoot,
  rootDateLabel,
  rootSkyFrom,
  ROOT_VARIANTS,
  THREAD_CLOSER,
  type RootSky,
} from "../../src/horoscope/copy/threadRoot.js";
import { CADENCES, type Cadence } from "../../src/horoscope/types.js";
import { scanWindow } from "../../src/horoscope/windowScanner.js";
import { FORBIDDEN_PATTERNS, graphemes, makeCandidate } from "./copyLint.js";

const TEST_FLAGS = constants.SEFLG_MOSEPH | constants.SEFLG_SPEED;
const DAY_MS = 86_400_000;

const ALL_PHASES = Object.keys(MOON_PHASE_NAME) as MoonPhase[];

/** The width of a root depends only on string lengths, so pricing the longest phase names bounds all nine. */
const LONGEST_PHASES = [...ALL_PHASES].sort((a, b) => MOON_PHASE_NAME[b].length - MOON_PHASE_NAME[a].length).slice(0, 2);

const sky = (moonPhase: MoonPhase = "waxing_gibbous", moonSign: RootSky["moonSign"] = "virgo", sunSign: RootSky["sunSign"] = "sagittarius"): RootSky => ({ moonPhase, moonSign, sunSign });

const span = (cadence: Cadence, start: Date): { start: Date; end: Date } => ({
  start,
  end: new Date(start.getTime() + (cadence === "daily" ? 1 : cadence === "weekly" ? 8 : 30) * DAY_MS),
});

describe("thread roots: the authored variants", () => {
  it("every cadence has four variants, none repeated anywhere", () => {
    const all = CADENCES.flatMap((c) => ROOT_VARIANTS[c]);
    for (const cadence of CADENCES) expect(ROOT_VARIANTS[cadence]).toHaveLength(4);
    expect(new Set(all.map((t) => t.toLowerCase())).size).toBe(all.length);
  });

  it("each variant carries the date and the Moon, and points readers down the thread", () => {
    for (const cadence of CADENCES) {
      for (const template of ROOT_VARIANTS[cadence]) {
        expect(template, template).toContain("{date}");
        expect(template, template).toContain("{moon}");
        expect(template, template).toMatch(/\b(below|thread|replies)\b/);
      }
    }
  });

  it("each variant closes with the planet cue (once), is one paragraph, and has no em-dash or doubled punctuation", () => {
    for (const cadence of CADENCES) {
      for (const template of ROOT_VARIANTS[cadence]) {
        expect(template.endsWith(` ${THREAD_CLOSER}`), template).toBe(true);
        expect(template.split(THREAD_CLOSER), template).toHaveLength(2);
        expect(template, template).not.toMatch(/—|\n|\s{2,}|,,|\.\.|\s[,.;]/);
      }
    }
  });

  it("variants within a cadence share no stock four-word phrase (slots aside), so the openers feel distinct", () => {
    for (const cadence of CADENCES) {
      const owner = new Map<string, number>();
      const clashes: string[] = [];
      ROOT_VARIANTS[cadence].forEach((template, i) => {
        const words = template.replace(/\{\w+\}/g, "|").toLowerCase().match(/[a-z']+|\|/g) ?? [];
        for (let w = 0; w + 4 <= words.length; w++) {
          const gram = words.slice(w, w + 4);
          if (gram.includes("|")) continue;
          const key = gram.join(" ");
          const first = owner.get(key);
          if (first !== undefined && first !== i) clashes.push(`"${key}" in variants ${first} and ${i}`);
          owner.set(key, i);
        }
      });
      expect(clashes, cadence).toEqual([]);
    }
  });

  it("no root trips a forbidden pattern", () => {
    for (const cadence of CADENCES) {
      for (let v = 0; v < 4; v++) {
        const text = renderRootVariant(cadence, v, span(cadence, new Date("2026-11-27T15:00:00Z")), sky());
        for (const pattern of FORBIDDEN_PATTERNS) expect(text, `${pattern}`).not.toMatch(pattern);
      }
    }
  });
});

describe("thread roots: rendering", () => {
  it("fills every slot: no braces, no 'undefined', Moon and Sun phrased with the right article and casing", () => {
    for (const cadence of CADENCES) {
      const text = renderThreadRoot(cadence, span(cadence, new Date("2026-11-27T15:00:00Z")), sky());
      expect(text).not.toMatch(/[{}]|undefined/);
      expect(text).toContain("a Waxing Gibbous Moon in Virgo");
    }
    for (const cadence of CADENCES) {
      for (let v = 0; v < 4; v++) {
        if (ROOT_VARIANTS[cadence][v]!.includes("{sun}")) {
          expect(renderRootVariant(cadence, v, span(cadence, new Date("2026-11-27T15:00:00Z")), sky())).toContain("the Sun in Sagittarius");
        }
      }
    }
  });

  it("dates are written on the Pacific calendar: a daily names the weekday, a span names both ends", () => {
    expect(rootDateLabel("daily", span("daily", new Date("2026-11-27T15:00:00Z")))).toBe("Fri, Nov 27");
    // 02:00 UTC on the 28th is still the 27th in Los Angeles.
    expect(rootDateLabel("daily", span("daily", new Date("2026-11-28T02:00:00Z")))).toBe("Fri, Nov 27");
    expect(rootDateLabel("weekly", { start: new Date("2026-11-27T15:00:00Z"), end: new Date("2026-12-04T20:00:00Z") })).toBe("Nov 27 to Dec 4");
    expect(rootDateLabel("weekly", { start: new Date("2026-12-08T20:00:00Z"), end: new Date("2026-12-16T13:00:00Z") })).toBe("Dec 8 to 16");
  });

  it("months and weekdays are three-letter abbreviations, every month of the year (Sep, not Sept)", () => {
    for (let m = 0; m < 12; m++) {
      const label = rootDateLabel("daily", span("daily", new Date(Date.UTC(2026, m, 15, 15))));
      expect(label, label).toMatch(/^[A-Z][a-z]{2}, [A-Z][a-z]{2} \d{1,2}$/);
    }
    expect(rootDateLabel("weekly", { start: new Date("2026-12-28T20:00:00Z"), end: new Date("2027-01-04T13:00:00Z") })).toBe("Dec 28 to Jan 4");
  });

  it("every root starts with a capital, whichever variant a date picks", () => {
    for (const cadence of CADENCES) {
      for (let v = 0; v < 4; v++) expect(renderRootVariant(cadence, v, span(cadence, new Date("2026-11-27T15:00:00Z")), sky("new_moon", "scorpio", "scorpio")), `${cadence} #${v}`).toMatch(/^[A-Z]/);
    }
  });

  it("is deterministic (a resumed thread rebuilds the same root) and a pure function of the window", () => {
    for (const cadence of CADENCES) {
      const window = span(cadence, new Date("2026-12-05T15:00:00Z"));
      expect(renderThreadRoot(cadence, window, sky())).toBe(renderThreadRoot(cadence, window, sky()));
      expect(pickRootVariant(cadence, window)).toBe(pickRootVariant(cadence, { ...window }));
    }
  });

  it("consecutive days never open with the same variant, and all four daily variants get used", () => {
    const used = new Set<number>();
    let previous = -1;
    for (let d = 0; d < 400; d++) {
      // 7:00am Pacific is 15:00Z in winter and 14:00Z in summer; both fall in the same UTC day.
      const variant = pickRootVariant("daily", span("daily", new Date(Date.UTC(2026, 0, 1 + d, d % 2 ? 14 : 15))));
      expect(variant).not.toBe(previous);
      previous = variant;
      used.add(variant);
    }
    expect(used.size).toBe(4);
  });

  it("weekly and monthly openers rotate through every variant across a couple of years of windows", () => {
    for (const cadence of ["weekly", "monthly"] as const) {
      const used = new Set<number>();
      for (let d = 0; d < 730; d += cadence === "weekly" ? 7 : 29) used.add(pickRootVariant(cadence, span(cadence, new Date(Date.UTC(2026, 0, 1 + d, 20)))));
      expect(used.size, cadence).toBe(4);
    }
  });

  it("fits in one post (≤ 300 graphemes) for every variant × every date of the year, with the longest phase and sign names", () => {
    let worst = 0;
    let worstText = "";
    for (const cadence of CADENCES) {
      for (let d = 0; d < 366; d++) {
        const window = span(cadence, new Date(Date.UTC(2026, 0, 1 + d, 15)));
        for (let v = 0; v < 4; v++) {
          for (const moonPhase of LONGEST_PHASES) {
            for (const [moonSign, sunSign] of [
              ["sagittarius", "capricorn"],
              ["capricorn", "sagittarius"],
            ] as const) {
              const text = renderRootVariant(cadence, v, window, { moonPhase, moonSign, sunSign });
              const n = graphemes(text);
              if (n > worst) {
                worst = n;
                worstText = text;
              }
            }
          }
        }
      }
    }
    expect(worst, worstText).toBeLessThanOrEqual(300);
  }, 30_000);
});

describe("thread roots: the sky summary", () => {
  const at = (deg: number) => ({ sign: "aries" as const, longitude: deg });

  it("a daily classifies the Moon by the ordinary 8-phase table", () => {
    expect(rootSkyFrom("daily", at(100), at(100 + 135)).moonPhase).toBe("waxing_gibbous");
    expect(rootSkyFrom("daily", at(100), at(100 + 359.5)).moonPhase).toBe("dark_moon");
  });

  it("weekly and monthly snap to the nearest principal phase, so a phase instant a minute early is still that phase", () => {
    const snap = (e: number) => rootSkyFrom("weekly", at(100), at(100 + e)).moonPhase;
    expect(snap(359.99)).toBe("new_moon");
    expect(snap(0.01)).toBe("new_moon");
    expect(snap(89.98)).toBe("first_quarter");
    expect(snap(180.02)).toBe("full_moon");
    expect(snap(269.99)).toBe("last_quarter");
    expect(rootSkyFrom("monthly", at(100), at(100 + 359.99)).moonPhase).toBe("new_moon");
  });

  it("every MoonPhase has a display name ending in Moon", () => {
    expect(ALL_PHASES).toHaveLength(9);
    for (const phase of ALL_PHASES) expect(MOON_PHASE_NAME[phase]).toMatch(/Moon$/);
  });

  it("real skies: a root rendered from the scan's own start positions reads cleanly for all three cadences", () => {
    const start = new Date("2026-11-27T15:00:00Z");
    for (const cadence of CADENCES) {
      const window = span(cadence, start);
      const { startPositions } = scanWindow(window, TEST_FLAGS);
      const text = renderThreadRoot(cadence, window, rootSkyFrom(cadence, startPositions.sun, startPositions.moon));
      expect(text).not.toMatch(/[{}]|undefined|\s{2,}/);
      expect(graphemes(text)).toBeLessThanOrEqual(300);
    }
  });
});

describe("ruler-house fallback: rendered sentences", () => {
  it("every ruling planet in every sign reads cleanly in both frames, in every house, with its line attached", () => {
    let checked = 0;
    for (const addressee of ZODIAC_SIGNS) {
      const ruler = rulingPlanetOf(addressee);
      for (const planetSign of ZODIAC_SIGNS) {
        const candidate = makeCandidate({ kind: "house_fallback", planet: ruler, planetSign, house: houseOf(addressee, planetSign), isRulerEvent: false });
        for (const cadence of CADENCES) {
          const headline = `${renderEventFrame(candidate, cadence, "full")} ${HOUSE_FALLBACK_LINES[ruler].headline}`;
          expect(headline).toMatch(cadence === "daily" ? /^Your ruling (planet|body) / : /^(This week|This lunar cycle), your ruling (planet|body) /);
          expect(headline).not.toMatch(/[{}]|\s{2,}|,,|\.\.|\s[,.]|undefined|\bruler\b/i);
          checked++;
        }
        const supporting = `${renderEventFrame(candidate, "daily", "short", "Meanwhile")} ${HOUSE_FALLBACK_LINES[ruler].supporting}`;
        expect(supporting).toMatch(/^Meanwhile, your ruling (planet|body) \w+( \w+)? is in \w+\. /);
      }
    }
    expect(checked).toBe(12 * 12 * 3);
    expect(PLANETS.map((p) => HOUSE_FALLBACK_LINES[p].headline)).toHaveLength(10);
  });
});
