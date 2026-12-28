-- Website statistics. visits: one row for each page seen, without IP address or cookie. visitor is a code that changes every day (worker/web.js).
CREATE TABLE IF NOT EXISTS visits (id INTEGER PRIMARY KEY, date TEXT NOT NULL, visitor TEXT NOT NULL, path TEXT NOT NULL, lang TEXT NOT NULL, entry INTEGER NOT NULL DEFAULT 0, source TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '', device TEXT NOT NULL DEFAULT '');
CREATE INDEX IF NOT EXISTS visits_d ON visits(date, visitor);
-- Google Search Console, per day. dim: total, query, page or country. pos is the average position times the impressions, so that days can be added up.
CREATE TABLE IF NOT EXISTS gsc (date TEXT NOT NULL, dim TEXT NOT NULL, name TEXT NOT NULL, clicks INTEGER NOT NULL, imps INTEGER NOT NULL, pos REAL NOT NULL, PRIMARY KEY (dim, date, name));
CREATE TABLE IF NOT EXISTS web (key TEXT PRIMARY KEY, value TEXT NOT NULL);
