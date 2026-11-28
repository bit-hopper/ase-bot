import { afterAll, describe, expect, it, vi } from "vitest";
import { getPool } from "../../src/db/client.js";
import { placeholderComposer } from "../../src/horoscope/placeholderCopy.js";
import { createHoroscopeQueue, HOROSCOPE_SCHEDULER_ID, scheduleHoroscopeTicks } from "../../src/queue/horoscopeQueue.js";
import { createRedisClient } from "../../src/queue/redisClient.js";
import { startHoroscope } from "../../src/queue/startHoroscope.js";
import { TEST_FLAGS } from "../horoscope/testMoons.js";

const pool = getPool();
const connection = createRedisClient();
const flushConnection = createRedisClient();

afterAll(async () => {
  await flushConnection.flushdb();
  await flushConnection.quit();
  await connection.quit();
  await pool.end();
});

const poster = {
  postRoot: async () => ({ uri: "at://x", cid: "c" }),
  postReply: async () => ({ uri: "at://y", cid: "c" }),
};

describe("startHoroscope (HOROSCOPE_ENABLED)", () => {
  it("flag off: schedules nothing and opens no connections", async () => {
    await flushConnection.flushdb();
    const createConnection = vi.fn(createRedisClient);

    const handle = await startHoroscope({ enabled: false, createConnection, pool, poster, composer: placeholderComposer, calcFlags: TEST_FLAGS });

    expect(handle).toBeNull();
    expect(createConnection).not.toHaveBeenCalled();
    const inspect = createHoroscopeQueue(connection);
    try {
      expect(await inspect.getJobSchedulers()).toHaveLength(0);
      const counts = await inspect.getJobCounts("delayed", "waiting", "active");
      expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(0);
    } finally {
      await inspect.close();
    }
  }, 15_000);

  it("flag on: registers exactly one repeating tick, even across repeated starts (restart-safe)", async () => {
    await flushConnection.flushdb();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const first = await startHoroscope({ enabled: true, createConnection: createRedisClient, pool, poster, composer: placeholderComposer, calcFlags: TEST_FLAGS, tickIntervalMs: 3_600_000 });
    await first!.close();
    const second = await startHoroscope({ enabled: true, createConnection: createRedisClient, pool, poster, composer: placeholderComposer, calcFlags: TEST_FLAGS, tickIntervalMs: 3_600_000 });
    await second!.close();

    const inspect = createHoroscopeQueue(connection);
    try {
      const schedulers = await inspect.getJobSchedulers();
      expect(schedulers).toHaveLength(1);
      expect(schedulers[0]!.key).toBe(HOROSCOPE_SCHEDULER_ID);
      expect(warn).toHaveBeenCalled(); // placeholder copy is flagged loudly
    } finally {
      warn.mockRestore();
      await inspect.close();
    }
  }, 20_000);

  it("scheduleHoroscopeTicks is idempotent", async () => {
    await flushConnection.flushdb();
    const queue = createHoroscopeQueue(connection);
    try {
      await scheduleHoroscopeTicks(queue, 60_000);
      await scheduleHoroscopeTicks(queue, 60_000);
      expect(await queue.getJobSchedulers()).toHaveLength(1);
    } finally {
      await queue.close();
    }
  }, 15_000);
});
