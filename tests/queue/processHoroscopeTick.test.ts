import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { PostRef } from "../../src/atproto/postReply.js";
import { getPool } from "../../src/db/client.js";
import { getRecentThreads } from "../../src/horoscope/horoscopePostedLog.js";
import { findDuePeriods, GRACE_MS } from "../../src/horoscope/periods.js";
import { placeholderComposer } from "../../src/horoscope/placeholderCopy.js";
import type { ThreadPoster } from "../../src/horoscope/postThread.js";
import { MIN_THREAD_GAP_MS } from "../../src/horoscope/schedule.js";
import { processHoroscopeTick } from "../../src/queue/processHoroscopeTick.js";
import { pstDateParts, zonedWallTimeToUtc } from "../../src/whimsy/whimsyCadence.js";
import { hours, minutes, morningNewMoon, TEST_FLAGS } from "../horoscope/testMoons.js";

const pool = getPool();

beforeEach(async () => {
  await pool.query("TRUNCATE horoscope_posted_log, horoscope_headline_log");
});

afterAll(async () => {
  await pool.query("TRUNCATE horoscope_posted_log, horoscope_headline_log");
  await pool.end();
});

interface Posted {
  kind: "root" | "reply";
  text: string;
  ref: PostRef;
  root?: PostRef;
  parent?: PostRef;
}

/** A fake Bluesky: records every post, hands out sequential refs, and can be told to fail a given post. */
function fakePoster(failOnPostNumber?: number): { poster: ThreadPoster; posts: Posted[]; failAt: { n: number | undefined } } {
  const posts: Posted[] = [];
  const failAt = { n: failOnPostNumber };
  const next = (): PostRef => {
    const n = posts.length + 1;
    if (failAt.n === n) throw new Error(`simulated Bluesky failure on post #${n}`);
    return { uri: `at://post/${n}`, cid: `cid${n}` };
  };
  const poster: ThreadPoster = {
    async postRoot(text) {
      const ref = next();
      posts.push({ kind: "root", text, ref });
      return ref;
    },
    async postReply(root, parent, text) {
      const ref = next();
      posts.push({ kind: "reply", text, ref, root, parent });
      return ref;
    },
  };
  return { poster, posts, failAt };
}

function tickDeps(poster: ThreadPoster, now: Date) {
  return { pool, poster, composer: placeholderComposer, now: () => now, calcFlags: TEST_FLAGS, log: () => {} };
}

const pacific = (y: number, m: number, d: number, h: number, min = 0): Date => new Date(zonedWallTimeToUtc(y, m, d, h, "America/Los_Angeles").getTime() + minutes(min));

/** A 7am Pacific morning on which no lunar thread is due, so only the daily is. */
function quietMorning(): Date {
  for (let day = 2; day < 30; day++) {
    const sevenAm = pacific(2026, 12, day, 7);
    const probe = new Date(sevenAm.getTime() + minutes(5));
    if (findDuePeriods(probe, TEST_FLAGS).every((p) => p.cadence === "daily")) return sevenAm;
  }
  throw new Error("no quiet morning found");
}

const threadsOf = (posts: Posted[]): Posted[] => posts.filter((p) => p.kind === "root");

describe("a normal morning", () => {
  it("posts the daily as one root + 12 chained sign replies, and marks it complete", async () => {
    const sevenAm = quietMorning();
    const { poster, posts } = fakePoster();

    const plan = await processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + minutes(5))));
    expect(plan.action).toBe("post");

    expect(posts).toHaveLength(13);
    expect(posts[0]!.kind).toBe("root");
    expect(posts[0]!.text).toContain("Daily");
    const root = posts[0]!.ref;
    posts.slice(1).forEach((p, i) => {
      expect(p.root).toEqual(root); // every reply points at the thread root
      expect(p.parent).toEqual(posts[i]!.ref); // ...and chains onto the post before it
    });
    expect(posts[1]!.text).toContain("Aries");
    expect(posts[12]!.text).toContain("Pisces");

    const [row] = await getRecentThreads(pool, new Date(0));
    expect(row).toMatchObject({ status: "complete", repliesDone: 12 });
    const logged = await pool.query("SELECT COUNT(*)::int AS n FROM horoscope_headline_log");
    expect(logged.rows[0].n).toBe(12);
  });

  it("does nothing before 7:00am Pacific", async () => {
    const sevenAm = quietMorning();
    const { poster, posts } = fakePoster();
    const plan = await processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() - minutes(1))));
    expect(plan.action).toBe("idle");
    expect(posts).toHaveLength(0);
  });
});

