// Events and workshops: the list on /events, seats people reserve there, and requests for a training at a company's office.
import { LANGS, now, uid, reply, Refuse, text, id, one, date, count, link, mail } from './lib.js';
import { CURS, REFUNDS, price, costs, ready, problem } from './tickets.js';

export const TAG = { en: 'en', 'zh-TW': 'tw', 'zh-CN': 'cn' };
export const TOPICS = { found: 'SEO and AI search', social: 'Social media for education', email: 'Newsletters and email marketing', families: 'Understanding learners and parents abroad', own: 'Something else' };
export const topicName = (x) => TOPICS[x] || { linkedin: 'LinkedIn for export sales teams', buyers: 'Understanding European buyers' }[x] || x; // the last two were offered until 30 Dec 2026
export const SPEAK = { zh: 'Mandarin', en: 'English', both: 'Mandarin and English' };
const TALK = [...Object.keys(SPEAK), 'es']; // the language of an event; trainings are not given in Spanish
const PER_HOUR = 5, ALERTS_PER_DAY = 40;
const line = (v, max, need) => text(v, max, need).replace(/\s+/g, ' ');
const yesterday = () => new Date(Date.now() - 86400e3).toISOString().slice(0, 10); // an event stays visible for the whole day, in every time zone

// Reads a form sent by our own pages. Gives back the answers, or a finished reply when something is wrong.
export async function open(request, url, max) {
  if (request.headers.get('origin') !== url.origin) return [null, reply({ ok: false }, 403)];
  const raw = await request.text(); let d; try { d = raw.length < max && JSON.parse(raw); } catch { d = null; }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return [null, reply({ ok: false }, 400)];
  return d.trap ? [null, reply({ ok: true })] : [d, null];
}
export async function slow(db, request) { // counts every try, also the refused ones
  const ip = `form:${request.headers.get('cf-connecting-ip') || 'local'}`, t = now();
  const n = (await db.prepare('SELECT count(*) n FROM signups WHERE ip=? AND at>?').bind(ip, t - 3600).first()).n;
  if (n >= PER_HOUR) return true;
  await db.batch([db.prepare('INSERT INTO signups (ip,at) VALUES (?,?)').bind(ip, t), db.prepare('DELETE FROM signups WHERE at<?').bind(t - 86400)]);
  return false;
}
export function tell(env, ctx, url, send, subject, lines) {
  ctx.waitUntil((async () => {
    const db = env.PORTAL, n = (await db.prepare("SELECT (SELECT count(*) FROM seats WHERE created>?1)+(SELECT count(*) FROM trainings WHERE created>?1)+(SELECT count(*) FROM talent WHERE created>?1)+(SELECT count(*) FROM leads WHERE created>?1 AND ref LIKE 'contact:%') n").bind(now() - 86400).first()).n;
    if (n > ALERTS_PER_DAY) return;
    for (const a of (await db.prepare("SELECT email FROM users WHERE role='admin' AND active=1").all()).results) await send(env, a.email, subject, lines, ['Open the portal', `${url.origin}/portal`]);
  })().catch((e) => console.error('events: alert not sent', e?.message)));
}
export const safely = async (fn) => { try { return await fn(); } catch (e) { if (e instanceof Refuse) return reply({ ok: false, error: e.code }, e.status); throw e; } };

