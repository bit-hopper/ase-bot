import type pg from "pg";
import { acquireThread, getRecentThreads, lastThreadActivity, releaseLease } from "../horoscope/horoscopePostedLog.js";
import { findDuePeriods } from "../horoscope/periods.js";
import { postHoroscopeThread, REPLY_POSTS, type ThreadPoster } from "../horoscope/postThread.js";
import type { HoroscopeComposer } from "../horoscope/composer.js";
import { planNextThread, type TickPlan } from "../horoscope/schedule.js";

export interface ProcessHoroscopeTickDeps {
  pool: pg.Pool;
  poster: ThreadPoster;
  composer: HoroscopeComposer;
  now?: () => Date;
  /** Ephemeris flags (tests pass Moshier for an offline ephemeris); undefined = production defaults. */
  calcFlags?: number | undefined;
  log?: (message: string) => void;
}

/** How far back to read thread rows when matching them to due periods — comfortably past any grace window. */
const LOOKBACK_MS = 3 * 24 * 60 * 60 * 1000;

/**
 * One horoscope tick: work out which periods are due, ask the planner what (if anything) goes out
 * now, and post at most ONE thread. One per tick is deliberate — it is what spaces consecutive
 * threads apart; the next tick picks up the next one once the minimum gap has passed.
 *
 * Returns the plan it acted on, for tests and logging.
 */
export async function processHoroscopeTick(deps: ProcessHoroscopeTickDeps): Promise<TickPlan> {
  const now = (deps.now ?? (() => new Date()))();
  const log = deps.log ?? ((m: string) => console.log(m));

  const due = findDuePeriods(now, deps.calcFlags);
  const threads = await getRecentThreads(deps.pool, new Date(now.getTime() - LOOKBACK_MS));
  const lastActivity = await lastThreadActivity(deps.pool);
  const plan = planNextThread({ now, due, threads, lastActivity });

  for (const period of plan.skipped) {
    log(`Horoscope ${period.cadence} ${period.periodKey} skipped: past its grace window (${period.deadline.toISOString()}).`);
  }
  if (plan.action !== "post") return plan;

  // The claim: INSERT ... ON CONFLICT DO NOTHING before any post (or a lease takeover of a
  // half-finished thread). Losing it means another tick/worker has this period — skip.
  const acquired = await acquireThread(deps.pool, plan.period, now);
  if (!acquired) return plan;

  log(`Horoscope ${plan.period.cadence} ${plan.period.periodKey}: ${acquired.resumed ? `resuming at reply post ${acquired.row.repliesDone + 1}/${REPLY_POSTS}` : "posting"}.`);
  try {
    await postHoroscopeThread({ pool: deps.pool, poster: deps.poster, composer: deps.composer, now: deps.now ?? (() => new Date()), calcFlags: deps.calcFlags }, acquired.row);
  } catch (err) {
    // Keep the progress, drop the lease: the next tick resumes this thread instead of waiting it out.
    await releaseLease(deps.pool, acquired.row.id);
    throw err;
  }
  return plan;
}
