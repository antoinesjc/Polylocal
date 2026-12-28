-- The poster of an event, made small in the browser of the admin. events.poster is the time it was saved, 0 = none.
ALTER TABLE events ADD COLUMN poster INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS posters (event_id TEXT PRIMARY KEY REFERENCES events(id) ON DELETE CASCADE, data BLOB NOT NULL);
