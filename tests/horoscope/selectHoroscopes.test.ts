import { constants } from "sweph";
import { describe, expect, it } from "vitest";
import type { PlanetPosition } from "../../src/astro/ephemeris.js";
import { findNextExactMoonPhase, findPreviousExactMoonPhase } from "../../src/astro/moonPhaseExact.js";
import { dateToJulianDayUT } from "../../src/astro/ephemeris.js";
import { majorArcanaBySign, majorArcanaByPlanet } from "../../src/data/majorArcana.js";
import { PLANETS, ZODIAC_SIGNS, type Planet, type ZodiacSign } from "../../src/data/types.js";
import { buildCandidates } from "../../src/horoscope/candidates.js";
import { InMemoryRecentHeadlines, NO_RECENT_HEADLINES } from "../../src/horoscope/recentHeadlines.js";
import { aspectTone, BASE_SCORE, PLANET_WEIGHT, REPEAT_LOOKBACK } from "../../src/horoscope/ranking.js";
import { selectHoroscope, selectHoroscopes } from "../../src/horoscope/selectHoroscopes.js";
import { CADENCES, type Cadence } from "../../src/horoscope/types.js";
import { scanWindow, type ScannedEvent, type WindowScan } from "../../src/horoscope/windowScanner.js";
import { routeToDecan } from "../../src/tarot/decanRouter.js";

const TEST_FLAGS = constants.SEFLG_MOSEPH | constants.SEFLG_SPEED;

// ---- synthetic scans: full control over where every body sits and what happens ------------------

interface Placement {
  sign: ZodiacSign;
  degree?: number;
  retrograde?: boolean;
}

const START = new Date("2026-01-01T15:00:00Z");
const END = new Date("2026-01-08T15:00:00Z");

function position(planet: Planet, { sign, degree = 10, retrograde = false }: Placement): PlanetPosition {
  const longitude = ZODIAC_SIGNS.indexOf(sign) * 30 + degree;
  return { planet, longitude, sign, degreeInSign: degree, speedLongitude: retrograde ? -0.5 : 0.5, isRetrograde: retrograde };
}

/** Every body starts in `base` unless overridden. */
function syntheticScan(placements: Partial<Record<Planet, Placement>>, events: ScannedEvent[] = [], base: ZodiacSign = "aries"): WindowScan {
  const startPositions = Object.fromEntries(PLANETS.map((p) => [p, position(p, placements[p] ?? { sign: base })])) as Record<Planet, PlanetPosition>;
  return { window: { start: START, end: END }, startPositions, events, flags: TEST_FLAGS };
}

const at = (iso: string) => ({ at: new Date(iso), jdUt: dateToJulianDayUT(new Date(iso)) });

function ingress(planet: Planet, fromSign: ZodiacSign, toSign: ZodiacSign, iso = "2026-01-03T12:00:00Z", extra: { isRetrograde?: boolean; degreeInSign?: number } = {}): ScannedEvent {
  return { type: "ingress", planet, fromSign, toSign, degreeInSign: extra.degreeInSign ?? 0.01, isRetrograde: extra.isRetrograde ?? false, ...at(iso) };
}

function station(planet: Planet, sign: ZodiacSign, direction: "retrograde" | "direct", degreeInSign = 12.5): ScannedEvent {
  return { type: "station", planet, sign, direction, degreeInSign, ...at("2026-01-04T12:00:00Z") };
}

// ---- real scans: sample windows across the year ------------------------------------------------

const SAMPLE_DAYS = ["2026-01-15", "2026-03-20", "2026-06-29", "2026-08-12", "2026-10-24", "2026-11-27"];