// ---------- website ----------
export async function listEvents(env, url) {
  const l = Object.hasOwn(TAG, url.searchParams.get('lang')) ? TAG[url.searchParams.get('lang')] : 'en';
  // shown: 0 hidden, 1 on the website, 2 only for people who have the link (/events?event=…). Places kept for someone who is paying count as taken.
  const rows = (await env.PORTAL.prepare("SELECT e.*,(SELECT count(*) FROM seats s WHERE s.event_id=e.id)+(SELECT count(*) FROM orders o WHERE o.event_id=e.id AND o.state='held' AND o.until>?1) taken FROM events e WHERE (e.shown=1 OR (e.shown=2 AND e.id=?2)) AND e.date>=?3 ORDER BY e.date,e.starts LIMIT 40").bind(now(), url.searchParams.get('event') || '', yesterday()).all()).results;
  return reply({ events: await Promise.all(rows.map((e) => forPublic(env, e, l, e.taken))) });
}
// What visitors may know about an event. l is en, tw or cn.
export async function forPublic(env, e, l, taken) {
  const say = (k) => e[`${k}_${l}`] || (l === 'en' ? e[`${k}_tw`] || e[`${k}_cn`] : e[`${k}_${l === 'tw' ? 'cn' : 'tw'}`] || e[`${k}_en`]) || e[`${k}_en`];
  const n = taken ?? (await env.PORTAL.prepare("SELECT (SELECT count(*) FROM seats WHERE event_id=?1)+(SELECT count(*) FROM orders WHERE event_id=?1 AND state='held' AND until>?2) n").bind(e.id, now()).first()).n;
  return { id: e.id, url: `${{ en: '', tw: '/zh_TW', cn: '/zh_CN' }[l]}/events/${e.slug || e.id}`, kind: e.kind, date: e.date, starts: e.starts, ends: e.ends, place: e.place, speak: e.talk || e.speak, ask: e.ask, price: e.price, link: e.link, ticket: e.amount > 0 && !e.link ? { amount: costs(e), later: costs(e) < e.amount ? { amount: e.amount, to: e.early_to } : null, cur: e.cur, refund: e.refund, open: ready(env) } : null, poster: e.poster, full: e.seats > 0 && n >= e.seats, title: say('title'), text: say('text') };
}
export const today = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // in Taipei

// The address of an event: "Mesa de Proyectos 2027: ¿En qué…?" becomes mesa-de-proyectos-2027. A title in Chinese only gives event-2027-01-21.
const TAKEN = ['asia-europe-talks', 'eu-single-market', 'evening-with-founduz'];
export function slugOf(title, day) {
  const clean = (s) => s.normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''), main = clean(title.split(/[:：|]/)[0]);
  let s = (main.includes('-') ? main : clean(title)).slice(0, 60).replace(/-[^-]*$/, (x) => (title.length > 60 ? '' : x)); if (s.length < 3) return `event-${day}`;
  return /20\d\d/.test(s) ? s : `${s}-${day.slice(0, 4)}`;
}
async function freeSlug(db, want, self) {
  for (let i = 1; i < 60; i += 1) { const s = i > 1 ? `${want}-${i}` : want; if (!TAKEN.includes(s) && !(await db.prepare('SELECT 1 FROM events WHERE slug=? AND id<>?').bind(s, self).first())) return s; }
  return self;
}

export const reserve = (request, env, ctx, url, send) => safely(async () => {
  const [d, no] = await open(request, url, 4000); if (no) return no;
  const db = env.PORTAL, r = { event: id(d.event), name: line(d.name, 120, true), company: line(d.company, 160), email: mail(d.email), lang: Object.hasOwn(TAG, d.lang) ? TAG[d.lang] : 'en' };
  if (await slow(db, request)) throw new Refuse('slow_down', 429);
  const e = await db.prepare("SELECT id,seats,title_en,title_tw,title_cn,date,ask FROM events WHERE id=? AND shown>0 AND link='' AND amount=0 AND date>=?").bind(r.event, yesterday()).first();
  if (!e) throw new Refuse('not_found', 404);
  if (await db.prepare('SELECT 1 FROM seats WHERE event_id=? AND email=?').bind(e.id, r.email).first()) return reply({ ok: true }); // already on the list: same answer
  // Counting and adding is one step, so two people cannot take the last seat.
  const got = await db.prepare('INSERT INTO seats (id,event_id,created,lang,name,company,email,ask) SELECT ?1,?2,?3,?4,?5,?6,?7,?9 WHERE ?8=0 OR (SELECT count(*) FROM seats WHERE event_id=?2)<?8 ON CONFLICT DO NOTHING RETURNING id').bind(uid(), e.id, now(), r.lang, r.name, r.company, r.email, e.seats, d.ask === true && e.ask ? 1 : 0).first();
  if (!got) throw new Refuse('full', 409);
  tell(env, ctx, url, send, `New sign-up: ${e.title_en || e.title_tw || e.title_cn}`, [`${r.name}${r.company ? `, ${r.company},` : ''} signed up for the event on ${e.date}.`, 'The list of names is in the portal, under Events.']);
  return reply({ ok: true });
});

