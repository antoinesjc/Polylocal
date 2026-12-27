-- Which part of the business a movement belongs to: mz, pl, cs, bti, sz, or co for what everyone shares. Empty = follows the account it came from.
ALTER TABLE money ADD COLUMN project TEXT NOT NULL DEFAULT '';
