import { describe, expect, it } from "vitest";
import { postReplyThread } from "../../src/atproto/postReply.js";
import type { AtpAgent } from "@atproto/api";

function makeFakeAgent() {
  let counter = 0;
  const calls: Array<{ record: unknown }> = [];

  const agent = {
    assertDid: "did:plc:asebot0000000000000000000",
    com: {
      atproto: {
        repo: {
          createRecord: async (params: { record: unknown }) => {
            calls.push({ record: params.record });
            counter++;
            return { data: { uri: `at://did:plc:asebot/app.bsky.feed.post/reply${counter}`, cid: `cid-reply-${counter}` } };
          },
        },
      },
    },
  };

  return { agent: agent as unknown as AtpAgent, calls };
}

const MENTION_POST = { uri: "at://did:plc:author/app.bsky.feed.post/mention1", cid: "cid-mention-1" };

describe("postReplyThread (§11.3)", () => {
  it("posts a single-post thread with root=parent=the mention post", async () => {
    const { agent, calls } = makeFakeAgent();
    const posted = await postReplyThread(agent, MENTION_POST, ["Hello there"]);

    expect(posted).toHaveLength(1);
    expect(calls[0]!.record).toMatchObject({
      text: "Hello there",
      reply: { root: MENTION_POST, parent: MENTION_POST },
    });
  });

  it("chains a multi-post thread: root stays fixed, parent advances each post", async () => {
    const { agent, calls } = makeFakeAgent();
    const posted = await postReplyThread(agent, MENTION_POST, ["Post 1", "Post 2", "Post 3"]);

    expect(posted).toHaveLength(3);

    expect(calls[0]!.record).toMatchObject({ text: "Post 1", reply: { root: MENTION_POST, parent: MENTION_POST } });
    expect(calls[1]!.record).toMatchObject({ text: "Post 2", reply: { root: MENTION_POST, parent: posted[0] } });
    expect(calls[2]!.record).toMatchObject({ text: "Post 3", reply: { root: MENTION_POST, parent: posted[1] } });
  });

  // The production bug (2026-11-28): a mention that is itself a reply must be answered with the thread's REAL root.
  // With root = the mention, Bluesky stores the reply but hides it, because the declared root doesn't match the parent's.
  const THREAD_ROOT = { uri: "at://did:plc:author/app.bsky.feed.post/threadroot", cid: "cid-thread-root" };

  it("when the mention is itself a reply, every post declares the thread's root, while the first parent is the mention", async () => {
    const { agent, calls } = makeFakeAgent();
    const posted = await postReplyThread(agent, { ...MENTION_POST, root: THREAD_ROOT }, ["Post 1", "Post 2"]);

    expect(calls[0]!.record).toMatchObject({ text: "Post 1", reply: { root: THREAD_ROOT, parent: MENTION_POST } });
    expect(calls[1]!.record).toMatchObject({ text: "Post 2", reply: { root: THREAD_ROOT, parent: posted[0] } });
    // ...and never the mention itself as root
    for (const call of calls) {
      expect((call.record as { reply: { root: { uri: string } } }).reply.root.uri).not.toBe(MENTION_POST.uri);
    }
  });

  it("the parent is exactly the mention's uri and cid, without the root field leaking into it", async () => {
    const { agent, calls } = makeFakeAgent();
    await postReplyThread(agent, { ...MENTION_POST, root: THREAD_ROOT }, ["Hi"]);
    const reply = (calls[0]!.record as { reply: { root: object; parent: object } }).reply;
    expect(reply.parent).toEqual(MENTION_POST);
    expect(reply.root).toEqual(THREAD_ROOT);
  });

  it("a top-level mention (no root) is still its own root", async () => {
    const { agent, calls } = makeFakeAgent();
    await postReplyThread(agent, { ...MENTION_POST, root: undefined }, ["Hi"]);
    expect(calls[0]!.record).toMatchObject({ reply: { root: MENTION_POST, parent: MENTION_POST } });
  });

  it("returns the posted refs in order", async () => {
    const { agent } = makeFakeAgent();
    const posted = await postReplyThread(agent, MENTION_POST, ["a", "b"]);
    expect(posted[0]!.uri).toContain("reply1");
    expect(posted[1]!.uri).toContain("reply2");
  });
});
