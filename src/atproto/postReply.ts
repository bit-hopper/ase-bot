import type { AtpAgent } from "@atproto/api";
import type { ReplyThread } from "../output/replyThread.js";

export interface PostRef {
  uri: string;
  cid: string;
}

/** The mention being answered, plus the root of the thread it sits in when it is itself a reply. */
export interface MentionTarget extends PostRef {
  root?: PostRef | undefined;
}

/**
 * §11.3 — posts a ReplyThread as a genuine reply chain: `reply.root` is the root of the thread the mention is in
 * (the mention itself when it is a top-level post, otherwise the mention's own `reply.root`), the same for every
 * post in the thread, while `reply.parent` advances to whichever post came immediately before it.
 *
 * The root must be the REAL thread root. Bluesky checks that a reply's declared root matches its parent's, and
 * hides replies that don't: answering a mention that was itself a reply with `root = the mention` is stored but
 * never renders (found in production, 2026-11-28).
 */
export async function postReplyThread(agent: AtpAgent, mentionPost: MentionTarget, thread: ReplyThread): Promise<PostRef[]> {
  const root: PostRef = mentionPost.root ?? { uri: mentionPost.uri, cid: mentionPost.cid };
  const posted: PostRef[] = [];
  // The first reply's parent is the mention itself; each later reply's parent is the one before it.
  let parent: PostRef = { uri: mentionPost.uri, cid: mentionPost.cid };

  for (const text of thread) {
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

    const ref: PostRef = { uri: result.data.uri, cid: result.data.cid };
    posted.push(ref);
    parent = ref;
  }

  return posted;
}
