import { Worker, type ConnectionOptions } from "bullmq";
import { processHoroscopeTick, type ProcessHoroscopeTickDeps } from "./processHoroscopeTick.js";
import { HOROSCOPE_QUEUE_NAME } from "./horoscopeQueue.js";
import type { HoroscopeTickJob } from "./horoscopeTypes.js";

/** concurrency: 1 — threads must go out one at a time, in order, with the gap between them. */
export function createHoroscopeWorker(connection: ConnectionOptions, deps: ProcessHoroscopeTickDeps): Worker<HoroscopeTickJob> {
  return new Worker<HoroscopeTickJob>(
    HOROSCOPE_QUEUE_NAME,
    async () => {
      await processHoroscopeTick(deps);
    },
    { connection, concurrency: 1 },
  );
}