function realWindows(day: string): Record<Cadence, WindowScan> {
  const start = new Date(`${day}T15:00:00Z`);
  const jd = dateToJulianDayUT(start);
  const phases = (["new_moon", "first_quarter", "full_moon", "last_quarter"] as const).map((p) => [findPreviousExactMoonPhase(jd, p, TEST_FLAGS), findNextExactMoonPhase(jd, p, TEST_FLAGS)] as const);
  const lastPhase = phases.map(([prev]) => prev).sort((a, b) => b.jdUt - a.jdUt)[0]!;
  const nextPhase = phases.map(([, next]) => next).sort((a, b) => a.jdUt - b.jdUt)[0]!;
  const lastNew = findPreviousExactMoonPhase(jd, "new_moon", TEST_FLAGS);
  const nextNew = findNextExactMoonPhase(jd, "new_moon", TEST_FLAGS);

  return {
    daily: scanWindow({ start, end: new Date(start.getTime() + 86_400_000) }, TEST_FLAGS),
    weekly: scanWindow({ start: lastPhase.date, end: nextPhase.date }, TEST_FLAGS),
    monthly: scanWindow({ start: lastNew.date, end: nextNew.date }, TEST_FLAGS),
  };
}

describe("selectHoroscopes — every sign, every cadence, real skies", () => {
  for (const day of SAMPLE_DAYS) {
    const windows = realWindows(day);

    for (const cadence of CADENCES) {
      it(`${day} ${cadence}: all 12 signs get a headline, a different-planet supporting line, and both cards`, () => {
        const selections = selectHoroscopes(windows[cadence], cadence, NO_RECENT_HEADLINES);

        expect(selections.map((s) => s.sign)).toEqual([...ZODIAC_SIGNS]);
        for (const s of selections) {
          expect(s.headline).toBeDefined();
          expect(s.supporting, `${s.sign} has no supporting line`).not.toBeNull();
          expect(s.supporting!.planet).not.toBe(s.headline.planet);
          expect(s.majorCard.arcanaNumber).toBeGreaterThanOrEqual(0);
          expect(s.minorDecanCard.sign).toBe(s.headline.planetSign);
        }
      });
    }
  }

  it("is deterministic: the same scan twice, and the scan's events in reverse order, give identical selections", () => {
    const scan = realWindows("2026-11-27").monthly;
    const first = selectHoroscopes(scan, "monthly", NO_RECENT_HEADLINES);
    const again = selectHoroscopes(scan, "monthly", NO_RECENT_HEADLINES);
    const reversed = selectHoroscopes({ ...scan, events: [...scan.events].reverse() }, "monthly", NO_RECENT_HEADLINES);

    expect(again).toEqual(first);
    expect(reversed).toEqual(first);
  });
});

