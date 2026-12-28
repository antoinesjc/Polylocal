-- Every event has its own page: /events/<slug> (worker/eventpage.js). Made from the title when the event is saved for the first time.
ALTER TABLE events ADD COLUMN slug TEXT NOT NULL DEFAULT '';
CREATE UNIQUE INDEX IF NOT EXISTS events_s ON events(slug) WHERE slug<>'';
