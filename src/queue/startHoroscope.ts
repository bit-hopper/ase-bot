import type pg from "pg";
import type { ConnectionOptions } from "bullmq";
import type { HoroscopeComposer } from "../horoscope/placeholderCopy.js";
import type { ThreadPoster } from "../horoscope/postThread.js";
import { createHoroscopeQueue, HOROSCOPE_TICK_INTERVAL_MS, scheduleHoroscopeTicks } from "./horoscopeQueue.js";
import { createHoroscopeWorker } from "./horoscopeWorker.js";

export interface StartHoroscopeOptions {
  /** HOROSCOPE_ENABLED. When false nothing at all is created: no queue, no worker, no connections. */
  enabled: boolean;
  /** Called once per Redis connection needed (queue + worker each get their own). */
  createConnection: () => ConnectionOptions & { quit(): Promise<unknown> };
  pool: pg.Pool;
  poster: ThreadPoster;
  composer: HoroscopeComposer;
  calcFlags?: number | undefined;
  tickIntervalMs?: number;
}

export interface HoroscopeHandle {
  close(): Promise<void>;
}

/**
 * Wires the horoscope queue + worker behind the HOROSCOPE_ENABLED flag (default off, like
 * WHIMSY_ENABLED). Returns null — having created and scheduled nothing — when disabled.
 */
export async function startHoroscope(options: StartHoroscopeOptions): Promise<HoroscopeHandle | null> {
  if (!options.enabled) return null;

  if (options.composer.isPlaceholder) {
    console.warn("Horoscope posting is ENABLED but is using PLACEHOLDER copy — it will post stand-in text. Do not run this against a live account.");
  }

  const queueConnection = options.createConnection();
  const workerConnection = options.createConnection();
  const queue = createHoroscopeQueue(queueConnection);
  await scheduleHoroscopeTicks(queue, options.tickIntervalMs ?? HOROSCOPE_TICK_INTERVAL_MS);

  const worker = createHoroscopeWorker(workerConnection, {
    pool: options.pool,
    poster: options.poster,
    composer: options.composer,
    calcFlags: options.calcFlags,
  });
  // Don't hand back a handle whose worker is still connecting — closing a half-started worker
  // rejects with "Connection is closed".
  await worker.waitUntilReady();

  return {
    async close() {
      await worker.close();
      await queue.close();
      await queueConnection.quit();
      await workerConnection.quit();
    },
  };
}
