// Leads: companies that may become clients. Typed in by hand, or added with one click from a request or an event sign-up.
import { now, uid, Refuse, text, id, one, date, count, mail } from './lib.js';
import { TOPICS } from './events.js';

const STATES = ['new', 'contacted', 'talking', 'proposal', 'won', 'lost'];
const line = (v, max, need) => text(v, max, need).replace(/\s+/g, ' ');
const must = (row) => { if (!row) throw new Refuse('not_found', 404); return row; };
export const leadsState = async (db) => ({ leads: (await db.prepare("SELECT * FROM leads ORDER BY due='', due, changed DESC LIMIT 2000").all()).results });

const FROM = {
  async audit(db, i) { const a = must(await db.prepare('SELECT * FROM audits WHERE id=?').bind(i).first()); return { company: a.company, name: a.name, email: a.email, contact: a.contact, country: a.country, website: a.website, source: 'Free market audit', need: a.product }; },
  async training(db, i) { const a = must(await db.prepare('SELECT * FROM trainings WHERE id=?').bind(i).first()); return { company: a.company, name: a.name, email: a.email, country: a.country, source: 'Training request', need: [TOPICS[a.topic] || a.topic, a.extra].filter(Boolean).join('. ') }; },
  async seat(db, i) { const a = must(await db.prepare('SELECT s.*,e.title_en,e.title_tw,e.title_cn FROM seats s JOIN events e ON e.id=s.event_id WHERE s.id=?').bind(i).first()); return { company: a.company || a.name, name: a.name, email: a.email, source: `Event: ${a.title_en || a.title_tw || a.title_cn}` }; },
};
export const LEADS = {
  async 'lead.save'(db, u, b) {
    const v = { state: one(b.state, STATES), company: line(b.company, 160, true), name: line(b.name, 120), email: b.email ? mail(b.email) : '', contact: line(b.contact, 200), country: line(b.country, 80), website: line(b.website, 300), source: line(b.source, 200), need: text(b.need, 3000), value: b.value === '' || b.value == null ? 0 : count(b.value), next: line(b.next, 300), due: b.due ? date(b.due) : '', notes: text(b.notes, 10000) }, k = Object.keys(v);
    if (b.id) must(await db.prepare(`UPDATE leads SET changed=?,${k.map((x) => `${x}=?`).join(',')} WHERE id=? RETURNING id`).bind(now(), ...Object.values(v), id(b.id)).first());
    else await db.prepare(`INSERT INTO leads (id,created,changed,${k.join(',')}) VALUES (?,?,?,${k.map(() => '?').join(',')})`).bind(uid(), now(), now(), ...Object.values(v)).run();
    return `${v.company}: ${v.state}`;
  },
  async 'lead.state'(db, u, b) { return must(await db.prepare('UPDATE leads SET state=?,changed=? WHERE id=? RETURNING company').bind(one(b.state, STATES), now(), id(b.id)).first()).company; },
  async 'lead.from'(db, u, b) {
    const from = one(b.from, Object.keys(FROM)), i = id(b.id), v = await FROM[from](db, i), k = Object.keys(v);
    const got = await db.prepare(`INSERT INTO leads (id,created,changed,ref,${k.join(',')}) VALUES (?,?,?,?,${k.map(() => '?').join(',')}) ON CONFLICT(ref) DO NOTHING RETURNING id`).bind(uid(), now(), now(), `${from}:${i}`, ...Object.values(v)).first();
    if (!got) throw new Refuse('already_lead', 409);
    return v.company;
  },
  async 'lead.client'(db, u, b) { // the lead said yes: make the client and keep the lead as won
    const l = must(await db.prepare('SELECT * FROM leads WHERE id=?').bind(id(b.id)).first()), c = uid();
    if (l.client_id) throw new Refuse('already_client', 409);
    await db.batch([db.prepare('INSERT INTO clients (id,name,market,lang,goal,created) VALUES (?,?,?,?,?,?)').bind(c, l.company.slice(0, 120), '', 'tw', '', now()), db.prepare("UPDATE leads SET state='won',client_id=?,changed=? WHERE id=?").bind(c, now(), l.id)]);
    return l.company;
  },
  async 'lead.delete'(db, u, b) { return must(await db.prepare('DELETE FROM leads WHERE id=? RETURNING company').bind(id(b.id)).first()).company; },
};
