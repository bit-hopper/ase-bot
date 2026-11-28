import { describe, expect, it } from "vitest";
import type { ThreadRow } from "../../src/horoscope/horoscopePostedLog.js";
import type { HoroscopePeriod } from "../../src/horoscope/periods.js";
import { MIN_THREAD_GAP_MS, planNextThread } from "../../src/horoscope/schedule.js";
import type { Cadence } from "../../src/horoscope/types.js";
import { hours, minutes } from "./testMoons.js";

const T0 = new Date("2026-12-20T15:00:00Z"); // 7:00am PST

function period(cadence: Cadence, releaseAt: Date = T0, graceMs: number = hours(6)): HoroscopePeriod {
  return {
    cadence,
    periodKey: `${cadence}-${releaseAt.toISOString()}`,
    window: { start: releaseAt, end: new Date(releaseAt.getTime() + hours(24)) },
    releaseAt,
    deadline: new Date(releaseAt.getTime() + graceMs),
  };
}

function thread(p: HoroscopePeriod, overrides: Partial<ThreadRow> = {}): ThreadRow {
  return {
    id: 1,
    cadence: p.cadence,
    periodKey: p.periodKey,
    periodStart: p.window.start,
    periodEnd: p.window.end,
    status: "in_progress",
    root: { uri: "at://root", cid: "c" },
    repliesDone: 3,
    last: { uri: "at://last", cid: "c" },
    leaseUntil: null,
    updatedAt: T0,
    completedAt: null,
    ...overrides,
  };
}

const at = (offsetMs: number): Date => new Date(T0.getTime() + offsetMs);
const COLLISION = [period("monthly"), period("weekly"), period("daily")];

describe("planNextThread", () => {
  it("is idle with nothing due", () => {
    expect(planNextThread({ now: T0, due: [], threads: [], lastActivity: null }).action).toBe("idle");
  });

  it("posts the monthly first when all three are due (monthly → weekly → daily)", () => {
    const plan = planNextThread({ now: at(minutes(1)), due: COLLISION, threads: [], lastActivity: null });
    expect(plan).toMatchObject({ action: "post", resume: false, period: { cadence: "monthly" } });
  });

  it("then holds the weekly back until the minimum gap after the monthly's last activity", () => {
    const monthly = thread(COLLISION[0]!, { status: "complete", updatedAt: at(minutes(2)), completedAt: at(minutes(2)) });
    const plan = planNextThread({ now: at(minutes(10)), due: COLLISION, threads: [monthly], lastActivity: monthly.updatedAt });
    expect(plan).toMatchObject({ action: "wait", period: { cadence: "weekly" } });
    if (plan.action === "wait") expect(plan.until.getTime()).toBe(at(minutes(2)).getTime() + MIN_THREAD_GAP_MS);
  });

  it("posts the weekly once the gap has passed, then the daily after another gap", () => {
    const monthly = thread(COLLISION[0]!, { id: 1, status: "complete", updatedAt: at(minutes(2)) });
    const afterGap = at(minutes(2) + MIN_THREAD_GAP_MS);
    expect(planNextThread({ now: afterGap, due: COLLISION, threads: [monthly], lastActivity: monthly.updatedAt })).toMatchObject({
      action: "post",
      period: { cadence: "weekly" },
    });

    const weekly = thread(COLLISION[1]!, { id: 2, status: "complete", updatedAt: afterGap });
    const plan = planNextThread({ now: at(minutes(2) + MIN_THREAD_GAP_MS + minutes(10)), due: COLLISION, threads: [monthly, weekly], lastActivity: afterGap });
    expect(plan).toMatchObject({ action: "wait", period: { cadence: "daily" } });
  });

  it("the gap is a minimum measured from the previous thread's actual finish, so a late catch-up cannot be bunched up", () => {
    // monthly only got posted at 9:00 (late); the weekly must wait until 9:45, not 7:45
    const lateMonthly = thread(COLLISION[0]!, { status: "complete", updatedAt: at(hours(2)) });
    const plan = planNextThread({ now: at(hours(2) + minutes(1)), due: COLLISION, threads: [lateMonthly], lastActivity: lateMonthly.updatedAt });
    expect(plan.action).toBe("wait");
  });

  it("skips a period the gap would push past its deadline, and moves on to the next", () => {
    const tight = [period("weekly", T0, hours(1)), period("daily")];
    // last activity at +40min → the gap ends at +85min, past the weekly thread's 1h deadline
    const plan = planNextThread({ now: at(minutes(50)), due: tight, threads: [], lastActivity: at(minutes(40)) });
    expect(plan.skipped.map((p) => p.cadence)).toEqual(["weekly"]);
    expect(plan).toMatchObject({ action: "wait", period: { cadence: "daily" } });
  });

  it("resumes a half-finished thread immediately, ignoring the gap and the collision order", () => {
    const half = thread(COLLISION[1]!, { updatedAt: at(minutes(1)) });
    const plan = planNextThread({ now: at(minutes(2)), due: COLLISION, threads: [half], lastActivity: half.updatedAt });
    // monthly is unclaimed and comes first in order, but the half-finished weekly is finished first
    expect(plan).toMatchObject({ action: "post", resume: true, period: { cadence: "weekly" } });
  });

  it("leaves a thread alone while another worker holds its lease", () => {
    const held = thread(COLLISION[0]!, { leaseUntil: at(minutes(10)), updatedAt: at(minutes(1)) });
    const plan = planNextThread({ now: at(minutes(2)), due: [COLLISION[0]!], threads: [held], lastActivity: held.updatedAt });
    expect(plan.action).toBe("idle");
  });

  it("matches a thread to its period by start instant, not by key text (phase search jitter)", () => {
    const monthly = COLLISION[0]!;
    const done = thread(monthly, { periodKey: "new_moon@2026-12-19", periodStart: new Date(monthly.window.start.getTime() + 40_000), status: "complete" });
    expect(planNextThread({ now: at(hours(2)), due: [monthly], threads: [done], lastActivity: null }).action).toBe("idle");
  });
});
