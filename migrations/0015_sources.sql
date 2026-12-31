-- More detail on where visitors come from, and telling people from robots (worker/web.js).
-- human: 1 when someone moved, scrolled, tapped or typed on the page. ref: the exact page that linked here, when the browser says so. camp: utm_campaign of a link of our own.
ALTER TABLE visits ADD COLUMN human INTEGER NOT NULL DEFAULT 0;
ALTER TABLE visits ADD COLUMN ref TEXT NOT NULL DEFAULT '';
ALTER TABLE visits ADD COLUMN camp TEXT NOT NULL DEFAULT '';
ALTER TABLE visits ADD COLUMN city TEXT NOT NULL DEFAULT '';
-- Older visits were not checked. A guess: someone who came through a link or a search, used a phone or opened a second page was a person.
UPDATE visits SET human=1 WHERE date||visitor IN (SELECT date||visitor FROM visits GROUP BY date,visitor HAVING count(*)>1 OR max(entry=1 AND source NOT IN ('','Direct'))=1 OR max(device='Phone or tablet')=1);
