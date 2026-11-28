import type pg from "pg";
import { getRecentThreads, lastThreadActivity } from "../horoscope/horoscopePostedLog.js";
import { findDuePeriods } from "../horoscope/periods.js";
import { planNextThread } from "../horoscope/schedule.js";

/**
 * Whimsy keeps this far clear of a horoscope thread, on both sides: it won't post within this long
 * after a thread's last post, nor when a thread is due to start within this long (spec §16 — the
 * lower bound of the "30–45 min" collision spacing). Whimsy yields; the horoscope scheduler is
 * untouched.
 */
export const WHIMSY_CLEARANCE_MS = 30 * 60 * 1000;

/** Same lookback processHoroscopeTick uses — comfortably past any grace window. */
const LOOKBACK_MS = 3 * 24 * 60 * 60 * 1000;

/**
 * True when a whimsy post may go out at `now` without landing next to a horoscope thread:
 *  - no thread has posted anything in the last WHIMSY_CLEARANCE_MS (covers one still mid-flight), and
 *  - nothing is waiting to post (unposted, half-finished, or held back by the thread gap) by the end
 *    of the next WHIMSY_CLEARANCE_MS. A period already skipped for missing its grace window does not count.
 *
 * Only meaningful while horoscope posting is enabled — with it off, "a daily thread is due" would be
 * true forever — so callers wire it in only then (main.ts).
 */
export async function isClearOfHoroscope(pool: pg.Pool, now: Date, calcFlags?: number): Promise<boolean> {
  const lastActivity = await lastThreadActivity(pool);
  if (lastActivity && now.getTime() - lastActivity.getTime() < WHIMSY_CLEARANCE_MS) return false;

  const horizon = new Date(now.getTime() + WHIMSY_CLEARANCE_MS);
  const due = findDuePeriods(horizon, calcFlags);
  const threads = await getRecentThreads(pool, new Date(now.getTime() - LOOKBACK_MS));
  return planNextThread({ now: horizon, due, threads, lastActivity }).action === "idle";
}
