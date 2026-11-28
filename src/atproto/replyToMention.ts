import type { AtpAgent } from "@atproto/api";
import type { ReplyThread } from "../output/replyThread.js";
import { postReplyThread, type MentionTarget, type PostRef } from "./postReply.js";

/**
 * Why this exists: the bot hears about a mention on the firehose the instant it is written, and a simple
 * command ("help") is answered in milliseconds. Bluesky's AppView (what bsky.app and the mobile apps read)
 * indexes posts a moment later, from a different pipeline. A reply created before the AppView knows its parent
 * is stored fine on the PDS but is orphaned in the AppView: it does not render under the mention, and it is not
 * back-filled later. The fix is to hold the reply until the AppView can actually see the mention.
 *
 * Not a bare sleep: a fixed delay is either too short on a slow moment or needlessly slow every other time.
 * Instead: a short minimum delay, then poll the AppView for the mention until it appears, then a brief settle.
 * If it never appears within the timeout we reply anyway: answering late-and-maybe-orphaned beats not answering.
 */
export interface IndexWaitOptions {
  /** Always wait at least this long before the first look (the common case is already ready by then). */
  floorMs?: number;
  /** How often to look while the mention is not yet visible. */
  pollMs?: number;
  /** Give up waiting (and reply anyway) after this long in total. */
  timeoutMs?: number;
  /** Extra beat once the mention is visible, so the reply lands clearly after it. */
  settleMs?: number;
}

export const DEFAULT_INDEX_WAIT: Required<IndexWaitOptions> = { floorMs: 1500, pollMs: 500, timeoutMs: 15_000, settleMs: 500 };

export interface IndexWaitResult {
  /** True when the AppView returned the mention; false when we timed out and are replying anyway. */
  visible: boolean;
  /** How long we waited in total, in ms. */
  waitedMs: number;
}

/** Whether the AppView can see this post yet. May throw (a blip counts as "not yet"). */
export type IsPostIndexed = (uri: string) => Promise<boolean>;

export interface IndexWaitDeps {
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
  /** Called with a one-line summary, so production logs show how long the AppView really takes. */
  log?: (message: string) => void;
}

const realSleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** Resolves once the AppView can see `uri` (plus the floor and settle delays), or after the timeout. */
export async function waitUntilIndexed(
  isIndexed: IsPostIndexed,
  uri: string,
  options: IndexWaitOptions = {},
  deps: IndexWaitDeps = {},
): Promise<IndexWaitResult> {
  const { floorMs, pollMs, timeoutMs, settleMs } = { ...DEFAULT_INDEX_WAIT, ...options };
  const sleep = deps.sleep ?? realSleep;
  const now = deps.now ?? Date.now;
  const started = now();
  const waited = (): number => now() - started;

  await sleep(floorMs);

  for (;;) {
    let visible = false;
    try {
      visible = await isIndexed(uri);
    } catch {
      // a lookup blip is "not visible yet", not a failure: keep polling until the timeout
    }
    if (visible) {
      await sleep(settleMs);
      const result = { visible: true, waitedMs: waited() };
      deps.log?.(`Mention ${uri} visible to the AppView after ${result.waitedMs}ms; replying.`);
      return result;
    }
    if (waited() >= timeoutMs) {
      const result = { visible: false, waitedMs: waited() };
      deps.log?.(`Mention ${uri} still not visible to the AppView after ${result.waitedMs}ms; replying anyway.`);
      return result;
    }
    await sleep(pollMs);
  }
}

/** The production lookup: asks the AppView (through the bot's own session) whether it has the post. */
export function appViewLookup(agent: AtpAgent): IsPostIndexed {
  return async (uri) => {
    const response = await agent.app.bsky.feed.getPosts({ uris: [uri] });
    return response.data.posts.length > 0;
  };
}

/** Replies to a mention once the AppView can see it (see the top of this file), then posts the whole thread. */
export async function replyToMention(
  agent: AtpAgent,
  mentionPost: MentionTarget,
  thread: ReplyThread,
  options: IndexWaitOptions = {},
  deps: IndexWaitDeps = {},
): Promise<PostRef[]> {
  await waitUntilIndexed(appViewLookup(agent), mentionPost.uri, options, deps);
  return postReplyThread(agent, mentionPost, thread);
}
