import { constants } from "sweph";
import { describe, expect, it } from "vitest";
import { computeAllPlanetPositions, computePlanetPosition, dateToJulianDayUT } from "../../src/astro/ephemeris.js";
import { findNextExactMoonPhase } from "../../src/astro/moonPhaseExact.js";
import { planetSegments, scanWindow, type EclipseScan, type IngressScan, type PhaseScan, type StationScan } from "../../src/horoscope/windowScanner.js";

// Offline convention shared with the other astro tests — Moshier, no ephemeris files needed.
const TEST_FLAGS = constants.SEFLG_MOSEPH | constants.SEFLG_SPEED;

const window = (start: string, end: string) => ({ start: new Date(start), end: new Date(end) });
const minutesApart = (a: Date, b: Date) => Math.abs(a.getTime() - b.getTime()) / 60_000;

describe("scanWindow — stations", () => {
  it("finds the real Mercury retrograde station of 2026-10-24 and pins it to a speed-zero instant", () => {
    const scan = scanWindow(window("2026-10-22T00:00:00Z", "2026-10-27T00:00:00Z"), TEST_FLAGS);
    const stations = scan.events.filter((e): e is StationScan => e.type === "station" && e.planet === "mercury");

    expect(stations).toHaveLength(1);
    const station = stations[0]!;
    expect(station.direction).toBe("retrograde");
    expect(station.sign).toBe("scorpio");
    expect(station.at.toISOString().slice(0, 10)).toBe("2026-10-24");

    // Self-consistency, independent of any published table: direct an hour before, retrograde an hour after,
    // and the longitude speed is ~0 at the refined instant.
    const jd = station.jdUt;
    expect(computePlanetPosition(jd - 1 / 24, "mercury", TEST_FLAGS).isRetrograde).toBe(false);
    expect(computePlanetPosition(jd + 1 / 24, "mercury", TEST_FLAGS).isRetrograde).toBe(true);
    expect(Math.abs(computePlanetPosition(jd, "mercury", TEST_FLAGS).speedLongitude)).toBeLessThan(0.01);
    // The recorded degree is the position at that instant.
    expect(station.degreeInSign).toBeCloseTo(computePlanetPosition(jd, "mercury", TEST_FLAGS).degreeInSign, 1);
  });

  it("finds the real Mercury direct station of 2026-03-20", () => {
    const scan = scanWindow(window("2026-03-19T00:00:00Z", "2026-03-22T00:00:00Z"), TEST_FLAGS);
    const station = scan.events.find((e): e is StationScan => e.type === "station" && e.planet === "mercury");

    expect(station?.direction).toBe("direct");
    expect(station?.sign).toBe("pisces");
    expect(station?.at.toISOString().slice(0, 10)).toBe("2026-03-20");
  });

  it("never reports a station for the Sun or Moon", () => {
    const scan = scanWindow(window("2026-01-01T00:00:00Z", "2026-03-01T00:00:00Z"), TEST_FLAGS);
    const luminaryStations = scan.events.filter((e) => e.type === "station" && (e.planet === "sun" || e.planet === "moon"));
    expect(luminaryStations).toEqual([]);
  });
});

describe("scanWindow — ingresses", () => {
  it("finds the September 2026 equinox: the Sun entering Libra at ~00:05 UTC on the 23rd", () => {
    const scan = scanWindow(window("2026-09-22T00:00:00Z", "2026-09-24T00:00:00Z"), TEST_FLAGS);
    const ingress = scan.events.find((e): e is IngressScan => e.type === "ingress" && e.planet === "sun");

    expect(ingress?.fromSign).toBe("virgo");
    expect(ingress?.toSign).toBe("libra");
    expect(minutesApart(ingress!.at, new Date("2026-09-23T00:05:00Z"))).toBeLessThan(15);
    expect(ingress!.degreeInSign).toBeLessThan(0.01);
    expect(ingress!.isRetrograde).toBe(false);
  });

  it("finds every Moon ingress in a lunar month (one every ~2.3 days)", () => {
    const scan = scanWindow(window("2026-11-09T00:00:00Z", "2026-12-09T00:00:00Z"), TEST_FLAGS);
    const moonIngresses = scan.events.filter((e): e is IngressScan => e.type === "ingress" && e.planet === "moon");

    expect(moonIngresses.length).toBeGreaterThanOrEqual(12);
    expect(moonIngresses.length).toBeLessThanOrEqual(14);
    // Consecutive Moon ingresses chain: each leaves the sign the previous one entered.
    for (let i = 1; i < moonIngresses.length; i++) {
      expect(moonIngresses[i]!.fromSign).toBe(moonIngresses[i - 1]!.toSign);
    }
  });

  it("records a retrograde re-entry as an ingress at the top of the sign (Venus back into Libra, 2026-10-24)", () => {
    const scan = scanWindow(window("2026-10-24T00:00:00Z", "2026-10-26T00:00:00Z"), TEST_FLAGS);
    const ingress = scan.events.find((e): e is IngressScan => e.type === "ingress" && e.planet === "venus");

    expect(ingress?.fromSign).toBe("scorpio");
    expect(ingress?.toSign).toBe("libra");
    expect(ingress?.isRetrograde).toBe(true);
    expect(ingress!.degreeInSign).toBeGreaterThan(29.9);
  });
});

