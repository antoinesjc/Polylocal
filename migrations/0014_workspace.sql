-- The client workspace (portal, Projects): richer tasks, mind maps, results towards a goal, reports built from blocks, messages, files.
-- Server: worker/projects.js. Clients read only what is marked as shared, and never another company.
ALTER TABLE clients ADD COLUMN state TEXT NOT NULL DEFAULT 'active' CHECK (state IN ('active','paused','done'));
ALTER TABLE steps ADD COLUMN done_at INTEGER;
-- whose = client: something the client has to do. shared = the client sees the name, dates and status, not the description.
ALTER TABLE tasks ADD COLUMN step_id TEXT REFERENCES steps(id) ON DELETE SET NULL;
ALTER TABLE tasks ADD COLUMN start TEXT NOT NULL DEFAULT '';
ALTER TABLE tasks ADD COLUMN top INTEGER NOT NULL DEFAULT 0;
ALTER TABLE tasks ADD COLUMN whose TEXT NOT NULL DEFAULT 'team' CHECK (whose IN ('team','client'));
ALTER TABLE tasks ADD COLUMN shared INTEGER NOT NULL DEFAULT 0;
ALTER TABLE tasks ADD COLUMN checks TEXT NOT NULL DEFAULT '[]'; -- [{"t":"text","d":0}]
ALTER TABLE tasks ADD COLUMN every TEXT NOT NULL DEFAULT '' CHECK (every IN ('','week','month'));
ALTER TABLE tasks ADD COLUMN done_at INTEGER;
ALTER TABLE updates ADD COLUMN mood TEXT NOT NULL DEFAULT '' CHECK (mood IN ('','good','warn','bad'));
-- Reports are written in the portal. blocks: see clean() in worker/projects.js. Old reports are published.
ALTER TABLE reports ADD COLUMN blocks TEXT NOT NULL DEFAULT '[]';
ALTER TABLE reports ADD COLUMN state TEXT NOT NULL DEFAULT 'published' CHECK (state IN ('draft','published'));
ALTER TABLE reports ADD COLUMN since TEXT NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS maps (id TEXT PRIMARY KEY, client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE, name TEXT NOT NULL, data TEXT NOT NULL, shared INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, changed INTEGER NOT NULL);
-- What is measured. last: the newest number counts (tickets sold so far). sum: the numbers are added up (visits per week).
CREATE TABLE IF NOT EXISTS metrics (id TEXT PRIMARY KEY, client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE, name TEXT NOT NULL, unit TEXT NOT NULL DEFAULT '', target REAL NOT NULL DEFAULT 0, kind TEXT NOT NULL DEFAULT 'last' CHECK (kind IN ('last','sum')), main INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS points (metric_id TEXT NOT NULL REFERENCES metrics(id) ON DELETE CASCADE, date TEXT NOT NULL, value REAL NOT NULL, PRIMARY KEY (metric_id, date));
CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE, task_id TEXT REFERENCES tasks(id) ON DELETE SET NULL, by_name TEXT NOT NULL, ours INTEGER NOT NULL, text TEXT NOT NULL, at INTEGER NOT NULL, seen INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS messages_c ON messages(client_id, at);
CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE, name TEXT NOT NULL, url TEXT NOT NULL, shared INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS images (id TEXT PRIMARY KEY, client_id TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE, data BLOB NOT NULL, created INTEGER NOT NULL);
