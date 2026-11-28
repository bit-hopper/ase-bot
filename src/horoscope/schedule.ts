import { isSamePeriod, type ThreadRow } from "./horoscopePostedLog.js";
import type { HoroscopePeriod } from "./periods.js";

/**
 * Spec §16 "Same-day collisions": consecutive threads are at least this far apart. A minimum, not a
 * target (the spec allows 30–45 min; the long end keeps it comfortably clear of the 5-minute tick).
 */
export const MIN_THREAD_GAP_MS = 45 * 60 * 1000;

export type TickPlan =
  /** Nothing to do right now (everything due is already posted, or nothing is due). */
  | { action: "idle"; skipped: HoroscopePeriod[] }
  /** Post this thread now — `resume` when an earlier attempt left it half-finished. */
  | { action: "post"; period: HoroscopePeriod; resume: boolean; skipped: HoroscopePeriod[] }
  /** The next thread is held back (minimum gap after the previous one); try again at `until`. */
  | { action: "wait"; period: HoroscopePeriod; until: Date; skipped: HoroscopePeriod[] };

export interface PlanInput {
  now: Date;
  /** Periods that are releasable and inside their grace window (periods.findDuePeriods). Collision order. */
  due: readonly HoroscopePeriod[];
  /** Recent rows from horoscope_posted_log. */
  threads: readonly ThreadRow[];
  /** Newest progress timestamp across all threads — from the DB, so the gap survives a restart. */
  lastActivity: Date | null;
}

/**
 * The scheduler's whole decision, as a pure function of (time, what is due, what the DB says).
 * Being pure is what makes the restart and late-catch-up behaviour testable without a clock:
 * a restarted process rebuilds the exact same inputs from the database.
 *
 *  1. Anything already complete is done. A half-finished thread is resumed first, ignoring the gap
 *     (it is the same thread, not a new one) — unless another worker holds its lease.
 *  2. Otherwise the first unclaimed period in collision order (monthly → weekly → daily) goes next,
 *     no earlier than its release time and no earlier than MIN_THREAD_GAP after the previous
 *     thread's last activity.
 *  3. If holding it back for the gap would run past its deadline, it is skipped — never posted
 *     stale — and the next period is considered.
 */
export function planNextThread({ now, due, threads, lastActivity }: PlanInput): TickPlan {
  const skipped: HoroscopePeriod[] = [];
  const unclaimed: HoroscopePeriod[] = [];

  for (const period of due) {
    const thread = threads.find((t) => isSamePeriod({ cadence: t.cadence, periodStart: t.periodStart }, { cadence: period.cadence, periodStart: period.window.start }));
    if (!thread) {
      unclaimed.push(period);
      continue;
    }
    if (thread.status === "complete") continue;
    if (thread.leaseUntil !== null && thread.leaseUntil > now) continue; // another worker has it
    return { action: "post", period, resume: true, skipped };
  }

  const gapEnds = lastActivity ? lastActivity.getTime() + MIN_THREAD_GAP_MS : 0;

  for (const period of unclaimed) {
    const postAt = new Date(Math.max(period.releaseAt.getTime(), gapEnds, now.getTime()));
    if (postAt >= period.deadline) {
      skipped.push(period);
      continue;
    }
    return postAt <= now ? { action: "post", period, resume: false, skipped } : { action: "wait", period, until: postAt, skipped };
  }

  return { action: "idle", skipped };
}
