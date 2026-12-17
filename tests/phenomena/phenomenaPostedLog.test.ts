import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { getPool } from "../../src/db/client.js";
import { claimPhenomenaPost, findMoonPhasePost, recordPhenomenaPostRef } from "../../src/phenomena/phenomenaPostedLog.js";

const pool = getPool();

beforeEach(async () => {
  await pool.query("TRUNCATE phenomena_posted_log RESTART IDENTITY");
});

afterAll(async () => {
  await pool.query("TRUNCATE phenomena_posted_log RESTART IDENTITY");
  await pool.end();
});

describe("claimPhenomenaPost", () => {
  it("returns true the first time a (type, date) is claimed", async () => {
    expect(await claimPhenomenaPost(pool, "solar_eclipse", new Date("2027-02-06T15:59:39Z"))).toBe(true);
  });

  it("returns false on a repeat claim for the same (type, date)", async () => {
    await claimPhenomenaPost(pool, "solar_eclipse", new Date("2027-02-06T15:59:39Z"));
    expect(await claimPhenomenaPost(pool, "solar_eclipse", new Date("2027-02-06T15:59:39Z"))).toBe(false);
  });

  it("returns true for a different date, even with the same type", async () => {
    await claimPhenomenaPost(pool, "lunar_eclipse", new Date("2027-02-20T23:12:50Z"));
    expect(await claimPhenomenaPost(pool, "lunar_eclipse", new Date("2027-08-15T00:00:00Z"))).toBe(true);
  });

  it("returns true for a different type, even with the same date", async () => {
    await claimPhenomenaPost(pool, "lunar_eclipse", new Date("2027-02-06T00:00:00Z"));
    expect(await claimPhenomenaPost(pool, "solar_eclipse", new Date("2027-02-06T00:00:00Z"))).toBe(true);
  });

  it("works for the 4 notable moon phases too, independently of eclipse event types", async () => {
    expect(await claimPhenomenaPost(pool, "full_moon", new Date("2026-09-26T16:49:00Z"))).toBe(true);
    expect(await claimPhenomenaPost(pool, "full_moon", new Date("2026-09-26T16:49:00Z"))).toBe(false);
    expect(await claimPhenomenaPost(pool, "new_moon", new Date("2026-09-26T16:49:00Z"))).toBe(true);
  });
});

describe("moon-phase post refs", () => {
  const instant = new Date("2026-12-24T01:17:00Z");
  const ref = { uri: "at://did:plc:test/app.bsky.feed.post/1", cid: "cid1" };

  it("finds the post recorded for that phase and instant", async () => {
    await claimPhenomenaPost(pool, "full_moon", instant);
    await recordPhenomenaPostRef(pool, "full_moon", instant, ref);
    expect(await findMoonPhasePost(pool, "full_moon", instant)).toEqual(ref);
  });

  it("tolerates the two jobs dating the same instant a day apart (a phase near UTC midnight)", async () => {
    await claimPhenomenaPost(pool, "full_moon", new Date("2026-12-23T23:59:40Z"));
    await recordPhenomenaPostRef(pool, "full_moon", new Date("2026-12-23T23:59:40Z"), ref);
    expect(await findMoonPhasePost(pool, "full_moon", new Date("2026-12-24T00:00:20Z"))).toEqual(ref);
  });

  it("returns nothing for a different phase, a different cycle, or a claim with no ref", async () => {
    await claimPhenomenaPost(pool, "full_moon", instant);
    expect(await findMoonPhasePost(pool, "full_moon", instant)).toBeUndefined(); // claimed, no ref
    await recordPhenomenaPostRef(pool, "full_moon", instant, ref);
    expect(await findMoonPhasePost(pool, "new_moon", instant)).toBeUndefined();
    expect(await findMoonPhasePost(pool, "full_moon", new Date("2027-01-22T12:00:00Z"))).toBeUndefined();
  });
});
