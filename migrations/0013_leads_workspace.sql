-- The sales workspace (portal, CRM, Leads). Explained for people and agents in docs/leads-agent.md.
-- Rules in the database: whatever the agent adds starts as "suggested" or "draft"; a known, rejected or blocked company is refused.
-- They stop mistakes. Someone with full access to this database could remove them, so the agent gets its own small address (worker/agent.js).
ALTER TABLE leads ADD COLUMN review TEXT NOT NULL DEFAULT 'suggested' CHECK (review IN ('suggested','approved','rejected'));
ALTER TABLE leads ADD COLUMN added_by TEXT NOT NULL DEFAULT 'agent' CHECK (added_by IN ('agent','admin','website'));
UPDATE leads SET review='approved', added_by='admin';
ALTER TABLE leads ADD COLUMN industry TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN target TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN why TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN obs1 TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN obs1_link TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN obs2 TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN obs2_link TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN score INTEGER NOT NULL DEFAULT 0 CHECK (score BETWEEN 0 AND 5);
ALTER TABLE leads ADD COLUMN sources TEXT NOT NULL DEFAULT ''; -- one address per line
ALTER TABLE leads ADD COLUMN reason TEXT NOT NULL DEFAULT '';  -- why it was rejected
ALTER TABLE leads ADD COLUMN dnc INTEGER NOT NULL DEFAULT 0;   -- do not contact
-- The domain is worked out from the website: "https://www.Acme.com/en?x=1" becomes acme.com. On shared sites (Facebook, LinkedIn…) the page counts.
-- domainOf() in worker/leads.js does the same.
ALTER TABLE leads ADD COLUMN web_a TEXT GENERATED ALWAYS AS (CASE WHEN instr(website,'://')>0 THEN lower(trim(substr(website,instr(website,'://')+3))) ELSE lower(trim(website)) END) VIRTUAL;
ALTER TABLE leads ADD COLUMN web_b TEXT GENERATED ALWAYS AS (substr(web_a,1,min(instr(web_a||'?','?'),instr(web_a||'#','#'))-1)) VIRTUAL;
ALTER TABLE leads ADD COLUMN web_c TEXT GENERATED ALWAYS AS (CASE WHEN substr(web_b,1,4)='www.' THEN substr(web_b,5) ELSE web_b END) VIRTUAL;
ALTER TABLE leads ADD COLUMN web_d TEXT GENERATED ALWAYS AS (substr(web_c,1,min(instr(web_c||'/','/'),instr(web_c||':',':'))-1)) VIRTUAL;
ALTER TABLE leads ADD COLUMN domain TEXT GENERATED ALWAYS AS (CASE WHEN instr(web_d,'.')<2 OR instr(web_d,' ')>0 THEN '' WHEN web_d IN ('facebook.com','m.facebook.com','instagram.com','linkedin.com','tw.linkedin.com','youtube.com','x.com','line.me','page.line.me','linktr.ee','sites.google.com','alibaba.com','1688.com','made-in-china.com','globalsources.com','taiwantrade.com','amazon.com','shopee.tw','shopee.sg') THEN rtrim(web_c,'/') ELSE web_d END) VIRTUAL;
CREATE UNIQUE INDEX IF NOT EXISTS leads_domain ON leads(domain) WHERE domain<>'';
CREATE INDEX IF NOT EXISTS leads_review ON leads(review, state);

-- People at a company. found and found_on say where and when the details were found.
CREATE TABLE IF NOT EXISTS contacts (id TEXT PRIMARY KEY, lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE, created INTEGER NOT NULL DEFAULT (unixepoch()), added_by TEXT NOT NULL DEFAULT 'agent' CHECK (added_by IN ('agent','admin','website')),
  name TEXT NOT NULL DEFAULT '', role TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', link TEXT NOT NULL DEFAULT '', lang TEXT NOT NULL DEFAULT '' CHECK (lang IN ('','en','tw','cn')),
  found TEXT NOT NULL DEFAULT '', found_on TEXT NOT NULL DEFAULT '', bad INTEGER NOT NULL DEFAULT 0, CHECK (name<>'' OR email<>'' OR phone<>''));
CREATE UNIQUE INDEX IF NOT EXISTS contacts_e ON contacts(lead_id, lower(email)) WHERE email<>'';

-- Messages. A text is never changed: every edit is a new version. Only status moves: draft, approved, sent.
CREATE TABLE IF NOT EXISTS drafts (id TEXT PRIMARY KEY, lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE, contact_id TEXT REFERENCES contacts(id) ON DELETE SET NULL, created INTEGER NOT NULL DEFAULT (unixepoch()), added_by TEXT NOT NULL DEFAULT 'agent' CHECK (added_by IN ('agent','admin')),
  lang TEXT NOT NULL CHECK (lang IN ('en','tw','cn')), type TEXT NOT NULL CHECK (type IN ('first','follow','audit','proposal')), subject TEXT NOT NULL, body TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','sent')), decided INTEGER);
CREATE INDEX IF NOT EXISTS drafts_l ON drafts(lead_id, created);

-- One timeline per company. email_in, message (from our website) and line with way 'in' come from them.
CREATE TABLE IF NOT EXISTS activities (id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))), lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE, contact_id TEXT REFERENCES contacts(id) ON DELETE SET NULL, at INTEGER NOT NULL DEFAULT (unixepoch()),
  kind TEXT NOT NULL CHECK (kind IN ('email_out','email_in','message','call','line','meeting','note','change','agent')), way TEXT NOT NULL DEFAULT '' CHECK (way IN ('','in','out')), who TEXT NOT NULL DEFAULT '', text TEXT NOT NULL DEFAULT '', audit INTEGER NOT NULL DEFAULT 0, ref TEXT UNIQUE);
