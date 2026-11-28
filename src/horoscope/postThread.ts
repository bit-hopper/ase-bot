import type pg from "pg";
import type { PostRef } from "../atproto/postReply.js";
import { ZODIAC_SIGNS } from "../data/types.js";
import { completeThread, recordReply, saveRoot, type ThreadRow } from "./horoscopePostedLog.js";
import { loadRecentHeadlines } from "./headlineLog.js";
import type { HoroscopeComposer } from "./placeholderCopy.js";
import { selectHoroscope } from "./selectHoroscopes.js";
import { scanWindow } from "./windowScanner.js";

/** The two Bluesky calls a thread needs. Injected so the posting logic is testable without a network. */
export interface ThreadPoster {
  postRoot(text: string): Promise<PostRef>;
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

/**
 * Posts (or finishes) one horoscope thread: a root post, then one reply per sign in zodiac order,
 * each chained to the one before. Progress is checkpointed to the database after *every* post, and
 * the loop starts from `row.repliesDone`, so a failure part-way (the caller releases the lease)
 * is continued by the next attempt — it never reposts the root or a sign that is already up.
 *
 * One narrow window remains: a crash between Bluesky accepting a reply and the checkpoint write
 * would repost that single sign's reply on resume. That is the usual at-least-once edge of any
 * two-system write; the checkpoint immediately follows the post to keep it as small as possible.
 */
export async function postHoroscopeThread(deps: PostThreadDeps, row: ThreadRow): Promise<void> {
  const { pool, poster, composer } = deps;
  const window = { start: row.periodStart, end: row.periodEnd };

  // Scan and history are recomputed on resume. That is safe: the scan is a pure function of the
  // window, and each sign's history only changes when that sign's own reply is recorded.
  const scan = scanWindow(window, deps.calcFlags);
  const recent = await loadRecentHeadlines(pool, row.cadence);

  let root = row.root;
  let parent = row.last;
  if (!root || !parent) {
    root = await poster.postRoot(composer.composeRoot(row.cadence, window));
    await saveRoot(pool, row.id, root, deps.now());
    parent = root;
  }

  for (let i = row.repliesDone; i < ZODIAC_SIGNS.length; i++) {
    const sign = ZODIAC_SIGNS[i]!;
    const selection = selectHoroscope(scan, sign, row.cadence, recent);
    const reply = await poster.postReply(root, parent, composer.composeReply(selection));
    await recordReply(pool, row, reply, sign, { planet: selection.headline.planet, kind: selection.headline.kind }, deps.now());
    parent = reply;
  }

  await completeThread(pool, row.id, deps.now());
}
