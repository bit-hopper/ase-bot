-- The decan (0-35, = floor(longitude / 10)) each body was last registered in, diffed on every phenomena-check
-- tick to detect decan crossings. Nullable on purpose: a row written before this column existed has no decan, and
-- the first tick after deploy treats null as "no crossing" and just seeds it, so deploying fires no false posts.
ALTER TABLE phenomena_state ADD COLUMN decan SMALLINT;