export const training = (request, env, ctx, url, send) => safely(async () => {
  const [d, no] = await open(request, url, 8000); if (no) return no;
  const db = env.PORTAL, r = [uid(), now(), Object.hasOwn(TAG, d.lang) ? TAG[d.lang] : 'en', request.cf?.country || '', line(d.name, 120, true), line(d.company, 160, true), mail(d.email), one(d.topic, Object.keys(TOPICS)), line(d.people, 60), line(d.place, 160), d.speak ? one(d.speak, Object.keys(SPEAK)) : '', text(d.extra, 2000)];
  if (await slow(db, request)) throw new Refuse('slow_down', 429);
  await db.prepare('INSERT INTO trainings (id,created,lang,country,name,company,email,topic,people,place,speak,extra) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').bind(...r).run();
  tell(env, ctx, url, send, `New training request: ${r[5]}`, [`${r[4]} from ${r[5]} asked about a training.`, `Topic: ${topicName(r[7])}`, 'All answers are in the portal, under Requests.']);
  return reply({ ok: true });
});

// ---------- posters ----------
export async function showPoster(env, url) { // only for events that are on the website
  const key = url.pathname.slice('/api/poster/'.length), r = /^[0-9a-f-]{36}$/.test(key) ? await env.PORTAL.prepare('SELECT p.data FROM posters p JOIN events e ON e.id=p.event_id WHERE p.event_id=? AND e.shown>0').bind(key).first() : null;
  if (!r) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(r.data), { headers: { 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'cache-control': 'public, max-age=86400' } });
}
export async function savePoster(db, b) { // always a JPEG that the portal has made small
  if (typeof b.data !== 'string' || b.data.length > 1.3e6) throw new Refuse('too_long', 413);
  let s; try { s = atob(b.data); } catch { throw new Refuse('invalid'); }
  const d = Uint8Array.from(s, (c) => c.charCodeAt(0)); if (d.length < 100 || d[0] !== 0xff || d[1] !== 0xd8 || d[2] !== 0xff) throw new Refuse('invalid');
  const e = must(await db.prepare('SELECT id,date FROM events WHERE id=?').bind(id(b.id)).first());
  await db.batch([db.prepare('INSERT INTO posters (event_id,data) VALUES (?,?) ON CONFLICT(event_id) DO UPDATE SET data=excluded.data').bind(e.id, d.buffer), db.prepare('UPDATE events SET poster=? WHERE id=?').bind(now(), e.id)]);
  return e.date;
}

