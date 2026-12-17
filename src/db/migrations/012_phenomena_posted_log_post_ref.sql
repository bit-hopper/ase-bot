-- The ref of the post made for each logged phenomenon, so a weekly or monthly horoscope thread, which opens on a
-- principal moon phase, can quote that phase's post as its root. Nullable: older rows, and a phenomenon whose post
-- returned no ref, have nothing to quote (the thread then goes out as a plain root).
ALTER TABLE phenomena_posted_log
  ADD COLUMN post_uri TEXT,
  ADD COLUMN post_cid TEXT;
