-- Free market audit requests from the website form. markets, buyers and services are lists of codes (worker/audit.js, OPTIONS).
CREATE TABLE IF NOT EXISTS audits (id TEXT PRIMARY KEY, created INTEGER NOT NULL, state TEXT NOT NULL DEFAULT 'new' CHECK (state IN ('new','doing','done')), lang TEXT NOT NULL CHECK (lang IN ('en','tw','cn')), page TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL, company TEXT NOT NULL, email TEXT NOT NULL, contact TEXT NOT NULL DEFAULT '', call TEXT NOT NULL DEFAULT '', product TEXT NOT NULL, website TEXT NOT NULL DEFAULT '', selling TEXT NOT NULL DEFAULT '', markets TEXT NOT NULL, buyers TEXT NOT NULL DEFAULT '', rivals TEXT NOT NULL DEFAULT '',
  goal TEXT NOT NULL DEFAULT '', services TEXT NOT NULL DEFAULT '', budget TEXT NOT NULL DEFAULT '', start TEXT NOT NULL DEFAULT '', extra TEXT NOT NULL DEFAULT '');
CREATE INDEX IF NOT EXISTS audits_c ON audits(created);
