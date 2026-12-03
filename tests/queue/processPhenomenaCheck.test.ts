import { constants } from "sweph";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { PostRef } from "../../src/atproto/postReply.js";
import { getPool } from "../../src/db/client.js";
import { processPhenomenaCheck, type ProcessPhenomenaDeps } from "../../src/queue/processPhenomenaCheck.js";
import { computeAllPlanetPositions, dateToJulianDayUT } from "../../src/astro/ephemeris.js";
import { findNextSolarEclipse } from "../../src/astro/eclipses.js";
import { findNextExactMoonPhase } from "../../src/astro/moonPhaseExact.js";
import { DECAN_MATRIX } from "../../src/data/decans.js";
import { PLANETS } from "../../src/data/types.js";
import { decanIndexOf } from "../../src/phenomena/decanCrossings.js";
import { toPhenomenaState } from "../../src/phenomena/detectStationsAndIngresses.js";
import { getPhenomenaState, storePhenomenaState } from "../../src/phenomena/phenomenaState.js";

const pool = getPool();
const TEST_FLAGS = constants.SEFLG_MOSEPH | constants.SEFLG_SPEED;
// Nowhere near a real eclipse or an exact moon-phase instant (used for the negative window
// tests) — its real elongation (~183.8deg) sits just past full, so the next exact full moon is
// nearly a whole cycle out, confirmed via a live sanity check.
const NOW = new Date("2026-08-28T12:00:00Z");

beforeEach(async () => {
  await pool.query("TRUNCATE phenomena_state");
  await pool.query("TRUNCATE phenomena_posted_log");
});

afterAll(async () => {
  await pool.query("TRUNCATE phenomena_state");
  await pool.query("TRUNCATE phenomena_posted_log");
  await pool.end();
});

function makeDeps(
  overrides: Partial<ProcessPhenomenaDeps> = {},
): { deps: ProcessPhenomenaDeps; posted: string[]; quotes: Array<PostRef | undefined> } {
  const posted: string[] = [];
  const quotes: Array<PostRef | undefined> = [];
  const deps: ProcessPhenomenaDeps = {
    pool,
    postStandalone: async (text, quote) => {
      posted.push(text);
      quotes.push(quote);
      return { uri: `at://did:plc:test/app.bsky.feed.post/${posted.length}`, cid: `cid-${posted.length}` };
    },
    now: () => NOW,
    calcFlags: TEST_FLAGS,
    checkIntervalHours: 2,
    ...overrides,
  };
  return { deps, posted, quotes };
}

