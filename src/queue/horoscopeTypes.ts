/** No per-job data — every tick works out what is due from "now" and the database. */
export type HoroscopeTickJob = Record<string, never>;