CREATE INDEX IF NOT EXISTS activities_l ON activities(lead_id, at); CREATE INDEX IF NOT EXISTS activities_k ON activities(kind, at);

-- Never suggest or write again. key: a domain, "name:" and a company name, or "mail:" and the SHA-256 of an email address.
CREATE TABLE IF NOT EXISTS blocked (key TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('rejected','dnc','gone')), name TEXT NOT NULL DEFAULT '', reason TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL DEFAULT (unixepoch()));
-- Settings of this page: the monthly goals, and the key of the agent (only as a hash).
CREATE TABLE IF NOT EXISTS crm (key TEXT PRIMARY KEY, value TEXT NOT NULL);
INSERT OR IGNORE INTO crm (key,value) VALUES ('goals','{"contacted":20,"calls":5,"proposals":2,"won":1}');

-- Contact details that were kept with the company move to their own table.
INSERT INTO contacts (id,lead_id,created,added_by,name,email,phone) SELECT lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-8'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6))),id,created,'admin',name,email,contact FROM leads WHERE name<>'' OR email<>'' OR contact<>'';
UPDATE leads SET name='',email='',contact='';

CREATE TRIGGER IF NOT EXISTS leads_agent AFTER INSERT ON leads WHEN NEW.added_by='agent' BEGIN
  SELECT RAISE(ABORT,'must_be_suggested') WHERE NEW.review<>'suggested' OR NEW.state<>'new' OR NEW.client_id IS NOT NULL;
  SELECT RAISE(ABORT,'needs_website') WHERE NEW.domain='';
  SELECT RAISE(ABORT,'blocked_company') WHERE EXISTS (SELECT 1 FROM blocked WHERE key=NEW.domain OR (name<>'' AND lower(trim(name))=lower(trim(NEW.company))));
  SELECT RAISE(ABORT,'known_company') WHERE EXISTS (SELECT 1 FROM leads WHERE id<>NEW.id AND lower(trim(company))=lower(trim(NEW.company)));
  INSERT INTO activities (lead_id,kind,who,text) VALUES (NEW.id,'agent','Agent','Suggested this company');
END;
CREATE TRIGGER IF NOT EXISTS contacts_agent AFTER INSERT ON contacts WHEN NEW.added_by='agent' BEGIN
  SELECT RAISE(ABORT,'needs_found') WHERE NEW.found='' OR NEW.found_on='';
  SELECT RAISE(ABORT,'blocked_company') WHERE EXISTS (SELECT 1 FROM leads WHERE id=NEW.lead_id AND (dnc=1 OR review='rejected'));
  INSERT INTO activities (lead_id,contact_id,kind,who,text) VALUES (NEW.lead_id,NEW.id,'agent','Agent','Added a contact');
END;
CREATE TRIGGER IF NOT EXISTS drafts_agent AFTER INSERT ON drafts WHEN NEW.added_by='agent' BEGIN
  SELECT RAISE(ABORT,'must_be_draft') WHERE NEW.status<>'draft';
  SELECT RAISE(ABORT,'blocked_company') WHERE EXISTS (SELECT 1 FROM leads WHERE id=NEW.lead_id AND (dnc=1 OR review='rejected'));
  INSERT INTO activities (lead_id,contact_id,kind,who,text) VALUES (NEW.lead_id,NEW.contact_id,'agent','Agent','Wrote a draft');
END;
CREATE TRIGGER IF NOT EXISTS drafts_text BEFORE UPDATE OF lang,type,subject,body ON drafts BEGIN SELECT RAISE(ABORT,'add_a_new_version'); END;
CREATE TRIGGER IF NOT EXISTS drafts_sent BEFORE UPDATE OF status ON drafts WHEN OLD.status='sent' BEGIN SELECT RAISE(ABORT,'already_sent'); END;
CREATE TRIGGER IF NOT EXISTS leads_state AFTER UPDATE OF state ON leads WHEN OLD.state<>NEW.state BEGIN
  INSERT INTO activities (lead_id,kind,text) VALUES (NEW.id,'change',OLD.state||' > '||NEW.state);
END;
CREATE TRIGGER IF NOT EXISTS leads_start AFTER INSERT ON leads WHEN NEW.state<>'new' BEGIN
  INSERT INTO activities (lead_id,kind,text) VALUES (NEW.id,'change','new > '||NEW.state);
END;
CREATE TRIGGER IF NOT EXISTS leads_no AFTER UPDATE OF review,dnc ON leads WHEN NEW.review='rejected' OR NEW.dnc=1 BEGIN
  INSERT INTO blocked (key,kind,name,reason) VALUES (CASE WHEN NEW.domain<>'' THEN NEW.domain ELSE 'name:'||lower(trim(NEW.company)) END, CASE WHEN NEW.dnc=1 THEN 'dnc' ELSE 'rejected' END, NEW.company, NEW.reason)
  ON CONFLICT(key) DO UPDATE SET kind=CASE WHEN kind='dnc' THEN 'dnc' ELSE excluded.kind END, name=excluded.name, reason=excluded.reason;
END;