describe("scoring", () => {
  it("planet weights match the approved table", () => {
    expect(PLANET_WEIGHT.daily).toEqual({ moon: 1.0, mercury: 0.9, venus: 0.9, mars: 0.9, sun: 0.6, jupiter: 0.5, saturn: 0.5, uranus: 0.4, neptune: 0.4, pluto: 0.4 });
    expect(PLANET_WEIGHT.weekly).toEqual({ moon: 0.3, mercury: 0.9, venus: 0.9, mars: 0.9, sun: 0.8, jupiter: 0.7, saturn: 0.7, uranus: 0.6, neptune: 0.6, pluto: 0.6 });
    expect(PLANET_WEIGHT.monthly).toEqual({ moon: 0, mercury: 0.7, venus: 0.7, mars: 0.7, sun: 1.0, jupiter: 1.0, saturn: 1.0, uranus: 1.0, neptune: 1.0, pluto: 1.0 });
  });

  it("scales the same Mercury ingress by cadence: 90 daily, 90 weekly, 70 monthly", () => {
    const scan = syntheticScan({ mercury: { sign: "taurus" } }, [ingress("mercury", "aries", "taurus")]);
    const scoreFor = (cadence: Cadence) => buildCandidates(scan, "taurus", cadence, NO_RECENT_HEADLINES).find((c) => c.kind === "ingress")!.score;

    expect(scoreFor("daily")).toBe(90);
    expect(scoreFor("weekly")).toBe(90);
    expect(scoreFor("monthly")).toBe(70);
  });

  it("multiplies a retrograde station by 1.25", () => {
    const scan = syntheticScan({ mars: { sign: "leo", retrograde: true } }, [station("mars", "leo", "retrograde")]);
    const candidate = buildCandidates(scan, "leo", "daily", NO_RECENT_HEADLINES).find((c) => c.kind === "station")!;

    expect(candidate.retrogradeMultiplier).toBe(1.25);
    expect(candidate.score).toBeCloseTo(100 * 0.9 * 1.25);
  });

  it("does not boost a direct station", () => {
    const scan = syntheticScan({ mars: { sign: "leo" } }, [station("mars", "leo", "direct")]);
    const candidate = buildCandidates(scan, "leo", "daily", NO_RECENT_HEADLINES).find((c) => c.kind === "station")!;
    expect(candidate.retrogradeMultiplier).toBe(1);
    expect(candidate.score).toBeCloseTo(90);
  });

  it("drops zero-weight candidates: the Moon does nothing in a monthly window", () => {
    const scan = syntheticScan({ moon: { sign: "cancer" } }, [ingress("moon", "gemini", "cancer")]);
    expect(buildCandidates(scan, "cancer", "monthly", NO_RECENT_HEADLINES).filter((c) => c.planet === "moon")).toEqual([]);
  });

  it("scores Cancer's ruler event (any Moon ingress) at 110 daily, 33 weekly", () => {
    const scan = syntheticScan({ moon: { sign: "leo" } }, [ingress("moon", "cancer", "leo")]);
    const rulerEvent = (cadence: Cadence) => buildCandidates(scan, "cancer", cadence, NO_RECENT_HEADLINES).find((c) => c.kind === "ingress")!;

    expect(rulerEvent("daily").isRulerEvent).toBe(true);
    expect(rulerEvent("daily").score).toBe(110);
    expect(rulerEvent("weekly").score).toBeCloseTo(33);
  });

  it("a ruler event outranks a same-planet ingress into the sign itself (110 beats 100, one candidate not two)", () => {
    // Mars is Aries' ruling planet and is ingressing *into* Aries: one 110 candidate, no extra 100.
    const scan = syntheticScan({ mars: { sign: "aries" } }, [ingress("mars", "pisces", "aries")]);
    const marsIngresses = buildCandidates(scan, "aries", "daily", NO_RECENT_HEADLINES).filter((c) => c.kind === "ingress");

    expect(marsIngresses).toHaveLength(1);
    expect(marsIngresses[0]!.base).toBe(BASE_SCORE.rulerEvent);
  });

  it("a ruling planet's event beats a non-ruler ingress into the sign at equal weight", () => {
    // Taurus: Venus (ruler) stations direct in Pisces; Mars (non-ruler, same 0.9 weight) ingresses into Taurus.
    const scan = syntheticScan({ venus: { sign: "pisces" }, mars: { sign: "taurus" } }, [station("venus", "pisces", "direct"), ingress("mars", "aries", "taurus")]);
    const selection = selectHoroscope(scan, "taurus", "daily", NO_RECENT_HEADLINES);

    expect(selection.headline.planet).toBe("venus");
    expect(selection.headline.isRulerEvent).toBe(true);
    expect(selection.supporting?.planet).toBe("mars");
  });

  it("scores quarter phases at 70 and new/full phases at 90 regardless of cadence", () => {
    const phase = (name: "new_moon" | "first_quarter"): ScannedEvent => ({ type: "phase", phase: name, sign: "leo", degreeInSign: 5, ...at("2026-01-02T00:00:00Z") });
    for (const cadence of CADENCES) {
      const newMoon = buildCandidates(syntheticScan({}, [phase("new_moon")]), "leo", cadence, NO_RECENT_HEADLINES).find((c) => c.kind === "phase")!;
      const quarter = buildCandidates(syntheticScan({}, [phase("first_quarter")]), "leo", cadence, NO_RECENT_HEADLINES).find((c) => c.kind === "phase")!;
      expect(newMoon.score).toBe(90);
      expect(quarter.score).toBe(70);
    }
  });

  it("reports a New Moon that is also a solar eclipse once, as the eclipse", () => {
    const events: ScannedEvent[] = [
      { type: "phase", phase: "new_moon", sign: "leo", degreeInSign: 20, ...at("2026-08-12T17:46:00Z") },
      { type: "eclipse", eclipse: "solar", sign: "leo", degreeInSign: 20, ...at("2026-08-12T17:46:00Z") },
    ];
    const kinds = buildCandidates(syntheticScan({}, events), "leo", "weekly", NO_RECENT_HEADLINES).map((c) => c.kind);

    expect(kinds).toContain("eclipse");
    expect(kinds).not.toContain("phase");
  });

  it("does not treat the Moon as an aspecting body, and scores Moon-in-sign only on the daily cadence at 40", () => {
    const scan = syntheticScan({ moon: { sign: "leo" } }, [], "aries");
    const moonCandidates = (cadence: Cadence, sign: ZodiacSign) => buildCandidates(scan, sign, cadence, NO_RECENT_HEADLINES).filter((c) => c.planet === "moon");

    expect(moonCandidates("daily", "leo").map((c) => [c.kind, c.score])).toEqual([["moon_in_sign", 40]]);
    expect(moonCandidates("daily", "sagittarius")).toEqual([]); // a trine, but the Moon forms no aspect candidates
    expect(moonCandidates("weekly", "leo")).toEqual([]);
    expect(moonCandidates("monthly", "leo")).toEqual([]);
  });

  it("classifies sextile/trine as harmonious and square/opposition as challenging", () => {
    expect(aspectTone("sextile")).toBe("harmonious");
    expect(aspectTone("trine")).toBe("harmonious");
    expect(aspectTone("square")).toBe("challenging");
    expect(aspectTone("opposition")).toBe("challenging");
  });

  it("whole-sign aspect candidates only exist 2, 3, 4 or 6 signs away", () => {
    // Sun alone in Aries (everyone else parked in Taurus so only the Sun matters for this check).
    const scan = syntheticScan({ sun: { sign: "aries" } }, [], "taurus");
    const aspectedBySun = ZODIAC_SIGNS.filter((sign) => buildCandidates(scan, sign, "monthly", NO_RECENT_HEADLINES).some((c) => c.planet === "sun" && c.kind === "aspect"));

    expect(aspectedBySun).toEqual(["gemini", "cancer", "leo", "libra", "sagittarius", "capricorn", "aquarius"]);
  });
});

