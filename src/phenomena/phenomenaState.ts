import type pg from "pg";
import { PLANETS, type Planet, type ZodiacSign } from "../data/types.js";
import type { PhenomenaState } from "./detectStationsAndIngresses.js";

/** null means the table is empty — a cold start with no prior state to diff against. */
export async function getPhenomenaState(pool: pg.Pool): Promise<PhenomenaState | null> {
  const result = await pool.query<{ planet: Planet; sign: ZodiacSign; is_retrograde: boolean; decan: number | null }>(
    "SELECT planet, sign, is_retrograde, decan FROM phenomena_state",
  );
  if (result.rows.length === 0) return null;

  // A null decan (a row from before decans were tracked) is left off, so the diff treats it as a first sighting.
  const entries = result.rows.map(
    (row) =>
      [row.planet, { sign: row.sign, isRetrograde: row.is_retrograde, ...(row.decan === null ? {} : { decan: row.decan }) }] as const,
  );
  return Object.fromEntries(entries) as PhenomenaState;
}

/** Upserts all 10 planets' state in one statement. Called every tick regardless of whether any event fired. */
export async function storePhenomenaState(pool: pg.Pool, state: PhenomenaState): Promise<void> {
  const planets = [...PLANETS];
  const signs = planets.map((p) => state[p].sign);
  const retrogrades = planets.map((p) => state[p].isRetrograde);
  const decans = planets.map((p) => state[p].decan ?? null);

  await pool.query(
    `INSERT INTO phenomena_state (planet, sign, is_retrograde, decan)
     SELECT * FROM UNNEST($1::text[], $2::text[], $3::boolean[], $4::smallint[])
     ON CONFLICT (planet) DO UPDATE SET sign = EXCLUDED.sign, is_retrograde = EXCLUDED.is_retrograde,
       decan = EXCLUDED.decan, updated_at = NOW()`,
    [planets, signs, retrogrades, decans],
  );
}
