import { describe, expect, it } from "vitest";
import { postStandalonePost } from "../../src/atproto/postStandalone.js";
import type { AtpAgent } from "@atproto/api";

function makeFakeAgent() {
  const calls: Array<{ record: unknown }> = [];

  const agent = {
    assertDid: "did:plc:asebot0000000000000000000",
    com: {
      atproto: {
        repo: {
          createRecord: async (params: { record: unknown }) => {
            calls.push({ record: params.record });
            return { data: { uri: "at://did:plc:asebot/app.bsky.feed.post/standalone1", cid: "cid-standalone-1" } };
          },
        },
      },
    },
  };

  return { agent: agent as unknown as AtpAgent, calls };
}

describe("postStandalonePost", () => {
  it("posts a top-level record with the given text and no reply field", async () => {
    const { agent, calls } = makeFakeAgent();
    await postStandalonePost(agent, "Mercury turns retrograde in Virgo.");

    expect(calls[0]!.record).toMatchObject({ text: "Mercury turns retrograde in Virgo." });
    expect(calls[0]!.record).not.toHaveProperty("reply");
  });

  it("embeds the quoted post as a record embed, still with no reply field", async () => {
    const { agent, calls } = makeFakeAgent();
    await postStandalonePost(agent, "The Moon leaves the Seven of Wands and enters the Eight of Pentacles. 🔮", {
      uri: "at://did:plc:asebot/app.bsky.feed.post/ingress1",
      cid: "cid-ingress-1",
    });

    expect(calls[0]!.record).toMatchObject({
      embed: { $type: "app.bsky.embed.record", record: { uri: "at://did:plc:asebot/app.bsky.feed.post/ingress1", cid: "cid-ingress-1" } },
    });
    expect(calls[0]!.record).not.toHaveProperty("reply");
  });

  it("has no embed when nothing is quoted", async () => {
    const { agent, calls } = makeFakeAgent();
    await postStandalonePost(agent, "hello");
    expect(calls[0]!.record).not.toHaveProperty("embed");
  });

  it("returns the posted PostRef", async () => {
    const { agent } = makeFakeAgent();
    const ref = await postStandalonePost(agent, "hello");
    expect(ref).toEqual({ uri: "at://did:plc:asebot/app.bsky.feed.post/standalone1", cid: "cid-standalone-1" });
  });
});
