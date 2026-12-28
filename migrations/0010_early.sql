-- Early bird: a lower price up to and including a day (Taipei time). ask: a box people can tick when they sign up, for example "I want to present".
ALTER TABLE events ADD COLUMN early INTEGER NOT NULL DEFAULT 0;
ALTER TABLE events ADD COLUMN early_to TEXT NOT NULL DEFAULT '';
ALTER TABLE events ADD COLUMN ask TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN ask INTEGER NOT NULL DEFAULT 0;
ALTER TABLE seats ADD COLUMN ask INTEGER NOT NULL DEFAULT 0;
-- The column speak only accepts zh, en and both. Any other language stands here and wins (worker/events.js, talk).
ALTER TABLE events ADD COLUMN talk TEXT NOT NULL DEFAULT '';
