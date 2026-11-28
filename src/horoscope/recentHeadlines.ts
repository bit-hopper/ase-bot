import type { ZodiacSign } from "../data/types.js";
import type { Cadence, HeadlineKey, RecentHeadlinesLookup } from "./types.js";

/**
 * In-memory stand-in for the session-3 headline log. Used by tests and by dry-run previews;
 * production will back `RecentHeadlinesLookup` with a Postgres table instead.
 */
export class InMemoryRecentHeadlines implements RecentHeadlinesLookup {
  private readonly history = new Map<string, HeadlineKey[]>();

  private static key(sign: ZodiacSign, cadence: Cadence): string {
    return `${cadence}:${sign}`;
  }

  /** Records a headline as the newest entry for this sign + cadence. */
  record(sign: ZodiacSign, cadence: Cadence, headline: HeadlineKey): void {
    const key = InMemoryRecentHeadlines.key(sign, cadence);
    this.history.set(key, [{ planet: headline.planet, kind: headline.kind }, ...(this.history.get(key) ?? [])]);
  }

  recent(sign: ZodiacSign, cadence: Cadence): readonly HeadlineKey[] {
    return this.history.get(InMemoryRecentHeadlines.key(sign, cadence)) ?? [];
  }
}

/** A lookup with no history — nothing is penalised. */
export const NO_RECENT_HEADLINES: RecentHeadlinesLookup = { recent: () => [] };
