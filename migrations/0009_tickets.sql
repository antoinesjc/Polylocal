-- Tickets sold on our own website (worker/tickets.js). amount is in cents, also for NT$. refund: 48h, 7d or none.
ALTER TABLE events ADD COLUMN amount INTEGER NOT NULL DEFAULT 0;
ALTER TABLE events ADD COLUMN cur TEXT NOT NULL DEFAULT 'TWD';
ALTER TABLE events ADD COLUMN refund TEXT NOT NULL DEFAULT '48h';
-- One row for each attempt to buy. held = a place is kept while someone pays. A paid order has a row with the same id in seats.
CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, event_id TEXT NOT NULL, created INTEGER NOT NULL, until INTEGER NOT NULL, state TEXT NOT NULL DEFAULT 'held' CHECK (state IN ('held','paid','expired','refunded')), lang TEXT NOT NULL, name TEXT NOT NULL, company TEXT NOT NULL DEFAULT '', email TEXT NOT NULL, amount INTEGER NOT NULL, cur TEXT NOT NULL, session TEXT NOT NULL DEFAULT '', intent TEXT NOT NULL DEFAULT '', paid INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS orders_e ON orders(event_id, state); CREATE INDEX IF NOT EXISTS orders_i ON orders(intent);
