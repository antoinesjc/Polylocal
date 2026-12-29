-- Freelancers who filled in the form on /work-with-us, or were typed in by hand. pool = in our database, no = not a fit.
-- Deleted two years after the last change (worker/talent.js), as the privacy policy promises.
CREATE TABLE IF NOT EXISTS talent (id TEXT PRIMARY KEY, created INTEGER NOT NULL, changed INTEGER NOT NULL, lang TEXT NOT NULL DEFAULT 'en', country TEXT NOT NULL DEFAULT '', state TEXT NOT NULL DEFAULT 'new' CHECK (state IN ('new','pool','no')),
  name TEXT NOT NULL, email TEXT NOT NULL, base TEXT NOT NULL DEFAULT '', markets TEXT NOT NULL DEFAULT '', languages TEXT NOT NULL DEFAULT '', skills TEXT NOT NULL DEFAULT '', link TEXT NOT NULL DEFAULT '', rate TEXT NOT NULL DEFAULT '', about TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '');
CREATE INDEX IF NOT EXISTS talent_c ON talent(created);
