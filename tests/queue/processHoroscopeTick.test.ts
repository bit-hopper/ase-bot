import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { PostRef } from "../../src/atproto/postReply.js";
import { getPool } from "../../src/db/client.js";
import { getRecentThreads } from "../../src/horoscope/horoscopePostedLog.js";
import { findDuePeriods, GRACE_MS } from "../../src/horoscope/periods.js";
import { placeholderComposer } from "../../src/horoscope/placeholderCopy.js";
import { horoscopeComposer } from "../../src/horoscope/composer.js";
import { REPLY_POSTS, type ThreadPoster } from "../../src/horoscope/postThread.js";
import { MIN_THREAD_GAP_MS } from "../../src/horoscope/schedule.js";
import { processHoroscopeTick } from "../../src/queue/processHoroscopeTick.js";
import { claimPhenomenaPost, recordPhenomenaPostRef } from "../../src/phenomena/phenomenaPostedLog.js";
import { pstDateParts, zonedWallTimeToUtc } from "../../src/whimsy/whimsyCadence.js";
import { hours, minutes, morningNewMoon, TEST_FLAGS } from "../horoscope/testMoons.js";

const pool = getPool();

beforeEach(async () => {
  await pool.query("TRUNCATE horoscope_posted_log, horoscope_headline_log, phenomena_posted_log");
});

afterAll(async () => {
  await pool.query("TRUNCATE horoscope_posted_log, horoscope_headline_log, phenomena_posted_log");
  await pool.end();
});

interface Posted {
  kind: "root" | "reply";
  text: string;
  ref: PostRef;
  root?: PostRef;
  parent?: PostRef;
  quote?: PostRef | undefined;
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
    async postRoot(text, quote) {
      const ref = next();
      posts.push({ kind: "root", text, ref, quote });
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

/** A finished thread: the root, then two posts for each of the 12 signs. */
const THREAD_POSTS = 1 + REPLY_POSTS;

describe("a normal morning", () => {
  it("posts the daily as one root + 24 chained reply posts (2 per sign), and marks it complete", async () => {
    const sevenAm = quietMorning();
    const { poster, posts } = fakePoster();

    const plan = await processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + minutes(5))));
    expect(plan.action).toBe("post");

    expect(posts).toHaveLength(THREAD_POSTS);
    expect(posts[0]!.kind).toBe("root");
    expect(posts[0]!.text).toContain("Daily");
    const root = posts[0]!.ref;
    posts.slice(1).forEach((p, i) => {
      expect(p.root).toEqual(root); // every reply points at the thread root
      expect(p.parent).toEqual(posts[i]!.ref); // ...and chains onto the post before it
    });
    expect(posts[1]!.text).toContain("Aries"); // each sign's first post carries its header
    expect(posts[2]!.text).not.toContain("Aries");
    expect(posts[23]!.text).toContain("Pisces");

    const [row] = await getRecentThreads(pool, new Date(0));
    expect(row).toMatchObject({ status: "complete", repliesDone: REPLY_POSTS });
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
    expect(posts).toHaveLength(THREAD_POSTS);
  });

  it("two ticks racing at the same instant post the thread once", async () => {
    const sevenAm = quietMorning();
    const { poster, posts } = fakePoster();
    const now = new Date(sevenAm.getTime() + minutes(5));
    await Promise.all([processHoroscopeTick(tickDeps(poster, now)), processHoroscopeTick(tickDeps(poster, now))]);
    expect(threadsOf(posts)).toHaveLength(1);
    expect(posts).toHaveLength(THREAD_POSTS);
  });
});