describe("tie-breaks", () => {
  it("breaks an equal score by the slower planet", () => {
    // Saturn-free: Jupiter vs Mars occupancy of the same sign in a weekly window → 80×0.7 = 56 vs 80×0.9 = 72 would differ,
    // so use two equal-weight bodies: Mercury and Venus (0.9/0.9) both in Gemini. Venus is the slower of the two.
    const scan = syntheticScan({ mercury: { sign: "gemini" }, venus: { sign: "gemini" } }, [], "aquarius");
    const selection = selectHoroscope(scan, "gemini", "daily", NO_RECENT_HEADLINES);

    expect(selection.headline.planet).toBe("venus");
    expect(selection.supporting?.planet).toBe("mercury");
  });

  it("is independent of event insertion order", () => {
    const events = [ingress("mercury", "aries", "taurus", "2026-01-02T00:00:00Z"), ingress("venus", "aries", "taurus", "2026-01-03T00:00:00Z"), station("mars", "taurus", "direct")];
    const placements = { mercury: { sign: "taurus" }, venus: { sign: "taurus" }, mars: { sign: "taurus" } } as const;
    const forward = selectHoroscope(syntheticScan(placements, events), "taurus", "daily", NO_RECENT_HEADLINES);
    const backward = selectHoroscope(syntheticScan(placements, [...events].reverse()), "taurus", "daily", NO_RECENT_HEADLINES);

    expect(backward).toEqual(forward);
  });
});

