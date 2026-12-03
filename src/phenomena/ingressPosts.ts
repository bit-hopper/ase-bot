import type pg from "pg";
import type { PostRef } from "../atproto/postReply.js";
import type { Planet, ZodiacSign } from "../data/types.js";

/**
 * An ingress post that hasn't been quoted yet is dropped after this long. It only guards against a stale ref (say, a
 * body that entered a sign, never registered its decan crossing, and much later enters the same sign again); a normal
 * wait is the time the body takes to get 0.1 degrees past the line, which is days for Saturn and about 10 days for
 * Neptune.
 */
export const INGRESS_POST_MAX_AGE_DAYS = 30;

/** Remembers the ingress post just made for `planet`, replacing any earlier unquoted one. */
export async function recordIngressPost(pool: pg.Pool, planet: Planet, toSign: ZodiacSign, ref: PostRef, now: Date): Promise<void> {
  await pool.query(
    `UPDATE phenomena_state SET ingress_post_uri = $2, ingress_post_cid = $3, ingress_post_sign = $4, ingress_post_at = $5
     WHERE planet = $1`,
    [planet, ref.uri, ref.cid, toSign, now.toISOString()],
  );
}

/**
 * The remembered ingress post for `planet` if it announced `sign` and is recent enough, cleared as it is returned so
 * it is quoted once. Matching on the sign keeps a decan post from quoting the ingress of some other sign change.
 */
export async function takeIngressPost(pool: pg.Pool, planet: Planet, sign: ZodiacSign, now: Date): Promise<PostRef | undefined> {
  const found = await pool.query<{ uri: string; cid: string }>(
    `SELECT ingress_post_uri AS uri, ingress_post_cid AS cid FROM phenomena_state
     WHERE planet = $1 AND ingress_post_sign = $2 AND ingress_post_at > $3::timestamptz - make_interval(days => $4)`,
    [planet, sign, now.toISOString(), INGRESS_POST_MAX_AGE_DAYS],
  );
  const row = found.rows[0];
  if (!row) return undefined;

  await pool.query(
    `UPDATE phenomena_state SET ingress_post_uri = NULL, ingress_post_cid = NULL, ingress_post_sign = NULL, ingress_post_at = NULL
     WHERE planet = $1`,
    [planet],
  );
  return { uri: row.uri, cid: row.cid };
}
