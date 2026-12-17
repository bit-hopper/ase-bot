import { constants } from "sweph";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { PostRef } from "../../src/atproto/postReply.js";
import { getPool } from "../../src/db/client.js";
import { processPhenomenaCheck, type ProcessPhenomenaDeps } from "../../src/queue/processPhenomenaCheck.js";
import { computeAllPlanetPositions, dateToJulianDayUT } from "../../src/astro/ephemeris.js";
import { findNextSolarEclipse } from "../../src/astro/eclipses.js";
import { findNextExactMoonPhase } from "../../src/astro/moonPhaseExact.js";
import { DECAN_MATRIX } from "../../src/data/decans.js";
import { decanTransitReading } from "../../src/phenomena/decanReadings/index.js";
import { PLANETS } from "../../src/data/types.js";
import { decanIndexOf } from "../../src/phenomena/decanCrossings.js";
import { toPhenomenaState } from "../../src/phenomena/detectStationsAndIngresses.js";
import { findMoonPhasePost } from "../../src/phenomena/phenomenaPostedLog.js";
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
): {
  deps: ProcessPhenomenaDeps;
  posted: string[];
  quotes: Array<PostRef | undefined>;
  replies: Array<{ root: PostRef; parent: PostRef; text: string }>;
} {
  const posted: string[] = [];
  const quotes: Array<PostRef | undefined> = [];
  const replies: Array<{ root: PostRef; parent: PostRef; text: string }> = [];
  const deps: ProcessPhenomenaDeps = {
    pool,
    postStandalone: async (text, quote) => {
      posted.push(text);
      quotes.push(quote);
      return { uri: `at://did:plc:test/app.bsky.feed.post/${posted.length}`, cid: `cid-${posted.length}` };
    },
    postReply: async (root, parent, text) => {
      replies.push({ root, parent, text });
      return { uri: `at://did:plc:test/app.bsky.feed.post/reply-${replies.length}`, cid: `reply-cid-${replies.length}` };
    },
    now: () => NOW,
    calcFlags: TEST_FLAGS,
    checkIntervalHours: 2,
    ...overrides,
  };
  return { deps, posted, quotes, replies };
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
    expect(posted.filter((t) => t.includes("Full Moon"))).toEqual(["Full Moon today 🔮"]);

    const { deps: deps2, posted: posted2 } = makeDeps({ now: () => closeNow, checkIntervalHours: 2 });
    await processPhenomenaCheck(deps2);
    expect(posted2.filter((t) => t.includes("Full Moon"))).toEqual([]);
  });

  it("keeps the ref of a moon-phase post so a horoscope thread can quote it", async () => {
    const fullMoon = findNextExactMoonPhase(dateToJulianDayUT(NOW), "full_moon", TEST_FLAGS);
    const closeNow = new Date(fullMoon.date.getTime() - 60 * 60 * 1000);

    const { deps, posted } = makeDeps({ now: () => closeNow });
    await processPhenomenaCheck(deps);

    const index = posted.findIndex((t) => t.includes("Full Moon"));
    expect(await findMoonPhasePost(pool, "full_moon", fullMoon.date)).toEqual({
      uri: `at://did:plc:test/app.bsky.feed.post/${index + 1}`,
      cid: `cid-${index + 1}`,
    });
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

      const { deps, posted, replies } = makeDeps();
      await processPhenomenaCheck(deps);
      const to = DECAN_MATRIX[decan]!;
      expect(posted).toHaveLength(1);
      const name = planet[0]!.toUpperCase() + planet.slice(1);
      expect(posted[0]).toBe(`${planet === "sun" || planet === "moon" ? "The " : ""}${name} enters the ${to.cardName} 🔮`);
      expect(replies.map((r) => r.text)).toEqual([decanTransitReading(planet, to.cardKey)]);

      const { deps: deps2, posted: posted2, replies: replies2 } = makeDeps();
      await processPhenomenaCheck(deps2);
      expect(posted2).toEqual([]);
      expect(replies2).toEqual([]);
    });

    it("answers the crossing post with its reading, as a reply in that post's thread", async () => {
      const { positions, planet, decan } = plainBody();
      const seeded = toPhenomenaState(positions);
      seeded[planet] = { ...seeded[planet], decan: (decan + 35) % 36 };
      await storePhenomenaState(pool, seeded);

      const { deps, replies } = makeDeps();
      await processPhenomenaCheck(deps);
      const root = { uri: "at://did:plc:test/app.bsky.feed.post/1", cid: "cid-1" };
      expect(replies).toHaveLength(1);
      expect(replies[0]!.root).toEqual(root);
      expect(replies[0]!.parent).toEqual(root);
    });

    it("a failed reading reply does not stop the rest of the tick, and is not retried", async () => {
      // A tick an hour before an exact Full Moon, so there is something after the crossing for the tick to carry on to.
      const fullMoon = findNextExactMoonPhase(dateToJulianDayUT(NOW), "full_moon", TEST_FLAGS);
      const closeNow = new Date(fullMoon.date.getTime() - 60 * 60 * 1000);
      const closePositions = computeAllPlanetPositions(closeNow, TEST_FLAGS);
      const closeSeeded = toPhenomenaState(closePositions);
      const closePlanet = PLANETS.find((p) => closePositions[p].longitude % 10 > 0.5 && closePositions[p].longitude % 10 < 9.5)!;
      closeSeeded[closePlanet] = { ...closeSeeded[closePlanet], decan: (decanIndexOf(closePositions[closePlanet].longitude) + 35) % 36 };
      await storePhenomenaState(pool, closeSeeded);

      const errors: unknown[][] = [];
      const consoleError = console.error;
      console.error = (...args: unknown[]) => void errors.push(args);
      try {
        const { deps, posted } = makeDeps({
          now: () => closeNow,
          postReply: async () => {
            throw new Error("reply refused");
          },
        });
        await expect(processPhenomenaCheck(deps)).resolves.toBeUndefined();
        expect(posted.some((t) => t.includes(" enters the "))).toBe(true);
        expect(posted).toContain("Full Moon today 🔮"); // the tick carried on past the failed reply
        expect(errors).toHaveLength(1);
      } finally {
        console.error = consoleError;
      }

      const { deps: again, posted: postedAgain, replies } = makeDeps({ now: () => closeNow });
      await processPhenomenaCheck(again);
      expect(postedAgain.filter((t) => t.includes(" enters the "))).toEqual([]);
      expect(replies).toEqual([]);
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
      expect(posted[0]).not.toContain(" the ");
      expect(posted[1]).toMatch(/ slips back into the /); // backward here, since the seed sits a sign ahead
      // The decan post quotes the ingress post (the first post's ref); the ingress post quotes nothing.
      expect(quotes[0]).toBeUndefined();
      expect(quotes[1]).toEqual({ uri: "at://did:plc:test/app.bsky.feed.post/1", cid: "cid-1" });
    });

    /** Tick 1: only the ingress fires (the decan hasn't cleared its margin yet). Returns what tick 2 needs. */
    async function ingressThenLaterCrossing() {
      const { positions, planet, decan } = plainBody();
      const seeded = toPhenomenaState(positions);
      seeded[planet] = { ...seeded[planet], sign: seeded[planet].sign === "aries" ? "taurus" : "aries" };
      await storePhenomenaState(pool, seeded);

      const first = makeDeps();
      await processPhenomenaCheck(first.deps);
      expect(first.posted).toHaveLength(1);
      expect(first.posted[0]).toContain(" enters ");

      // A later tick: the decan finally registers, a sign over from where it was recorded.
      const state = (await getPhenomenaState(pool))!;
      state[planet] = { ...state[planet], decan: (decan + 3) % 36 };
      await storePhenomenaState(pool, state);
      return { planet, decan };
    }

    it("quotes the ingress post from an earlier tick when the decan registers later", async () => {
      await ingressThenLaterCrossing();

      const second = makeDeps();
      await processPhenomenaCheck(second.deps);
      expect(second.posted).toHaveLength(1);
      expect(second.posted[0]).toMatch(/ slips back into the /); // backward, since the recorded decan sits a sign ahead
      expect(second.quotes[0]).toEqual({ uri: "at://did:plc:test/app.bsky.feed.post/1", cid: "cid-1" });
    });

    it("quotes an ingress post once, not on every later crossing", async () => {
      const { planet, decan } = await ingressThenLaterCrossing();
      await processPhenomenaCheck(makeDeps().deps);

      const state = (await getPhenomenaState(pool))!;
      state[planet] = { ...state[planet], decan: (decan + 3) % 36 };
      await storePhenomenaState(pool, state);

      const third = makeDeps();
      await processPhenomenaCheck(third.deps);
      expect(third.posted).toHaveLength(1);
      expect(third.quotes).toEqual([undefined]);
    });

    it("does not quote an ingress post for a different sign than the one the decan crossed into", async () => {
      const { planet } = await ingressThenLaterCrossing();
      await pool.query(
        "UPDATE phenomena_state SET ingress_post_sign = CASE WHEN ingress_post_sign = 'pisces' THEN 'aries' ELSE 'pisces' END WHERE planet = $1",
        [planet],
      );

      const second = makeDeps();
      await processPhenomenaCheck(second.deps);
      expect(second.quotes).toEqual([undefined]);
    });

    it("drops an ingress post older than the age limit", async () => {
      const { planet } = await ingressThenLaterCrossing();
      const fortyDaysBefore = new Date(NOW.getTime() - 40 * 24 * 60 * 60 * 1000).toISOString();
      await pool.query("UPDATE phenomena_state SET ingress_post_at = $2 WHERE planet = $1", [planet, fortyDaysBefore]);

      const second = makeDeps();
      await processPhenomenaCheck(second.deps);
      expect(second.posted).toHaveLength(1);
      expect(second.quotes).toEqual([undefined]);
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
