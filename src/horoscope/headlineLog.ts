import type pg from "pg";
import type { Planet, ZodiacSign } from "../data/types.js";
import { REPEAT_LOOKBACK } from "./ranking.js";
import type { Cadence, CandidateKind, HeadlineKey, RecentHeadlinesLookup } from "./types.js";

/** A snapshot of each sign's most recent headlines for one cadence, loaded up front so selection stays pure. */
class LoadedRecentHeadlines implements RecentHeadlinesLookup {
  constructor(
    private readonly cadence: Cadence,
    private readonly bySign: ReadonlyMap<ZodiacSign, readonly HeadlineKey[]>,
  ) {}

  recent(sign: ZodiacSign, cadence: Cadence): readonly HeadlineKey[] {
    // A snapshot is for one cadence; asking about another is a caller bug, not "no history".
    if (cadence !== this.cadence) throw new Error(`Headline history was loaded for ${this.cadence}, not ${cadence}`);
    return this.bySign.get(sign) ?? [];
  }
}

/**
 * The real backing for RecentHeadlinesLookup: each sign's last REPEAT_LOOKBACK (3) headlines for
 * this cadence, newest first, from horoscope_headline_log. Written by recordReply() as each sign's
 * reply goes out, so a half-finished thread already counts the signs it has posted.
 */
export async function loadRecentHeadlines(pool: pg.Pool, cadence: Cadence): Promise<RecentHeadlinesLookup> {
  const result = await pool.query<{ sign: ZodiacSign; planet: Planet; kind: CandidateKind }>(
    `SELECT sign, planet, kind FROM (
       SELECT sign, planet, kind, id, ROW_NUMBER() OVER (PARTITION BY sign ORDER BY id DESC) AS rn
         FROM horoscope_headline_log
        WHERE cadence = $1
     ) ranked
     WHERE rn <= $2
     ORDER BY sign, rn`,
    [cadence, REPEAT_LOOKBACK],
  );

  const bySign = new Map<ZodiacSign, HeadlineKey[]>();
  for (const row of result.rows) {
    const list = bySign.get(row.sign) ?? [];
    list.push({ planet: row.planet, kind: row.kind });
    bySign.set(row.sign, list);
  }
  return new LoadedRecentHeadlines(cadence, bySign);
}
