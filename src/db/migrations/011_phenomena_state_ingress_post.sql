-- The ingress post last made for each body (its ref and the sign it announced), so the decan-crossing post that
-- follows a sign change can quote it. A decan crossing registers 0.1 degrees past the boundary but an ingress fires at
-- the boundary itself, so for anything slower than the Moon the two land in different ticks, hours to days apart.
-- Cleared once quoted. All nullable: a row with no pending ingress post has nothing to quote.
ALTER TABLE phenomena_state
  ADD COLUMN ingress_post_uri TEXT,
  ADD COLUMN ingress_post_cid TEXT,
  ADD COLUMN ingress_post_sign TEXT,
  ADD COLUMN ingress_post_at TIMESTAMPTZ;