describe("late ticks (grace window)", () => {
  it("posts late when the tick that was due was missed, as long as it is inside the grace window", async () => {
    const sevenAm = quietMorning();
    const { poster, posts } = fakePoster();
    const plan = await processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + GRACE_MS.daily - minutes(1))));
    expect(plan.action).toBe("post");
    expect(posts).toHaveLength(THREAD_POSTS);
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
    expect(posts).toHaveLength(3 * THREAD_POSTS);

    // and then it is all quiet
    expect((await processHoroscopeTick(tickDeps(poster, at(hours(4))))).action).toBe("idle");
    expect(posts).toHaveLength(3 * THREAD_POSTS);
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

describe("quoting the moon-phase post", () => {
  const moon = morningNewMoon();
  const phasePost: PostRef = { uri: "at://did:plc:test/app.bsky.feed.post/newmoon", cid: "cid-newmoon" };
  const rootsOf = (posts: Posted[]): Posted[] => threadsOf(posts);
  /** Runs the New Moon morning's three threads, a tick per thread, spaced past the minimum gap. */
  async function runNewMoonMorning(poster: ThreadPoster): Promise<void> {
    for (const offset of [minutes(1), minutes(1) + MIN_THREAD_GAP_MS + minutes(1), minutes(2) + 2 * MIN_THREAD_GAP_MS + minutes(2)]) {
      await processHoroscopeTick(tickDeps(poster, new Date(moon.getTime() + offset)));
    }
  }

  it("the monthly and the weekly quote the New Moon post that opens them; the daily quotes nothing", async () => {
    await claimPhenomenaPost(pool, "new_moon", moon);
    await recordPhenomenaPostRef(pool, "new_moon", moon, phasePost);

    const { poster, posts } = fakePoster();
    await runNewMoonMorning(poster);

    const roots = rootsOf(posts);
    expect(roots.map((r) => r.text.match(/Monthly|Weekly|Daily/)![0])).toEqual(["Monthly", "Weekly", "Daily"]);
    expect(roots.map((r) => r.quote)).toEqual([phasePost, phasePost, undefined]);
  });

  it("goes out as a plain root when no moon-phase post was kept", async () => {
    await claimPhenomenaPost(pool, "new_moon", moon); // claimed, but no ref recorded (job down, or an older row)

    const { poster, posts } = fakePoster();
    await runNewMoonMorning(poster);

    expect(rootsOf(posts)).toHaveLength(3);
    expect(rootsOf(posts).map((r) => r.quote)).toEqual([undefined, undefined, undefined]);
  });

  it("does not quote another phase's post", async () => {
    await claimPhenomenaPost(pool, "full_moon", moon);
    await recordPhenomenaPostRef(pool, "full_moon", moon, phasePost);

    const { poster, posts } = fakePoster();
    await runNewMoonMorning(poster);

    expect(rootsOf(posts).map((r) => r.quote)).toEqual([undefined, undefined, undefined]);
  });

  it("does not re-quote, or lose the quote, when a thread resumes after the root is up", async () => {
    await claimPhenomenaPost(pool, "new_moon", moon);
    await recordPhenomenaPostRef(pool, "new_moon", moon, phasePost);

    const { poster, posts, failAt } = fakePoster(3); // root (post 1) and one reply go up, then post 3 fails
    await expect(processHoroscopeTick(tickDeps(poster, new Date(moon.getTime() + minutes(1))))).rejects.toThrow();
    failAt.n = undefined;
    await processHoroscopeTick(tickDeps(poster, new Date(moon.getTime() + minutes(3))));

    expect(rootsOf(posts)).toHaveLength(1);
    expect(rootsOf(posts)[0]!.quote).toEqual(phasePost);
  });
});

describe("a mid-thread failure", () => {
  it("never reposts the whole thread: a failure at a sign boundary resumes at that sign's first post", async () => {
    const sevenAm = quietMorning();
    // post #1 = root, #2-#7 = Aries, Taurus, Gemini (2 posts each), #8 (Cancer's first post) fails
    const { poster, posts, failAt } = fakePoster(8);

    await expect(processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + minutes(5))))).rejects.toThrow("simulated Bluesky failure");
    expect(posts).toHaveLength(7);
    const [partial] = await getRecentThreads(pool, new Date(0));
    expect(partial).toMatchObject({ status: "in_progress", repliesDone: 6, leaseUntil: null });
    expect(partial!.root).toEqual({ uri: "at://post/1", cid: "cid1" });

    // Bluesky recovers; the very next tick (no waiting out the gap) finishes the same thread
    failAt.n = undefined;
    const plan = await processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + minutes(10))));
    expect(plan).toMatchObject({ action: "post", resume: true });

    expect(threadsOf(posts)).toHaveLength(1); // one root, ever
    expect(posts).toHaveLength(THREAD_POSTS);
    expect(posts[7]!.text).toContain("Cancer");
    expect(posts[7]!.parent).toEqual(posts[6]!.ref); // continues the chain from Gemini's second post
    expect(posts[7]!.root).toEqual(posts[0]!.ref);
    const headers = posts.slice(1).filter((_, i) => i % 2 === 0).map((p) => p.text.split("\n")[0]!);
    expect(new Set(headers).size).toBe(12); // no sign twice
    expect((await getRecentThreads(pool, new Date(0)))[0]).toMatchObject({ status: "complete", repliesDone: REPLY_POSTS });
  });

  it("a failure BETWEEN a sign's two posts resumes at its second post, not its first", async () => {
    const sevenAm = quietMorning();
    // #2-#5 = Aries, Taurus; #6 = Gemini's first post; #7 (Gemini's second post) fails
    const { poster, posts, failAt } = fakePoster(7);

    await expect(processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + minutes(5))))).rejects.toThrow("simulated Bluesky failure");
    expect(posts).toHaveLength(6);
    const [partial] = await getRecentThreads(pool, new Date(0));
    expect(partial).toMatchObject({ status: "in_progress", repliesDone: 5, leaseUntil: null });
    expect(partial!.last).toEqual(posts[5]!.ref);
    // Gemini's headline is only logged once its second post is up, so a resume re-selects against the same history
    const logged = await pool.query<{ sign: string }>("SELECT sign FROM horoscope_headline_log ORDER BY id");
    expect(logged.rows.map((r) => r.sign)).toEqual(["aries", "taurus"]);

    failAt.n = undefined;
    await processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + minutes(10))));
    expect(posts).toHaveLength(THREAD_POSTS);
    expect(posts[6]!.parent).toEqual(posts[5]!.ref); // Gemini's second post chains onto Gemini's first
    expect(posts[6]!.text).not.toContain("Gemini"); // it is the second-post text (no header)
    expect(posts[5]!.text).toContain("Gemini");
    expect(threadsOf(posts)).toHaveLength(1);
    expect((await getRecentThreads(pool, new Date(0)))[0]).toMatchObject({ status: "complete", repliesDone: REPLY_POSTS });
    const all = await pool.query("SELECT COUNT(*)::int AS n FROM horoscope_headline_log");
    expect(all.rows[0].n).toBe(12);
  });

  it("a thread interrupted between a sign's two posts reads exactly like one that was never interrupted (real copy)", async () => {
    const sevenAm = quietMorning();
    const tick = (poster: ThreadPoster, offset: number) =>
      processHoroscopeTick({ ...tickDeps(poster, new Date(sevenAm.getTime() + minutes(offset))), composer: horoscopeComposer });

    const clean = fakePoster();
    await tick(clean.poster, 5);
    expect(clean.posts).toHaveLength(THREAD_POSTS);

    // #9 is Cancer's second post (interrupted between its two posts); #12 is Virgo's first post (interrupted at a sign boundary)
    for (const failOn of [9, 12]) {
      await pool.query("TRUNCATE horoscope_posted_log, horoscope_headline_log, phenomena_posted_log");
      const flaky = fakePoster(failOn);
      await expect(tick(flaky.poster, 5)).rejects.toThrow("simulated Bluesky failure");
      flaky.failAt.n = undefined;
      await tick(flaky.poster, 10);
      expect(flaky.posts.map((p) => p.text), `failed on post #${failOn}`).toEqual(clean.posts.map((p) => p.text));
    }
  }, 60_000);

  it("a failure on the root leaves nothing posted and the next tick starts the thread", async () => {
    const sevenAm = quietMorning();
    const { poster, posts, failAt } = fakePoster(1);
    await expect(processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + minutes(5))))).rejects.toThrow();
    expect(posts).toHaveLength(0);

    failAt.n = undefined;
    await processHoroscopeTick(tickDeps(poster, new Date(sevenAm.getTime() + minutes(10))));
    expect(posts).toHaveLength(THREAD_POSTS);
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