// ---------- admin ----------
export async function eventsState(db, env) {
  const [events, seats, trainings, orders] = (await db.batch([
    db.prepare('SELECT * FROM events ORDER BY date DESC LIMIT 200'), db.prepare('SELECT id,event_id,created,lang,name,company,email,ask FROM seats ORDER BY created LIMIT 5000'), db.prepare('SELECT * FROM trainings ORDER BY created DESC LIMIT 300'), db.prepare("SELECT id,event_id,name,email,amount,cur,state,paid FROM orders WHERE state IN ('paid','refunded') ORDER BY paid LIMIT 5000"),
  ])).map((r) => r.results);
  return { tickets: problem(env), events: events.map((e) => ({ ...e, speak: e.talk || e.speak, people: seats.filter((s) => s.event_id === e.id), orders: orders.filter((o) => o.event_id === e.id) })), trainings: trainings.map((t) => ({ ...t, topic: topicName(t.topic), speak: SPEAK[t.speak] || '' })) };
}
const must = (row) => { if (!row) throw new Refuse('not_found', 404); return row; };
const clock = (v) => { if (!v) return ''; if (typeof v !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) throw new Refuse('invalid'); return v; };
export const EVENTS = {
  async 'event.save'(db, u, b, x) {
    const v = { kind: one(b.kind, ['workshop', 'event']), date: date(b.date), starts: clock(b.starts), ends: clock(b.ends), place: line(b.place, 200, true), speak: one(b.speak, TALK), ask: line(b.ask, 200), price: line(b.price, 80), link: link(b.link), seats: b.seats === '' || b.seats == null ? 0 : count(b.seats), shown: b.shown === true ? 1 : b.shown ? Number(one(b.shown, ['0', '1', '2'])) : 0, cur: one(b.cur || 'TWD', CURS), refund: one(b.refund || '48h', REFUNDS) };
    v.talk = v.speak === 'es' ? 'es' : ''; if (v.talk) v.speak = 'en';
    v.amount = price(b.amount, v.cur); if (v.amount && v.link) throw new Refuse('link_or_price');
    v.early = v.amount ? price(b.early, v.cur) : 0; v.early_to = v.early ? date(b.early_to) : ''; if (v.early && (v.early >= v.amount || v.early_to > v.date)) throw new Refuse('early_wrong');
    LANGS.forEach((l) => { v[`title_${l}`] = line(b[`title_${l}`], 160); v[`text_${l}`] = text(b[`text_${l}`], 5000); });
    if (!LANGS.some((l) => v[`title_${l}`])) throw new Refuse('missing');
    const key = b.id ? id(b.id) : uid(); x.event = key;
    const before = b.id ? await db.prepare('SELECT slug FROM events WHERE id=?').bind(key).first() : null, asked = line(b.slug, 90).toLowerCase();
    if (asked && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(asked)) throw new Refuse('bad_slug');
    v.slug = asked ? asked === before?.slug ? asked : await freeSlug(db, asked, key) : before?.slug || await freeSlug(db, slugOf(v.title_en || v.title_tw || v.title_cn, v.date), key);
    const k = Object.keys(v);
    if (b.id) must(await db.prepare(`UPDATE events SET ${k.map((x) => `${x}=?`).join(',')} WHERE id=? RETURNING id`).bind(...Object.values(v), key).first());
    else await db.prepare(`INSERT INTO events (id,created,${k.join(',')}) VALUES (?,?,${k.map(() => '?').join(',')})`).bind(key, now(), ...Object.values(v)).run();
    return `${v.date}, ${v.title_en || v.title_tw || v.title_cn}`;
  },
  async 'poster.delete'(db, u, b) { const e = must(await db.prepare('UPDATE events SET poster=0 WHERE id=? RETURNING id,date').bind(id(b.id)).first()); await db.prepare('DELETE FROM posters WHERE event_id=?').bind(e.id).run(); return e.date; },
  async 'event.delete'(db, u, b) {
    if (await db.prepare("SELECT 1 FROM orders WHERE event_id=? AND state IN ('paid','held')").bind(id(b.id)).first()) throw new Refuse('refund_first', 409);
    await db.prepare('DELETE FROM orders WHERE event_id=?').bind(b.id).run(); return must(await db.prepare('DELETE FROM events WHERE id=? RETURNING date').bind(id(b.id)).first()).date; },
  async 'seat.delete'(db, u, b) { if (await db.prepare("SELECT 1 FROM orders WHERE id=? AND state='paid'").bind(id(b.id)).first()) throw new Refuse('refund_first', 409); must(await db.prepare('DELETE FROM seats WHERE id=? RETURNING id').bind(id(b.id)).first()); return 'sign-up'; },
  async 'training.state'(db, u, b) { return must(await db.prepare('UPDATE trainings SET state=? WHERE id=? RETURNING company').bind(one(b.state, ['new', 'doing', 'done']), id(b.id)).first()).company; },
  async 'training.delete'(db, u, b) { must(await db.prepare('DELETE FROM trainings WHERE id=? RETURNING id').bind(id(b.id)).first()); return 'training request'; },
};