describe("scanWindow — phases and eclipses", () => {
  it("finds the 2026-09-11 New Moon to the minute", () => {
    const scan = scanWindow(window("2026-09-10T00:00:00Z", "2026-09-12T00:00:00Z"), TEST_FLAGS);
    const phases = scan.events.filter((e): e is PhaseScan => e.type === "phase");

    expect(phases).toHaveLength(1);
    expect(phases[0]!.phase).toBe("new_moon");
    expect(phases[0]!.at.toISOString().slice(0, 16)).toBe("2026-09-11T03:27");
    expect(phases[0]!.sign).toBe("virgo");
  });

  it("finds all four principal phases across a lunar month, in time order", () => {
    const scan = scanWindow(window("2026-09-11T04:00:00Z", "2026-10-11T00:00:00Z"), TEST_FLAGS);
    const phases = scan.events.filter((e): e is PhaseScan => e.type === "phase").map((e) => e.phase);
    expect(phases).toEqual(["first_quarter", "full_moon", "last_quarter", "new_moon"]);
  });

  it("finds the total solar eclipse of 2026-08-12 in Leo", () => {
    const scan = scanWindow(window("2026-08-10T00:00:00Z", "2026-08-14T00:00:00Z"), TEST_FLAGS);
    const eclipse = scan.events.find((e): e is EclipseScan => e.type === "eclipse");

    expect(eclipse?.eclipse).toBe("solar");
    expect(eclipse?.sign).toBe("leo");
    expect(minutesApart(eclipse!.at, new Date("2026-08-12T17:46:00Z"))).toBeLessThan(15);
  });

  it("includes the phase a window is anchored on, and a window ending on it excludes it (windows partition)", () => {
    const newMoon = findNextExactMoonPhase(dateToJulianDayUT(new Date("2026-09-01T00:00:00Z")), "new_moon", TEST_FLAGS);

    const startingOnIt = scanWindow({ start: newMoon.date, end: new Date(newMoon.date.getTime() + 8 * 86_400_000) }, TEST_FLAGS);
    expect(startingOnIt.events.some((e) => e.type === "phase" && e.phase === "new_moon")).toBe(true);

    const endingOnIt = scanWindow({ start: new Date(newMoon.date.getTime() - 8 * 86_400_000), end: newMoon.date }, TEST_FLAGS);
    expect(endingOnIt.events.some((e) => e.type === "phase" && e.phase === "new_moon")).toBe(false);
  });
});

describe("scanWindow — shape", () => {
  it("returns all ten bodies at the window start", () => {
    const start = new Date("2026-11-27T15:00:00Z");
    const scan = scanWindow({ start, end: new Date("2026-11-28T15:00:00Z") }, TEST_FLAGS);
    expect(scan.startPositions).toEqual(computeAllPlanetPositions(start, TEST_FLAGS));
  });

  it("returns events in time order", () => {
    const scan = scanWindow(window("2026-11-09T00:00:00Z", "2026-12-09T00:00:00Z"), TEST_FLAGS);
    const times = scan.events.map((e) => e.jdUt);
    expect(times).toEqual([...times].sort((a, b) => a - b));
  });

  it("rejects an empty or backwards window", () => {
    expect(() => scanWindow(window("2026-11-27T00:00:00Z", "2026-11-27T00:00:00Z"), TEST_FLAGS)).toThrow(/after start/);
    expect(() => scanWindow(window("2026-11-28T00:00:00Z", "2026-11-27T00:00:00Z"), TEST_FLAGS)).toThrow(/after start/);
  });
});

describe("planetSegments", () => {
  it("starts every body in its opening sign and adds one segment per ingress", () => {
    const scan = scanWindow(window("2026-11-09T00:00:00Z", "2026-12-09T00:00:00Z"), TEST_FLAGS);
    const segments = planetSegments(scan);

    expect(segments.sun.map((s) => s.sign)).toEqual(["scorpio", "sagittarius"]);
    expect(segments.sun[0]!.startsAtWindowStart).toBe(true);
    expect(segments.sun[1]!.startsAtWindowStart).toBe(false);
    expect(segments.saturn).toHaveLength(1);
    const moonIngressCount = scan.events.filter((e) => e.type === "ingress" && e.planet === "moon").length;
    expect(segments.moon).toHaveLength(moonIngressCount + 1);
  });
});
