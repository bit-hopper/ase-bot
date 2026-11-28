export interface FacetLike {
  features: Array<{ $type?: string; did?: string }>;
}

export interface StrongRefLike {
  uri?: unknown;
  cid?: unknown;
}

export interface PostRecordLike {
  text: string;
  facets?: FacetLike[];
  /** Present when the post is itself a reply (mentioning the bot partway down a thread). */
  reply?: { root?: StrongRefLike; parent?: StrongRefLike };
}

/**
 * The root of the thread a mention sits in, or null when the mention is a top-level post (then the mention IS
 * the root). A reply's `reply.root` must name the thread's real root, not just the post being answered: Bluesky
 * checks that a reply's declared root matches its parent's, and hides replies that don't, so answering a
 * mention that was itself a reply with `root = the mention` stores fine but never renders.
 */
export function threadRootOf(record: PostRecordLike): { uri: string; cid: string } | null {
  const root = record.reply?.root;
  if (root && typeof root.uri === "string" && typeof root.cid === "string") return { uri: root.uri, cid: root.cid };
  return null;
}

const MENTION_FEATURE_TYPE = "app.bsky.richtext.facet#mention";

/** §11.2 — "Do not parse @asebot as a raw string. Always use facets." */
export function mentionsBotDid(record: PostRecordLike, botDid: string): boolean {
  if (!record.facets) return false;
  return record.facets.some((facet) => facet.features.some((feature) => feature.$type === MENTION_FEATURE_TYPE && feature.did === botDid));
}
