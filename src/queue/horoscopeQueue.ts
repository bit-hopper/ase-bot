import { Queue, type ConnectionOptions } from "bullmq";
import type { HoroscopeTickJob } from "./horoscopeTypes.js";

export const HOROSCOPE_QUEUE_NAME = "ase-horoscope";
export const HOROSCOPE_SCHEDULER_ID = "horoscope-tick";

/** How often the scheduler looks at what is due. Also the resolution of "from 7:00am" and of the
 *  minimum gap between threads (the gap is 45 min, so this never makes it shorter). */
export const HOROSCOPE_TICK_INTERVAL_MS = 5 * 60 * 1000;

export function createHoroscopeQueue(connection: ConnectionOptions): Queue<HoroscopeTickJob> {
  return new Queue<HoroscopeTickJob>(HOROSCOPE_QUEUE_NAME, { connection });
}

/**
 * Registers (or updates) the repeating horoscope tick. Like phenomena's checks — and unlike
 * whimsy's self-rescheduling chain — this is a fixed poll, so a restart can't stack or drop it
 * (upsertJobScheduler is idempotent), and a failed tick can't end the schedule. What is *due* is
 * decided inside each tick from the clock and the database (spec §16), not by when the tick fires.
 */
export async function scheduleHoroscopeTicks(queue: Queue<HoroscopeTickJob>, everyMs: number = HOROSCOPE_TICK_INTERVAL_MS): Promise<void> {
  await queue.upsertJobScheduler(HOROSCOPE_SCHEDULER_ID, { every: everyMs }, { name: "tick" });
}
