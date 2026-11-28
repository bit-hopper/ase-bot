import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { getPool } from "../../src/db/client.js";
import { handleDraw } from "../../src/commands/draw.js";
import { buildTestContext } from "./testContext.js";

const pool = getPool();
const ctx = buildTestContext(pool);

beforeEach(async () => {
  await pool.query("TRUNCATE ephemeris_cache");
});

afterAll(async () => {
  await pool.query("TRUNCATE ephemeris_cache");
  await pool.end();
});

describe("handleDraw (§6.4/§9.4/§10.2)", () => {
  it("draws a card and returns a formatted reply", async () => {
    const thread = await handleDraw(ctx, "");
    expect(thread.length).toBeGreaterThan(0);
    expect(thread[0]).toContain("🔮");
  });

  it("rejects v2 arguments like 'draw 3'", async () => {
    const [reply] = await handleDraw(ctx, "3");
    expect(reply).toMatch(/doesn't take any extras/);
  });

  it("draws different cards across repeated calls (true randomness, §6.4)", async () => {
    const seen = new Set<string>();
    for (let i = 0; i < 30; i++) {
      const [reply] = await handleDraw(ctx, "");
      seen.add(reply!);
    }
    expect(seen.size).toBeGreaterThan(1);
  });
});
