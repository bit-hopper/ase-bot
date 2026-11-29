import { describe, expect, it } from "vitest";
import type { PlanetPosition } from "../../src/astro/ephemeris.js";
import { DECAN_MATRIX } from "../../src/data/decans.js";
import { PLANETS, ZODIAC_SIGNS, type Planet } from "../../src/data/types.js";
import {
  DECAN_HYSTERESIS_DEGREES,
  decanIndexOf,
  detectDecanCrossings,
  registeredDecan,
} from "../../src/phenomena/decanCrossings.js";
import { toPhenomenaState, type PhenomenaState } from "../../src/phenomena/detectStationsAndIngresses.js";

function positionsAt(longitude: number, overrides: Partial<Record<Planet, number>> = {}): Record<Planet, PlanetPosition> {
  const entries = PLANETS.map((planet) => {
    const lon = overrides[planet] ?? longitude;
    const sign = ZODIAC_SIGNS[Math.floor(lon / 30)]!;
    return [planet, { planet, longitude: lon, sign, degreeInSign: lon % 30, speedLongitude: 1, isRetrograde: false } as PlanetPosition] as const;
  });
  return Object.fromEntries(entries) as Record<Planet, PlanetPosition>;
}

function stateAt(decan: number): PhenomenaState {
  return Object.fromEntries(PLANETS.map((p) => [p, { sign: "aries", isRetrograde: false, decan }])) as PhenomenaState;
}

describe("decan indexing", () => {
  it("matches the order of DECAN_MATRIX: index = sign index * 3 + decan - 1", () => {
    DECAN_MATRIX.forEach((entry, index) => {
      expect(ZODIAC_SIGNS[Math.floor(index / 3)]).toBe(entry.sign);
      expect(entry.decan).toBe((index % 3) + 1);
    });
  });

  it("maps longitudes to 0-35, including either side of the 360 wrap", () => {
    expect(decanIndexOf(0)).toBe(0);
    expect(decanIndexOf(9.999)).toBe(0);
    expect(decanIndexOf(10)).toBe(1);
    expect(decanIndexOf(359.999)).toBe(35);
  });
});

describe("registeredDecan (crossing margin)", () => {
  it("takes the raw decan on a first sighting", () => {
    expect(registeredDecan(undefined, 25)).toBe(2);
  });

  it("stays put inside the decan and inside the margin on both sides", () => {
    expect(registeredDecan(1, 15)).toBe(1);
    expect(registeredDecan(1, 20 + DECAN_HYSTERESIS_DEGREES - 0.01)).toBe(1);
    expect(registeredDecan(1, 10 - DECAN_HYSTERESIS_DEGREES + 0.01)).toBe(1);
  });

  it("moves once the body is clear of the margin, forward or backward", () => {
    expect(registeredDecan(1, 20 + DECAN_HYSTERESIS_DEGREES + 0.01)).toBe(2);
    expect(registeredDecan(1, 10 - DECAN_HYSTERESIS_DEGREES - 0.01)).toBe(0);
  });

  it("applies the same margin across the 360 wrap", () => {
    expect(registeredDecan(35, 0.05)).toBe(35);
    expect(registeredDecan(35, 0.2)).toBe(0);
    expect(registeredDecan(0, 359.95)).toBe(0);
    expect(registeredDecan(0, 359.8)).toBe(35);
  });
});

describe("detectDecanCrossings", () => {
  it("returns [] on a cold start", () => {
    expect(detectDecanCrossings(null, positionsAt(15))).toEqual([]);
  });

  it("returns [] for a body with no recorded decan (state from before decans were tracked)", () => {
    const previous = stateAt(1);
    delete previous.mercury.decan;
    const events = detectDecanCrossings(previous, positionsAt(25));
    // every other body crossed 1 -> 2; mercury has no record, so it is only seeded by the state write
    expect(events.map((e) => e.planet)).toEqual(PLANETS.filter((p) => p !== "mercury"));
  });

  it("detects nothing while every body stays inside its decan", () => {
    expect(detectDecanCrossings(stateAt(1), positionsAt(15))).toEqual([]);
  });

  it("detects a forward crossing on any of the 10 bodies, Sun and Moon included", () => {
    for (const planet of PLANETS) {
      const current = positionsAt(15, { [planet]: 25 });
      expect(detectDecanCrossings(stateAt(1), current)).toEqual([
        { type: "decanCrossing", planet, fromDecan: 1, toDecan: 2, direction: "forward", signChange: false },
      ]);
    }
  });

  it("detects a backward crossing (a retrograde planet slipping back)", () => {
    const events = detectDecanCrossings(stateAt(2), positionsAt(25, { mercury: 15 }));
    expect(events).toEqual([{ type: "decanCrossing", planet: "mercury", fromDecan: 2, toDecan: 1, direction: "backward", signChange: false }]);
  });

  it("flags a crossing that is also a sign change, and reads Pisces to Aries as forward", () => {
    const forward = detectDecanCrossings(stateAt(2), positionsAt(25, { venus: 35 }));
    expect(forward).toEqual([{ type: "decanCrossing", planet: "venus", fromDecan: 2, toDecan: 3, direction: "forward", signChange: true }]);

    const wrap = detectDecanCrossings(stateAt(35), positionsAt(355, { sun: 1 }));
    expect(wrap).toEqual([{ type: "decanCrossing", planet: "sun", fromDecan: 35, toDecan: 0, direction: "forward", signChange: true }]);

    const back = detectDecanCrossings(stateAt(0), positionsAt(5, { sun: 359 }));
    expect(back).toEqual([{ type: "decanCrossing", planet: "sun", fromDecan: 0, toDecan: 35, direction: "backward", signChange: true }]);
  });

  it("does not repost for a body sitting right on a boundary: the margin absorbs the flicker", () => {
    let state = stateAt(1);
    for (const lon of [20.03, 19.99, 20.04, 19.98]) {
      expect(detectDecanCrossings(state, positionsAt(15, { mars: lon }))).toEqual([]);
      state = toPhenomenaState(positionsAt(15, { mars: lon }), state);
    }
    expect(state.mars.decan).toBe(1);
  });
});

describe("toPhenomenaState decans", () => {
  it("records the raw decan with no previous state, and keeps the margin once there is one", () => {
    expect(toPhenomenaState(positionsAt(25)).sun.decan).toBe(2);
    expect(toPhenomenaState(positionsAt(20.05), stateAt(1)).sun.decan).toBe(1);
    expect(toPhenomenaState(positionsAt(20.2), stateAt(1)).sun.decan).toBe(2);
  });
});