describe("restart and overlapping ticks", () => {
  it("a repeated tick (e.g. after a restart) is a no-op once the period is posted", async () => {
    const sevenAm = quietMorning();
    const { poster, posts } = fakePoster();
    await processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + minutes(5))));
    await processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + minutes(10))));
    await processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + hours(2))));
    expect(threadsOf(posts)).toHaveLength(1);
    expect(posts).toHaveLength(13);
  });

  it("two ticks racing at the same instant post the thread once", async () => {
    const sevenAm = quietMorning();
    const { poster, posts } = fakePoster();
    const now = new Date(sevenAm.getTime() + minutes(5));
    await Promise.all([processHoroscopeTick(tickDeps(poster, now)), processHoroscopeTick(tickDeps(poster, now))]);
    expect(threadsOf(posts)).toHaveLength(1);
    expect(posts).toHaveLength(13);
  });
});

describe("late ticks (grace window)", () => {
  it("posts late when the tick that was due was missed, as long as it is inside the grace window", async () => {
    const sevenAm = quietMorning();
    const { poster, posts } = fakePoster();
    const plan = await processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + GRACE_MS.daily - minutes(1))));
    expect(plan.action).toBe("post");
    expect(posts).toHaveLength(13);
  });

  it("skips it — never posts stale — once past the grace window", async () => {
    const sevenAm = quietMorning();
    const { poster, posts } = fakePoster();
    const plan = await processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + GRACE_MS.daily + minutes(1))));
    expect(plan.action).toBe("idle");
    expect(posts).toHaveLength(0);
    expect(await getRecentThreads(pool, new Date(0))).toHaveLength(0);
  });
});

describe("a New Moon morning: three separate threads, monthly → weekly → daily, spaced apart", () => {
  // A 7-10am New Moon on a morning the daily has not gone out yet (the bot was down at 7, say): all three are due together.
  const moon = morningNewMoon();
  const sevenAm = moon; // the lunar threads' release (the phase instant); the offsets below count from it
  const rootTexts = (posts: Posted[]): string[] => threadsOf(posts).map((p) => p.text);

  it("posts one thread per tick, in order, each at least the minimum gap after the last", async () => {
    const { poster, posts } = fakePoster();
    const at = (offsetMs: number): Date => new Date(sevenAm.getTime() + offsetMs);

    // moon + 1 min — monthly goes first, and only monthly
    expect((await processHoroscopeTick(tickDeps(poster, at(minutes(1))))).action).toBe("post");
    expect(rootTexts(posts)).toHaveLength(1);
    expect(rootTexts(posts)[0]).toContain("Monthly");

    // moon + 6 .. 40 min — the weekly is due but held back by the gap
    for (const m of [6, 20, 40]) {
      const plan = await processHoroscopeTick(tickDeps(poster, at(minutes(m))));
      expect(plan.action).toBe("wait");
    }
    expect(rootTexts(posts)).toHaveLength(1);

    // once the gap has passed, the weekly
    expect((await processHoroscopeTick(tickDeps(poster, at(minutes(1) + MIN_THREAD_GAP_MS + minutes(1))))).action).toBe("post");
    expect(rootTexts(posts)).toHaveLength(2);
    expect(rootTexts(posts)[1]).toContain("Weekly");

    // the daily waits another gap...
    expect((await processHoroscopeTick(tickDeps(poster, at(minutes(60))))).action).toBe("wait");
    // ...then goes last
    expect((await processHoroscopeTick(tickDeps(poster, at(minutes(2) + 2 * MIN_THREAD_GAP_MS + minutes(2))))).action).toBe("post");
    expect(rootTexts(posts).map((t) => t.match(/Monthly|Weekly|Daily/)![0])).toEqual(["Monthly", "Weekly", "Daily"]);
    expect(posts).toHaveLength(39);

    // and then it is all quiet
    expect((await processHoroscopeTick(tickDeps(poster, at(hours(4))))).action).toBe("idle");
    expect(posts).toHaveLength(39);
  });

  it("holds the gap after a late catch-up post, measured from when the previous thread actually went out", async () => {
    const { poster, posts } = fakePoster();
    // the bot was down at the phase and comes back two hours later — the monthly goes out then...
    const lateStart = new Date(sevenAm.getTime() + hours(2));
    await processHoroscopeTick(tickDeps(poster, lateStart));
    expect(rootTexts(posts)).toHaveLength(1);

    // ...and the weekly must NOT follow immediately just because its release is long past
    expect((await processHoroscopeTick(tickDeps(poster, new Date(lateStart.getTime() + minutes(5))))).action).toBe("wait");
    expect(rootTexts(posts)).toHaveLength(1);
    expect((await processHoroscopeTick(tickDeps(poster, new Date(lateStart.getTime() + MIN_THREAD_GAP_MS + minutes(1))))).action).toBe("post");
    expect(rootTexts(posts)).toHaveLength(2);
  });

  it("skips (rather than posts stale) the daily when the collision pushes it past its grace window", async () => {
    const { poster, posts } = fakePoster();
    // woke up very late: monthly and weekly still fit their 36h windows, but by the time the
    // gaps are served the daily's 6h window (7:00–13:00) has closed
    const { year, month, day } = pstDateParts(moon);
    const now = new Date(pacific(year, month, day, 13).getTime() - minutes(10));
    await processHoroscopeTick(tickDeps(poster, now)); // monthly at 12:50
    await processHoroscopeTick(tickDeps(poster, new Date(now.getTime() + MIN_THREAD_GAP_MS + minutes(1)))); // weekly at 13:36
    await processHoroscopeTick(tickDeps(poster, new Date(now.getTime() + 2 * MIN_THREAD_GAP_MS + minutes(2)))); // daily is past 13:00 by then
    expect(rootTexts(posts).map((t) => t.match(/Monthly|Weekly|Daily/)![0])).toEqual(["Monthly", "Weekly"]);
  });
});