describe("slow planets are background", () => {
  it("Saturn occupancy (monthly 80) loses to a weaker fresh candidate, and wins only when nothing else exists", () => {
    // Taurus: Saturn sits in it; Mercury trines it. Mercury aspect monthly = 60×0.7 = 42 < Saturn occupancy 80, yet Mercury leads.
    const scan = syntheticScan({ saturn: { sign: "taurus" }, mercury: { sign: "virgo" } }, [], "gemini");
    const selection = selectHoroscope(scan, "taurus", "monthly", NO_RECENT_HEADLINES);

    expect(selection.headline.planet).not.toBe("saturn");
    expect(selection.headline.background).toBe(false);

    // Strip every non-background candidate away: park everyone else where they form nothing with Taurus.
    const quiet = syntheticScan({ saturn: { sign: "taurus" } }, [], "gemini"); // Gemini is 1 sign from Taurus: no aspect, no occupancy
    const alone = selectHoroscope(quiet, "taurus", "monthly", NO_RECENT_HEADLINES);
    expect(alone.headline.planet).toBe("saturn");
    expect(alone.headline.background).toBe(true);
  });

  it("slow-planet ingresses and stations are NOT background", () => {
    const scan = syntheticScan({ pluto: { sign: "aquarius" } }, [station("pluto", "aquarius", "direct")]);
    const candidate = buildCandidates(scan, "aquarius", "monthly", NO_RECENT_HEADLINES).find((c) => c.kind === "station")!;
    expect(candidate.background).toBe(false);
  });
});

describe("repeat penalty", () => {
  const scan = syntheticScan({ mars: { sign: "cancer" }, venus: { sign: "leo" } }, [ingress("mars", "cancer", "leo")], "aquarius");

  it("halves a headline that matches one of the sign's last 3 for that cadence", () => {
    const recent = new InMemoryRecentHeadlines();
    recent.record("leo", "daily", { planet: "mars", kind: "ingress" });

    const candidate = buildCandidates(scan, "leo", "daily", recent).find((c) => c.planet === "mars" && c.kind === "ingress")!;
    expect(candidate.repeatMultiplier).toBe(0.5);
    expect(candidate.score).toBeCloseTo(45);
  });

  it("lets the next candidate take over once the penalised one drops below it", () => {
    const recent = new InMemoryRecentHeadlines();
    recent.record("leo", "daily", { planet: "mars", kind: "ingress" });

    // Mars ingress 100×0.9×0.5 = 45; Venus occupancy 80×0.9 = 72 now leads.
    expect(selectHoroscope(scan, "leo", "daily", NO_RECENT_HEADLINES).headline.planet).toBe("mars");
    expect(selectHoroscope(scan, "leo", "daily", recent).headline.planet).toBe("venus");
  });

  it("only looks back REPEAT_LOOKBACK headlines, newest first", () => {
    const recent = new InMemoryRecentHeadlines();
    recent.record("leo", "daily", { planet: "mars", kind: "ingress" }); // oldest
    for (let i = 0; i < REPEAT_LOOKBACK; i++) recent.record("leo", "daily", { planet: "sun", kind: "occupancy" });

    const candidate = buildCandidates(scan, "leo", "daily", recent).find((c) => c.planet === "mars" && c.kind === "ingress")!;
    expect(candidate.repeatMultiplier).toBe(1);
  });

  it("does not leak across cadences or signs", () => {
    const recent = new InMemoryRecentHeadlines();
    recent.record("leo", "weekly", { planet: "mars", kind: "ingress" });
    recent.record("virgo", "daily", { planet: "mars", kind: "ingress" });

    const candidate = buildCandidates(scan, "leo", "daily", recent).find((c) => c.planet === "mars" && c.kind === "ingress")!;
    expect(candidate.repeatMultiplier).toBe(1);
  });

  it("matches on planet + kind, not on the exact event", () => {
    const recent = new InMemoryRecentHeadlines();
    recent.record("leo", "daily", { planet: "mars", kind: "station" });

    const candidate = buildCandidates(scan, "leo", "daily", recent).find((c) => c.planet === "mars" && c.kind === "ingress")!;
    expect(candidate.repeatMultiplier).toBe(1);
  });
});

