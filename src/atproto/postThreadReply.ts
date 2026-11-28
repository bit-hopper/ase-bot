import type { AtpAgent } from "@atproto/api";
import type { PostRef } from "./postReply.js";

/**
 * Posts one reply into an existing thread: `reply.root` stays the thread's first post while
 * `reply.parent` is the post immediately before this one. Same record shape as postReplyThread's
 * loop (postReply.ts), but one post at a time — a horoscope thread is posted across separate
 * checkpointed steps so a failure part-way can be resumed rather than restarted.
 */
export async function postThreadReply(agent: AtpAgent, root: PostRef, parent: PostRef, text: string): Promise<PostRef> {
  const result = await agent.com.atproto.repo.createRecord({
    repo: agent.assertDid,
    collection: "app.bsky.feed.post",
    record: {
      $type: "app.bsky.feed.post",
      text,
      reply: { root, parent },
      createdAt: new Date().toISOString(),
    },
  });

  return { uri: result.data.uri, cid: result.data.cid };
}
