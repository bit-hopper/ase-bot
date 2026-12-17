import type pg from "pg";
import type { PostRef } from "../atproto/postReply.js";
import { ZODIAC_SIGNS } from "../data/types.js";
import type { HoroscopeComposer } from "./composer.js";
import { POSTS_PER_SIGN } from "./copy/assemble.js";
import { completeThread, recordReply, saveRoot, type ThreadRow } from "./horoscopePostedLog.js";
import { findMoonPhasePost } from "../phenomena/phenomenaPostedLog.js";
import { loadRecentHeadlines } from "./headlineLog.js";
import { lunarPhaseOfPeriodKey } from "./periods.js";
import { selectHoroscope } from "./selectHoroscopes.js";
import { scanWindow } from "./windowScanner.js";

/** The two Bluesky calls a thread needs. Injected so the posting logic is testable without a network. */
export interface ThreadPoster {
  /** With `quote`, the root embeds that post as a quote post. */
  postRoot(text: string, quote?: PostRef): Promise<PostRef>;
  postReply(root: PostRef, parent: PostRef, text: string): Promise<PostRef>;
}

export interface PostThreadDeps {
  pool: pg.Pool;
  poster: ThreadPoster;
  composer: HoroscopeComposer;
  now: () => Date;
  /** Ephemeris flags for the window scan; undefined = production defaults. */
  calcFlags?: number | undefined;
}

/** Reply posts in a finished thread: two per sign. A whole thread is this plus the root. */
export const REPLY_POSTS = ZODIAC_SIGNS.length * POSTS_PER_SIGN;

/**
 * Posts (or finishes) one horoscope thread: a root post, then two reply posts per sign in zodiac order,
 * each chained to the one before. Progress is checkpointed to the database after *every* post, and
 * `row.repliesDone` counts reply *posts* (0-24), not signs: sign = floor(n / 2), part = n % 2. A failure
 * part-way (the caller releases the lease) is continued by the next attempt at exactly the next post, even
 * between a sign's two posts; it never reposts the root or a post already up.
 *
 * A sign's headline is logged with that sign's LAST post, not its first. The repeat penalty reads the log,
 * so logging after post 1 would let a resumed attempt re-select the sign against a history that now
 * contains its own just-posted headline, and the cards in post 2 could then disagree with post 1.
 *
 * One narrow window remains: a crash between Bluesky accepting a post and the checkpoint write would
 * repost that single post on resume. That is the usual at-least-once edge of any two-system write; the
 * checkpoint immediately follows the post to keep it as small as possible.
 */
export async function postHoroscopeThread(deps: PostThreadDeps, row: ThreadRow): Promise<void> {
  const { pool, poster, composer } = deps;
  const window = { start: row.periodStart, end: row.periodEnd };

  // Scan and history are recomputed on resume. That is safe: the scan is a pure function of the
  // window, and each sign's history only changes when that sign's own reply is complete.
  const scan = scanWindow(window, deps.calcFlags);
  const recent = await loadRecentHeadlines(pool, row.cadence);

  let root = row.root;
  let parent = row.last;
  if (!root || !parent) {
    // A weekly or monthly opens on a principal phase, and the phenomena job posts that phase: quote it. With no such
    // post (the job was down, or the ref wasn't kept) the root simply goes out plain. A daily has no phase to quote.
    const phase = row.cadence === "daily" ? undefined : lunarPhaseOfPeriodKey(row.periodKey);
    const phasePost = phase ? await findMoonPhasePost(pool, phase, row.periodStart) : undefined;
    root = await poster.postRoot(composer.composeRoot(row.cadence, window, scan.startPositions), phasePost);
    await saveRoot(pool, row.id, root, deps.now());
    parent = root;
  }

  for (let signIndex = Math.floor(row.repliesDone / POSTS_PER_SIGN); signIndex < ZODIAC_SIGNS.length; signIndex++) {
    const sign = ZODIAC_SIGNS[signIndex]!;
    const selection = selectHoroscope(scan, sign, row.cadence, recent);
    const texts = composer.composeReply(selection, row.periodKey);
    if (texts.length !== POSTS_PER_SIGN) throw new Error(`Composer returned ${texts.length} posts for ${sign}; expected ${POSTS_PER_SIGN}`);

    // Only the sign we resumed in starts part-way; every later sign starts at its first post.
    const firstPart = Math.max(0, row.repliesDone - signIndex * POSTS_PER_SIGN);
    for (let part = firstPart; part < POSTS_PER_SIGN; part++) {
      const reply = await poster.postReply(root, parent, texts[part]!);
      const headline = part === POSTS_PER_SIGN - 1 ? { planet: selection.headline.planet, kind: selection.headline.kind } : null;
      await recordReply(pool, row, reply, sign, headline, deps.now());
      parent = reply;
    }
  }

  await completeThread(pool, row.id, deps.now());
}