describe("a mid-thread failure", () => {
  it("never reposts the whole thread: the next tick resumes from the reply that failed", async () => {
    const sevenAm = quietMorning();
    // post #1 = root, #2-#5 = Aries..Cancer, #6 (Leo) fails
    const { poster, posts, failAt } = fakePoster(6);

    await expect(processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + minutes(5))))).rejects.toThrow("simulated Bluesky failure");
    expect(posts).toHaveLength(5);
    const [partial] = await getRecentThreads(pool, new Date(0));
    expect(partial).toMatchObject({ status: "in_progress", repliesDone: 4, leaseUntil: null });
    expect(partial!.root).toEqual({ uri: "at://post/1", cid: "cid1" });

    // Bluesky recovers; the very next tick (no waiting out the gap) finishes the same thread
    failAt.n = undefined;
    const plan = await processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + minutes(10))));
    expect(plan).toMatchObject({ action: "post", resume: true });

    expect(threadsOf(posts)).toHaveLength(1); // one root, ever
    expect(posts).toHaveLength(13);
    expect(posts[5]!.text).toContain("Leo");
    expect(posts[5]!.parent).toEqual(posts[4]!.ref); // continues the chain from Cancer's reply
    expect(posts[5]!.root).toEqual(posts[0]!.ref);
    const signsPosted = posts.slice(1).map((p) => p.text.split("\n")[0]!);
    expect(new Set(signsPosted).size).toBe(12); // no sign twice
    expect((await getRecentThreads(pool, new Date(0)))[0]).toMatchObject({ status: "complete", repliesDone: 12 });
  });

  it("a failure on the root leaves nothing posted and the next tick starts the thread", async () => {
    const sevenAm = quietMorning();
    const { poster, posts, failAt } = fakePoster(1);
    await expect(processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + minutes(5))))).rejects.toThrow();
    expect(posts).toHaveLength(0);

    failAt.n = undefined;
    await processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + minutes(10))));
    expect(posts).toHaveLength(13);
  });

  it("a thread that keeps failing is abandoned once past its grace window, not resumed stale", async () => {
    const sevenAm = quietMorning();
    const { poster, posts, failAt } = fakePoster(4);
    await expect(processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + minutes(5))))).rejects.toThrow();
    failAt.n = undefined;
    const plan = await processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + GRACE_MS.daily + minutes(5))));
    expect(plan.action).toBe("idle");
    expect(posts).toHaveLength(3);
  });
});
