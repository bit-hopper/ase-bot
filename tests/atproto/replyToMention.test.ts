import type { AtpAgent } from "@atproto/api";
import { describe, expect, it } from "vitest";
import { DEFAULT_INDEX_WAIT, replyToMention, waitUntilIndexed } from "../../src/atproto/replyToMention.js";

/** A fake clock: `sleep` advances time instead of waiting, so the tests are instant and exact. */
function fakeClock() {
  let t = 0;
  const sleeps: number[] = [];
  return {
    now: () => t,
    sleep: async (ms: number) => {
      sleeps.push(ms);
      t += ms;
    },
    sleeps,
    at: () => t,
  };
}

const MENTION = { uri: "at://did:plc:author/app.bsky.feed.post/mention1", cid: "cid-mention-1" };

describe("waitUntilIndexed", () => {
  it("waits the floor, then replies after one look when the mention is already visible, plus the settle beat", async () => {
    const clock = fakeClock();
    let lookups = 0;
    const result = await waitUntilIndexed(async () => (lookups++, true), MENTION.uri, {}, clock);
    expect(result).toEqual({ visible: true, waitedMs: DEFAULT_INDEX_WAIT.floorMs + DEFAULT_INDEX_WAIT.settleMs });
    expect(lookups).toBe(1);
    expect(clock.sleeps).toEqual([DEFAULT_INDEX_WAIT.floorMs, DEFAULT_INDEX_WAIT.settleMs]);
  });

  it("never replies before the floor, even if the mention is visible immediately", async () => {
    const clock = fakeClock();
    let sleptBeforeFirstLook = 0;
    await waitUntilIndexed(
      async () => {
        sleptBeforeFirstLook = clock.at();
        return true;
      },
      MENTION.uri,
      { floorMs: 2000 },
      clock,
    );
    expect(sleptBeforeFirstLook).toBe(2000);
  });

  it("keeps polling until the AppView has the mention, then settles and goes", async () => {
    const clock = fakeClock();
    let lookups = 0;
    const result = await waitUntilIndexed(async () => ++lookups >= 4, MENTION.uri, { floorMs: 1000, pollMs: 500, settleMs: 250 }, clock);
    expect(lookups).toBe(4);
    expect(result.visible).toBe(true);
    // floor 1000, then three 500ms polls between four looks, then the 250ms settle
    expect(result.waitedMs).toBe(1000 + 3 * 500 + 250);
  });

  it("gives up after the timeout and reports not-visible, so the caller can reply anyway", async () => {
    const clock = fakeClock();
    let lookups = 0;
    const result = await waitUntilIndexed(async () => (lookups++, false), MENTION.uri, { floorMs: 1000, pollMs: 500, timeoutMs: 5000 }, clock);
    expect(result.visible).toBe(false);
    expect(result.waitedMs).toBeGreaterThanOrEqual(5000);
    expect(result.waitedMs).toBeLessThan(5000 + 500 + 1); // stops on the first look past the timeout, never runs on
    expect(lookups).toBeGreaterThan(1);
  });

  it("treats a failing lookup as 'not visible yet' and keeps trying (a network blip must not drop the reply)", async () => {
    const clock = fakeClock();
    let lookups = 0;
    const result = await waitUntilIndexed(
      async () => {
        if (++lookups < 3) throw new Error("AppView hiccup");
        return true;
      },
      MENTION.uri,
      {},
      clock,
    );
    expect(result.visible).toBe(true);
    expect(lookups).toBe(3);
  });

  it("logs one line saying how long it took, visible or not, so production shows the real AppView lag", async () => {
    const lines: string[] = [];
    await waitUntilIndexed(async () => true, MENTION.uri, {}, { ...fakeClock(), log: (m) => lines.push(m) });
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/visible to the AppView after \d+ms/);

    const slow: string[] = [];
    await waitUntilIndexed(async () => false, MENTION.uri, { timeoutMs: 1000 }, { ...fakeClock(), log: (m) => slow.push(m) });
    expect(slow).toHaveLength(1);
    expect(slow[0]).toMatch(/not visible .* replying anyway/);
  });

  it("the defaults leave room: a real AppView lag of several seconds is covered, and the floor is short", () => {
    expect(DEFAULT_INDEX_WAIT.floorMs).toBeLessThanOrEqual(2000);
    expect(DEFAULT_INDEX_WAIT.timeoutMs).toBeGreaterThanOrEqual(10_000);
  });
});

describe("replyToMention", () => {
  /** An agent whose AppView only 'sees' the mention after `visibleAfterLooks` lookups, and records the order of events. */
  function makeAgent(visibleAfterLooks: number) {
    const events: string[] = [];
    let looks = 0;
    let counter = 0;
    const agent = {
      assertDid: "did:plc:asebot0000000000000000000",
      app: {
        bsky: {
          feed: {
            getPosts: async (params: { uris: string[] }) => {
              looks++;
              events.push(`look#${looks}`);
              return { data: { posts: looks >= visibleAfterLooks ? params.uris.map((uri) => ({ uri })) : [] } };
            },
          },
        },
      },
      com: {
        atproto: {
          repo: {
            createRecord: async (params: { record: { text: string } }) => {
              events.push(`post:${params.record.text}`);
              counter++;
              return { data: { uri: `at://did:plc:asebot/app.bsky.feed.post/r${counter}`, cid: `cid${counter}` } };
            },
          },
        },
      },
    };
    return { agent: agent as unknown as AtpAgent, events };
  }

  it("does not create the reply until the AppView has the mention (the race this fixes)", async () => {
    const { agent, events } = makeAgent(3);
    const posted = await replyToMention(agent, MENTION, ["hello"], {}, fakeClock());
    expect(posted).toHaveLength(1);
    // three looks, and only THEN the reply
    expect(events).toEqual(["look#1", "look#2", "look#3", "post:hello"]);
  });

  it("still replies (and posts the whole thread) when the AppView never shows the mention", async () => {
    const { agent, events } = makeAgent(Number.POSITIVE_INFINITY);
    const posted = await replyToMention(agent, MENTION, ["one", "two"], { timeoutMs: 3000 }, fakeClock());
    expect(posted).toHaveLength(2);
    expect(events.filter((e) => e.startsWith("post:"))).toEqual(["post:one", "post:two"]);
  });

  it("passes the thread root through to the reply when the mention is itself a reply", async () => {
    const created: unknown[] = [];
    const { agent } = makeAgent(1);
    const repo = (agent as unknown as { com: { atproto: { repo: { createRecord: (p: { record: unknown }) => Promise<unknown> } } } }).com.atproto.repo;
    const original = repo.createRecord;
    repo.createRecord = async (p) => {
      created.push(p.record);
      return original(p);
    };
    const root = { uri: "at://did:plc:author/app.bsky.feed.post/root1", cid: "cid-root" };
    await replyToMention(agent, { ...MENTION, root }, ["hi"], {}, fakeClock());
    expect(created[0]).toMatchObject({ reply: { root, parent: MENTION } });
  });

  it("looks the mention up by its URI", async () => {
    let asked: string[] = [];
    const { agent } = makeAgent(1);
    const original = (agent as unknown as { app: { bsky: { feed: { getPosts: (p: { uris: string[] }) => Promise<unknown> } } } }).app.bsky.feed;
    const wrapped = original.getPosts;
    original.getPosts = async (p) => {
      asked = p.uris;
      return wrapped(p);
    };
    await replyToMention(agent, MENTION, ["hi"], {}, fakeClock());
    expect(asked).toEqual([MENTION.uri]);
  });
});
