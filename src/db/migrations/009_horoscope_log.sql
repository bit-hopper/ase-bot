-- Horoscope threads (spec §16, session 3).
--
-- horoscope_posted_log: one row per (cadence, period) thread. Inserted BEFORE the first post
-- (claim-before-post, like phenomena_posted_log), then updated as the thread progresses, so a
-- mid-thread failure leaves a resumable row instead of either a lost period or a reposted thread.
-- period_key is a human-readable label ('2026-12-01' for daily, 'new_moon@2026-12-20' for
-- weekly/monthly); period_start is the real instant and is what "same period" is judged on,
-- because exact-phase searches resolve to ~1 minute and can disagree about which UTC date a phase
-- near midnight falls on (see horoscopePostedLog.ts).
CREATE TABLE horoscope_posted_log (
  id            SERIAL PRIMARY KEY,
  cadence       TEXT NOT NULL CHECK (cadence IN ('daily', 'weekly', 'monthly')),
  period_key    TEXT NOT NULL,
  period_start  TIMESTAMPTZ NOT NULL,
  period_end    TIMESTAMPTZ NOT NULL,
  status        TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'complete')),
  -- Thread progress: the root post, how many of the 12 sign replies are up, and the newest post in
  -- the chain (the parent for the next reply).
  root_uri      TEXT,
  root_cid      TEXT,
  replies_done  INTEGER NOT NULL DEFAULT 0,
  last_uri      TEXT,
  last_cid      TEXT,
  -- A worker holds the thread until lease_until, so an overlapping worker (e.g. an old process
  -- still shutting down) can't post the same replies twice. Released on failure; expires on a crash.
  lease_until   TIMESTAMPTZ,
  claimed_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Bumped on every progress write. The scheduler's minimum gap between threads is measured from
  -- the newest updated_at across all rows, which is what makes it survive a restart.
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at  TIMESTAMPTZ,
  UNIQUE (cadence, period_key)
);

CREATE INDEX horoscope_posted_log_start_idx ON horoscope_posted_log (cadence, period_start);

-- horoscope_headline_log: the headline each sign got in each posted thread. The real backing for
-- RecentHeadlinesLookup (the ×0.5 repeat penalty reads each sign's last 3 for the same cadence).
-- UNIQUE per (cadence, period_key, sign) so a resumed thread can't log a sign twice.
CREATE TABLE horoscope_headline_log (
  id          SERIAL PRIMARY KEY,
  cadence     TEXT NOT NULL CHECK (cadence IN ('daily', 'weekly', 'monthly')),
  period_key  TEXT NOT NULL,
  sign        TEXT NOT NULL,
  planet      TEXT NOT NULL,
  kind        TEXT NOT NULL,
  posted_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (cadence, period_key, sign)
);

CREATE INDEX horoscope_headline_log_recent_idx ON horoscope_headline_log (cadence, sign, id DESC);