describe("never empty — ruler-house fallback", () => {
  // Every body in Aries: only Aries has anything (occupancy). Taurus/Pisces/Virgo/Scorpio are 1 or 5 signs off — no aspect.
  const scan = syntheticScan({ venus: { sign: "aries", degree: 14.2 } }, [], "aries");

  it("falls back to the ruling planet's house, with the sign's own Major Arcana", () => {
    const selection = selectHoroscope(scan, "taurus", "monthly", NO_RECENT_HEADLINES);

    expect(selection.headline.kind).toBe("house_fallback");
    expect(selection.headline.planet).toBe("venus"); // Taurus's ruling planet
    expect(selection.headline.house).toBe(12); // Venus in Aries is Taurus's 12th house
    expect(selection.supporting).toBeNull();
    expect(selection.majorCard).toBe(majorArcanaBySign("taurus"));
    expect(selection.minorDecanCard).toBe(routeToDecan({ sign: "aries", degreeInSign: 14.2 }));
  });

  it("gives all 12 signs a headline even in a degenerate sky", () => {
    for (const s of selectHoroscopes(scan, "monthly", NO_RECENT_HEADLINES)) {
      expect(s.headline).toBeDefined();
    }
  });
});

describe("tarot", () => {
  it("uses the headline planet's Major Arcana and the decan at the planet's degree at event time", () => {
    // Mercury stations retrograde at 21.4° Scorpio → Scorpio decan 3.
    const scan = syntheticScan({ mercury: { sign: "scorpio", degree: 21.4, retrograde: true } }, [station("mercury", "scorpio", "retrograde", 21.4)]);
    const selection = selectHoroscope(scan, "scorpio", "daily", NO_RECENT_HEADLINES);

    expect(selection.headline.kind).toBe("station");
    expect(selection.majorCard).toBe(majorArcanaByPlanet("mercury"));
    expect(selection.minorDecanCard).toBe(routeToDecan({ sign: "scorpio", degreeInSign: 21.4 }));
    expect(selection.minorDecanCard.decan).toBe(3);
  });

  it("an ingress is drawn at the ingress degree, not the planet's position at window start", () => {
    const scan = syntheticScan({ mercury: { sign: "sagittarius", degree: 0.02 } }, [ingress("mercury", "scorpio", "sagittarius", "2026-01-03T12:00:00Z", { degreeInSign: 0.02 })], "aquarius");
    const selection = selectHoroscope(scan, "sagittarius", "daily", NO_RECENT_HEADLINES);

    expect(selection.headline.kind).toBe("ingress");
    expect(selection.minorDecanCard.sign).toBe("sagittarius");
    expect(selection.minorDecanCard.decan).toBe(1);
  });

  it("Moon-in-sign headlines use the sign's own Major Arcana, not The Moon", () => {
    // Daily, Moon alone is the only fresh thing for Leo: everybody else is parked one sign away from Leo.
    const scan = syntheticScan({ moon: { sign: "leo", degree: 3 } }, [], "virgo");
    const selection = selectHoroscope(scan, "leo", "daily", NO_RECENT_HEADLINES);

    expect(selection.headline.kind).toBe("moon_in_sign");
    expect(selection.majorCard).toBe(majorArcanaBySign("leo"));
  });
});