describe("processPhenomenaCheck", () => {
  it("cold start: posts nothing but seeds phenomena_state", async () => {
    const { deps, posted } = makeDeps();
    await processPhenomenaCheck(deps);

    expect(posted).toEqual([]);
    expect(await getPhenomenaState(pool)).not.toBeNull();
  });

  it("posts exactly one ingress when pre-seeded one sign behind, then nothing on an immediate second tick", async () => {
    const positions = computeAllPlanetPositions(NOW, TEST_FLAGS);
    const seeded = toPhenomenaState(positions);
    const realSign = seeded.mercury.sign;
    seeded.mercury = { ...seeded.mercury, sign: realSign === "aries" ? "taurus" : "aries" };
    await storePhenomenaState(pool, seeded);

    const { deps, posted } = makeDeps();
    await processPhenomenaCheck(deps);
    expect(posted).toHaveLength(1);
    expect(posted[0]).toContain("Mercury enters");

    const { deps: deps2, posted: posted2 } = makeDeps();
    await processPhenomenaCheck(deps2);
    expect(posted2).toEqual([]);
  });

  it("does not post a moon-phase event whose exact instant falls outside the check-interval window", async () => {
    const { deps, posted } = makeDeps({ checkIntervalHours: 2 });
    await processPhenomenaCheck(deps);

    expect(posted.filter((t) => t.includes(" today."))).toEqual([]);
    const log = await pool.query(
      "SELECT COUNT(*) FROM phenomena_posted_log WHERE event_type IN ('new_moon', 'first_quarter', 'full_moon', 'last_quarter')",
    );
    expect(Number(log.rows[0].count)).toBe(0);
  });

  it("posts the exact Full Moon instant once it falls inside the check-interval window, and does not repost on an identical tick", async () => {
    const jdUt = dateToJulianDayUT(NOW);
    const fullMoon = findNextExactMoonPhase(jdUt, "full_moon", TEST_FLAGS);
    const closeNow = new Date(fullMoon.date.getTime() - 60 * 60 * 1000); // 1h before exact opposition, inside a 2h window

    const { deps, posted } = makeDeps({ now: () => closeNow, checkIntervalHours: 2 });
    await processPhenomenaCheck(deps);
    expect(posted.filter((t) => t.includes("Full Moon"))).toEqual(["Full Moon today. 🔮"]);

    const { deps: deps2, posted: posted2 } = makeDeps({ now: () => closeNow, checkIntervalHours: 2 });
    await processPhenomenaCheck(deps2);
    expect(posted2.filter((t) => t.includes("Full Moon"))).toEqual([]);
  });

  it("does not post or log an eclipse whose maximum falls outside the check-interval window", async () => {
    const { deps, posted } = makeDeps({ checkIntervalHours: 2 });
    await processPhenomenaCheck(deps);

    expect(posted.filter((t) => t.includes("eclipse"))).toEqual([]);
    const log = await pool.query("SELECT COUNT(*) FROM phenomena_posted_log");
    expect(Number(log.rows[0].count)).toBe(0);
  });

  it("posts an eclipse once it falls inside the check-interval window, and does not repost on an identical tick", async () => {
    const jdUt = dateToJulianDayUT(NOW);
    const eclipse = findNextSolarEclipse(jdUt, TEST_FLAGS);
    const closeNow = new Date(eclipse.date.getTime() - 60 * 60 * 1000); // 1h before eclipse max, inside a 2h window

    const { deps, posted } = makeDeps({ now: () => closeNow, checkIntervalHours: 2 });
    await processPhenomenaCheck(deps);
    expect(posted.filter((t) => t.includes("Solar eclipse"))).toHaveLength(1);

    const { deps: deps2, posted: posted2 } = makeDeps({ now: () => closeNow, checkIntervalHours: 2 });
    await processPhenomenaCheck(deps2);
    expect(posted2.filter((t) => t.includes("Solar eclipse"))).toEqual([]);
  });

  describe("decan crossings", () => {
    /** A body clear of the crossing margin on NOW, so one decan behind it is unambiguously a crossing. */
    function plainBody() {
      const positions = computeAllPlanetPositions(NOW, TEST_FLAGS);
      const planet = PLANETS.find((p) => positions[p].longitude % 10 > 0.5 && positions[p].longitude % 10 < 9.5)!;
      return { positions, planet, decan: decanIndexOf(positions[planet].longitude) };
    }

    it("a first tick with no recorded decans posts nothing, then records them so the next tick can diff", async () => {
      const seeded = toPhenomenaState(computeAllPlanetPositions(NOW, TEST_FLAGS));
      for (const p of PLANETS) delete seeded[p].decan; // state as it was before the migration
      await storePhenomenaState(pool, seeded);

      const { deps, posted } = makeDeps();
      await processPhenomenaCheck(deps);
      expect(posted).toEqual([]);

      const stored = await getPhenomenaState(pool);
      for (const p of PLANETS) expect(stored![p].decan).toBeTypeOf("number");
    });

    it("posts one crossing when a body's recorded decan is one behind, and not again on the next tick", async () => {
      const { positions, planet, decan } = plainBody();
      const seeded = toPhenomenaState(positions);
      seeded[planet] = { ...seeded[planet], decan: (decan + 35) % 36 };
      await storePhenomenaState(pool, seeded);

      const { deps, posted } = makeDeps();
      await processPhenomenaCheck(deps);
      const from = DECAN_MATRIX[(decan + 35) % 36]!.cardName;
      const to = DECAN_MATRIX[decan]!.cardName;
      expect(posted).toHaveLength(1);
      const name = planet[0]!.toUpperCase() + planet.slice(1);
      expect(posted[0]).toBe(`${planet === "sun" || planet === "moon" ? "The " : ""}${name} leaves the ${from} and enters the ${to}. 🔮`);

      const { deps: deps2, posted: posted2 } = makeDeps();
      await processPhenomenaCheck(deps2);
      expect(posted2).toEqual([]);
    });

    it("posts the ingress before the decan crossing when a body does both in one tick", async () => {
      const { positions, planet, decan } = plainBody();
      const seeded = toPhenomenaState(positions);
      // A recorded decan one sign over, so the crossing is a sign change whatever decan the body is in today.
      seeded[planet] = { ...seeded[planet], sign: seeded[planet].sign === "aries" ? "taurus" : "aries", decan: (decan + 3) % 36 };
      await storePhenomenaState(pool, seeded);

      const { deps, posted, quotes } = makeDeps();
      await processPhenomenaCheck(deps);
      expect(posted).toHaveLength(2);
      expect(posted[0]).toContain(" enters ");
      expect(posted[0]).not.toContain("leaves the");
      expect(posted[1]).toMatch(/ leaves the | slips back from /); // backward here, since the seed sits a sign ahead
      // The decan post quotes the ingress post (the first post's ref); the ingress post quotes nothing.
      expect(quotes[0]).toBeUndefined();
      expect(quotes[1]).toEqual({ uri: "at://did:plc:test/app.bsky.feed.post/1", cid: "cid-1" });
    });

    it("a crossing inside a sign quotes nothing", async () => {
      const { positions, planet, decan } = plainBody();
      const seeded = toPhenomenaState(positions);
      seeded[planet] = { ...seeded[planet], decan: (decan + 35) % 36 };
      await storePhenomenaState(pool, seeded);

      const { deps, quotes } = makeDeps();
      await processPhenomenaCheck(deps);
      expect(quotes).toEqual([undefined]);
    });
  });
});
