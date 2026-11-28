/**
 * One authored (planet × event kind) pair for the horoscope reply assembler (spec §16, session 7).
 *
 *  - `headline`   — the second-person advice sentence that follows the full event frame
 *                   ("Today, Mercury turns retrograde in Gemini, your house of conversation. <headline>").
 *  - `supporting` — a shorter, lighter companion that follows the short "Meanwhile, …" frame
 *                   ("Meanwhile, Venus enters Leo. <supporting>").
 *
 * Both are written to be **combinable**: they never name a sign, a house, a time ("today",
 * "this week") or the cadence — the frame owns all of that — so one line serves all 12 signs,
 * all 12 houses and all 3 cadences, and reads the same whether the planet is the sign's
 * "your ruling planet" or not.
 */
export interface AdviceLine {
  headline: string;
  supporting: string;
}
