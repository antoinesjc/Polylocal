// Leads: companies that may become clients. The sales workspace in the portal (CRM, Leads). Tables: migrations/0013_leads_workspace.sql.
// Added by hand, with one click from a request or an event sign-up, by the contact form, or suggested by the agent (worker/agent.js).
// Nothing here sends an email. The admin copies an approved text, sends it from his own mailbox, and says so with "I sent it".
import { now, uid, Refuse, text, id, one, date, count, mail, sha } from './lib.js';
import { TOPICS } from './events.js';

const STATES = ['new', 'contacted', 'talking', 'proposal', 'won', 'lost'];
export const TYPES = ['first', 'follow', 'audit', 'proposal'], WRITE = ['en', 'tw', 'cn'];
export const COUNTRIES = ['Taiwan', 'China', 'Hong Kong', 'Macau', 'Singapore', 'Japan', 'South Korea', 'Malaysia', 'Thailand', 'Vietnam', 'Indonesia', 'Philippines', 'India', 'Other'];
const CODES = { TW: 'Taiwan', CN: 'China', HK: 'Hong Kong', MO: 'Macau', SG: 'Singapore', JP: 'Japan', KR: 'South Korea', MY: 'Malaysia', TH: 'Thailand', VN: 'Vietnam', ID: 'Indonesia', PH: 'Philippines', IN: 'India' };
const SHARED = ['facebook.com', 'm.facebook.com', 'instagram.com', 'linkedin.com', 'tw.linkedin.com', 'youtube.com', 'x.com', 'line.me', 'page.line.me', 'linktr.ee', 'sites.google.com', 'alibaba.com', '1688.com', 'made-in-china.com', 'globalsources.com', 'taiwantrade.com', 'amazon.com', 'shopee.tw', 'shopee.sg'];
const line = (v, max, need) => text(v, max, need).replace(/\s+/g, ' ');
const must = (row) => { if (!row) throw new Refuse('not_found', 404); return row; };
export const web = (v, need) => { // people type acme.com, without https://
  const s = line(v, 500, need); if (!s) return '';
  let u; try { u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `https://${s}`); } catch { throw new Refuse('bad_web'); }
  if (!['https:', 'http:'].includes(u.protocol) || !u.hostname.includes('.') || u.username || u.password) throw new Refuse('bad_web');
  return u.href;
};
export function domainOf(website) { // the same as the column "domain" in the database
  let s = String(website || ''); const at = s.indexOf('://'); if (at >= 0) s = s.slice(at + 3);
  s = s.trim().toLowerCase().split(/[?#]/)[0]; if (s.startsWith('www.')) s = s.slice(4);
  const host = s.split(/[/:]/)[0];
  return host.indexOf('.') < 1 || host.includes(' ') ? '' : SHARED.includes(host) ? s.replace(/\/+$/, '') : host;
}
const mailKey = async (m) => `mail:${await sha(m.toLowerCase())}`;
const known = (e) => { const m = e?.message || ''; if (/UNIQUE|known_company/.test(m)) throw new Refuse('known_company', 409); if (/blocked_company/.test(m)) throw new Refuse('blocked_company', 409); throw e; };

// ---------- what the page shows ----------
const COLS = 'id,created,changed,ref,client_id,state,review,added_by,company,country,website,domain,source,industry,target,why,obs1,obs1_link,obs2,obs2_link,score,sources,need,value,next,due,notes,dnc';
const month = () => { const d = new Date(Date.now() + 8 * 3600e3); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) / 1000 - 8 * 3600; }; // the first of the month in Taipei
export async function leadsState(db) {
  const from = month(), [leads, who, refs, blocked, crm, sum] = (await db.batch([
    db.prepare(`SELECT ${COLS} FROM leads ORDER BY due='', due, changed DESC LIMIT 2000`),
    db.prepare('SELECT lead_id,name,min(created) FROM contacts WHERE name<>\'\' GROUP BY lead_id'),
    db.prepare('SELECT ref FROM activities WHERE ref IS NOT NULL'),
    db.prepare("SELECT key,kind,name,reason,created FROM blocked WHERE key NOT LIKE 'mail:%' ORDER BY created DESC LIMIT 1000"),
    db.prepare('SELECT key,value FROM crm'),
    db.prepare(`SELECT (SELECT count(*) FROM (SELECT min(at) a FROM activities WHERE kind IN ('email_out','call','line','meeting') GROUP BY lead_id) WHERE a>=?1) contacted, (SELECT count(*) FROM activities WHERE audit=1 AND at>=?1) calls,
      (SELECT count(DISTINCT a.lead_id) FROM activities a JOIN leads l ON l.id=a.lead_id WHERE a.kind='change' AND a.text LIKE '%> proposal' AND a.at>=?1 AND l.state IN ('proposal','won','lost')) proposals, (SELECT count(DISTINCT a.lead_id) FROM activities a JOIN leads l ON l.id=a.lead_id WHERE a.kind='change' AND a.text LIKE '%> won' AND a.at>=?1 AND l.state='won') won`).bind(from),
  ])).map((r) => r.results);
  const set = Object.fromEntries(crm.map((r) => [r.key, r.value])), agent = set.agent ? JSON.parse(set.agent) : null, names = Object.fromEntries(who.map((w) => [w.lead_id, w.name]));
  return { leads: leads.map((l) => ({ ...l, who: names[l.id] || '' })), leadrefs: refs.map((r) => r.ref), blocked, countries: COUNTRIES, goals: { set: JSON.parse(set.goals || '{}'), now: sum[0] }, agent: agent && { made: agent.made, used: Number(set.agent_used || 0) } };
}
// One company with everything about it. Loaded only when its panel is opened.
export async function leadDetail(db, key) {
  const [l, contacts, acts, drafts] = (await db.batch([
    db.prepare(`SELECT ${COLS} FROM leads WHERE id=?`).bind(id(key)), db.prepare('SELECT * FROM contacts WHERE lead_id=? ORDER BY created').bind(key),
    db.prepare('SELECT id,contact_id,at,kind,way,who,text,audit FROM activities WHERE lead_id=? ORDER BY at DESC, rowid DESC LIMIT 500').bind(key), db.prepare('SELECT * FROM drafts WHERE lead_id=? ORDER BY created DESC, rowid DESC LIMIT 200').bind(key),
  ])).map((r) => r.results);
  must(l[0]);
  return { lead: l[0], contacts: contacts.map((c) => ({ ...c, foot: foot(c.found) })), acts, drafts, foot: foot(''), noFirst: noFirst(l[0], acts) };
}
// Stands under every first message: where the address comes from, and how to say no.
export function foot(found) {
  const h = found ? domainOf(found).split('/')[0] : '';
  return {
    en: `${h ? `I found your contact details on ${h}. ` : ''}If you would rather not hear from me, just tell me and I will not write again. How we handle your details: https://polylocal.eu/privacy-policy`,
    tw: `${h ? `我在 ${h} 找到你的聯絡方式。` : ''}如果你不希望再收到我的來信，回覆告訴我即可，我不會再寫信給你。我們如何處理你的資料：https://polylocal.eu/zh_TW/privacy-policy`,
    cn: `${h ? `我在 ${h} 找到你的联系方式。` : ''}如果你不希望再收到我的来信，回复告诉我即可，我不会再写信给你。我们如何处理你的信息：https://polylocal.eu/zh_CN/privacy-policy`,
  };
}
// Mainland China asks for consent before an advertising email, so no first email there, unless they wrote to us.
export const inChina = (l) => l.country === 'China' || /\.cn$/.test((l.domain ?? domainOf(l.website)).split('/')[0]);
const wrote = (l, acts) => !!l.ref || acts.some((a) => a.way === 'in' || a.kind === 'email_in' || a.kind === 'message');
export const noFirst = (l, acts) => inChina(l) && !wrote(l, acts);

// ---------- coming in from the website ----------
const FROM = {
  async audit(db, i) { const a = must(await db.prepare('SELECT * FROM audits WHERE id=?').bind(i).first()); return { company: a.company, name: a.name, email: a.email, contact: a.contact, country: a.country, website: a.website, lang: a.lang, source: 'Free market audit', need: a.product }; },
  async training(db, i) { const a = must(await db.prepare('SELECT * FROM trainings WHERE id=?').bind(i).first()); return { company: a.company, name: a.name, email: a.email, country: a.country, lang: a.lang, source: 'Training request', need: [TOPICS[a.topic] || a.topic, a.extra].filter(Boolean).join('. ') }; },
  async seat(db, i) { const a = must(await db.prepare('SELECT s.*,e.title_en,e.title_tw,e.title_cn FROM seats s JOIN events e ON e.id=s.event_id WHERE s.id=?').bind(i).first()); return { company: a.company || a.name, name: a.name, email: a.email, lang: a.lang, source: `Event: ${a.title_en || a.title_tw || a.title_cn}` }; },
};
const LG = { en: 'en', tw: 'tw', cn: 'cn', 'zh-TW': 'tw', 'zh-CN': 'cn' };
// Someone wrote to us or signed up. A company we already know gets it in its timeline, also when it was only a suggestion or was rejected before.
export async function incoming(db, v, ref, by) {
  const t = now(), site = domainOf(v.website), to = v.email.toLowerCase(), today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10), what = [v.source, v.need].filter(Boolean).join('\n');
  if (await db.prepare('SELECT 1 FROM leads WHERE ref=?1 UNION SELECT 1 FROM activities WHERE ref=?1').bind(ref).first()) throw new Refuse('already_lead', 409);
  const old = await db.prepare("SELECT id,state FROM leads WHERE (?1<>'' AND domain=?1) UNION SELECT l.id,l.state FROM leads l JOIN contacts c ON c.lead_id=l.id WHERE lower(c.email)=?2 LIMIT 1").bind(site, to).first();
  const key = old?.id || uid(), act = by === 'website' ? { next: 'Reply to their message', due: today } : null, jobs = [];
  if (old) jobs.push(db.prepare("UPDATE leads SET review='approved',changed=?1,state=CASE WHEN state IN ('new','contacted','lost') THEN 'talking' ELSE state END,next=coalesce(?2,next),due=coalesce(?3,due) WHERE id=?4").bind(t, act?.next ?? null, act?.due ?? null, key));
  else jobs.push(db.prepare("INSERT INTO leads (id,created,changed,ref,review,added_by,company,country,website,source,need,notes,next,due) VALUES (?,?,?,?,'approved',?,?,?,?,?,?,?,?,?)").bind(key, t, t, ref, by, v.company, CODES[v.country] || '', v.website || '', v.source, v.need || '', v.notes || '', act?.next || '', act?.due || ''));
  const person = await db.prepare('SELECT id FROM contacts WHERE lead_id=? AND lower(email)=?').bind(key, to).first(), pid = person?.id || uid();
  if (!person) jobs.push(db.prepare('INSERT INTO contacts (id,lead_id,created,added_by,name,email,phone,lang,found,found_on) VALUES (?,?,?,?,?,?,?,?,?,?)').bind(pid, key, t, by, v.name, v.email, v.contact || '', LG[v.lang] || '', 'They gave it to us', today));
  jobs.push(db.prepare("INSERT INTO activities (lead_id,contact_id,at,kind,way,who,text,ref) VALUES (?,?,?,'message','in',?,?,?)").bind(key, pid, t, v.name, what, old ? ref : null));
  await db.batch(jobs);
  return { id: key, known: !!old };
}

// ---------- what the admin does ----------
const touch = (db, key, set = '', ...v) => db.prepare(`UPDATE leads SET changed=?${set} WHERE id=?`).bind(now(), ...v, key);
const get = async (db, i) => must(await db.prepare(`SELECT ${COLS} FROM leads WHERE id=?`).bind(id(i)).first());
const today = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const onDay = (v) => { const d = v ? date(v) : today(); if (d > today()) throw new Refuse('bad_date'); return d === today() ? now() : Math.floor(Date.parse(`${d}T12:00:00+08:00`) / 1000); };
async function mine(db, i) { // a draft, its company, and whether it may go out
  const d = must(await db.prepare('SELECT * FROM drafts WHERE id=?').bind(id(i)).first()), l = await get(db, d.lead_id);
  if (l.dnc) throw new Refuse('dnc', 409);
  if (l.review !== 'approved') throw new Refuse('approve_company', 409);
  if (d.type === 'first' && noFirst(l, (await db.prepare('SELECT kind,way FROM activities WHERE lead_id=?').bind(l.id).all()).results)) throw new Refuse('china', 409);
  return { d, l };
}
async function person(db, l, i) { return i ? must(await db.prepare('SELECT * FROM contacts WHERE id=? AND lead_id=?').bind(id(i), l).first()) : null; }
export const LEADS = {
  async 'lead.save'(db, u, b) {
    const v = { company: line(b.company, 160, true), country: line(b.country, 80), website: line(b.website, 300), source: line(b.source, 200), industry: line(b.industry, 120), target: line(b.target, 160), why: text(b.why, 2000), obs1: text(b.obs1, 1000), obs1_link: web(b.obs1_link), obs2: text(b.obs2, 1000), obs2_link: web(b.obs2_link), score: b.score ? count(b.score) : 0, sources: text(b.sources, 3000), need: text(b.need, 3000), value: b.value === '' || b.value == null ? 0 : count(b.value), next: line(b.next, 300), due: b.due ? date(b.due) : '', notes: text(b.notes, 10000) };
    if (v.score > 5) throw new Refuse('bad_number');
    if (b.state) v.state = one(b.state, STATES);
    const k = Object.keys(v);
    try {
      if (b.id) { must(await db.prepare(`UPDATE leads SET changed=?,${k.map((x) => `${x}=?`).join(',')} WHERE id=? RETURNING id`).bind(now(), ...Object.values(v), id(b.id)).first()); return v.company; }
      const key = uid(), email = b.email ? mail(b.email) : '', name = line(b.name, 120), phone = line(b.contact, 200);
      await db.batch([db.prepare(`INSERT INTO leads (id,created,changed,review,added_by,${k.join(',')}) VALUES (?,?,?,'approved','admin',${k.map(() => '?').join(',')})`).bind(key, now(), now(), ...Object.values(v)),
        ...(name || email || phone ? [db.prepare("INSERT INTO contacts (id,lead_id,added_by,name,email,phone) VALUES (?,?,'admin',?,?,?)").bind(uid(), key, name, email, phone)] : [])]);
    } catch (e) { known(e); }
    return v.company;
  },
  async 'lead.state'(db, u, b) { return must(await db.prepare('UPDATE leads SET state=?,changed=? WHERE id=? AND review=\'approved\' RETURNING company').bind(one(b.state, STATES), now(), id(b.id)).first()).company; },
  async 'lead.approve'(db, u, b) { return must(await db.prepare("UPDATE leads SET review='approved',changed=? WHERE id=? AND review='suggested' RETURNING company").bind(now(), id(b.id)).first()).company; },
  // Rejected: people, texts and timeline go at once. Only the domain, the name and the reason stay, so it is never suggested again.
  async 'lead.reject'(db, u, b) {
    const l = await get(db, b.id), why = line(b.reason, 300, true);
    await db.batch([db.prepare("UPDATE leads SET review='rejected',reason=? WHERE id=?").bind(why, l.id), db.prepare('DELETE FROM leads WHERE id=?').bind(l.id)]);
    return `${l.company}: ${why}`;
  },
  async 'lead.allow'(db, u, b) { return must(await db.prepare("DELETE FROM blocked WHERE key=? AND kind='rejected' RETURNING name").bind(text(b.id, 600, true)).first()).name; },
  async 'lead.next'(db, u, b) { const l = await get(db, b.id); await touch(db, l.id, ',next=?,due=?', line(b.next, 300), b.due ? date(b.due) : '').run(); return l.company; },
  // Do not contact: for good, for the company and for every address we have there.
  async 'lead.dnc'(db, u, b) {
    const l = await get(db, b.id), cs = (await db.prepare("SELECT email FROM contacts WHERE lead_id=? AND email<>''").bind(l.id).all()).results;
    const keys = await Promise.all(cs.map((c) => mailKey(c.email)));
    await db.batch([touch(db, l.id, ",dnc=1,next='',due='',reason='Do not contact'"), db.prepare("UPDATE drafts SET status='draft' WHERE lead_id=? AND status='approved'").bind(l.id), db.prepare("INSERT INTO activities (lead_id,kind,who,text) VALUES (?,'note',?,'Do not contact')").bind(l.id, u.name),
      ...keys.map((k) => db.prepare("INSERT INTO blocked (key,kind) VALUES (?,'dnc') ON CONFLICT(key) DO UPDATE SET kind='dnc'").bind(k))]);
    return l.company;
  },
  async 'lead.from'(db, u, b) { const from = one(b.from, Object.keys(FROM)), i = id(b.id), v = await FROM[from](db, i); await incoming(db, v, `${from}:${i}`, 'admin'); return v.company; },
  async 'lead.client'(db, u, b) { // the lead said yes: make the client and keep the lead as won
    const l = await get(db, b.id), c = uid();
    if (l.client_id) throw new Refuse('already_client', 409);
    await db.batch([db.prepare('INSERT INTO clients (id,name,market,lang,goal,created) VALUES (?,?,?,?,?,?)').bind(c, l.company.slice(0, 120), '', 'tw', '', now()), touch(db, l.id, ",state='won',client_id=?", c)]);
    return l.company;
  },
  async 'lead.delete'(db, u, b) { return must(await db.prepare('DELETE FROM leads WHERE id=? RETURNING company').bind(id(b.id)).first()).company; },

  async 'contact.save'(db, u, b) {
    const v = { name: line(b.name, 120), role: line(b.role, 120), email: b.email ? mail(b.email) : '', phone: line(b.phone, 200), link: web(b.link), lang: b.lang ? one(b.lang, WRITE) : '', found: line(b.found, 500), found_on: b.found_on ? date(b.found_on) : '', bad: b.bad === true ? 1 : 0 }, k = Object.keys(v);
    if (!v.name && !v.email && !v.phone) throw new Refuse('missing');
    const l = await get(db, b.lead);
    try {
      if (b.id) must(await db.prepare(`UPDATE contacts SET ${k.map((x) => `${x}=?`).join(',')} WHERE id=? AND lead_id=? RETURNING id`).bind(...Object.values(v), id(b.id), l.id).first());
      else await db.prepare(`INSERT INTO contacts (id,lead_id,added_by,${k.join(',')}) VALUES (?,?,'admin',${k.map(() => '?').join(',')})`).bind(uid(), l.id, ...Object.values(v)).run();
    } catch (e) { if (/UNIQUE/.test(e.message)) throw new Refuse('email_there', 409); throw e; }
    await touch(db, l.id).run(); return l.company;
  },
  // Delete this person's data: the details, every message and note linked to the person. A hash of the address stays, so nobody adds it again.
  async 'contact.wipe'(db, u, b) {
    const c = must(await db.prepare('SELECT * FROM contacts WHERE id=?').bind(id(b.id)).first());
    await db.batch([db.prepare('DELETE FROM activities WHERE contact_id=?').bind(c.id), db.prepare('DELETE FROM drafts WHERE contact_id=?').bind(c.id), db.prepare('DELETE FROM contacts WHERE id=?').bind(c.id),
      ...(c.email ? [db.prepare("INSERT INTO blocked (key,kind) VALUES (?,'gone') ON CONFLICT(key) DO NOTHING").bind(await mailKey(c.email))] : [])]);
    return 'one person';
  },

  async 'act.add'(db, u, b) {
    const l = await get(db, b.lead), kind = one(b.kind, ['call', 'line', 'meeting', 'note']), c = await person(db, l.id, b.contact), way = kind === 'line' ? one(b.way, ['in', 'out']) : '', at = onDay(b.date);
    if (l.review !== 'approved') throw new Refuse('approve_company', 409);
    if (l.dnc && kind !== 'note' && way !== 'in') throw new Refuse('dnc', 409);
    const up = kind === 'note' ? '' : way === 'in' || kind === 'meeting' ? 'talking' : 'contacted', from = up === 'talking' ? "'new','contacted'" : "'new'";
    await db.batch([db.prepare('INSERT INTO activities (id,lead_id,contact_id,at,kind,way,who,text,audit) VALUES (?,?,?,?,?,?,?,?,?)').bind(uid(), l.id, c?.id ?? null, at, kind, way, u.name, text(b.text, 5000, kind === 'note' || kind === 'line'), b.audit === true && ['call', 'meeting'].includes(kind) ? 1 : 0),
      up ? db.prepare(`UPDATE leads SET changed=?,state=CASE WHEN state IN (${from}) THEN ? ELSE state END WHERE id=?`).bind(now(), up, l.id) : touch(db, l.id)]);
    return `${l.company}: ${kind}`;
  },
  async 'act.delete'(db, u, b) { const a = must(await db.prepare("DELETE FROM activities WHERE id=? AND kind IN ('call','line','meeting','note') RETURNING kind").bind(id(b.id)).first()); return a.kind; },

  async 'draft.save'(db, u, b) { // every save is a new version
    const l = await get(db, b.lead), c = await person(db, l.id, b.contact), key = uid();
    await db.batch([db.prepare("INSERT INTO drafts (id,lead_id,contact_id,created,added_by,lang,type,subject,body) VALUES (?,?,?,?,'admin',?,?,?,?)").bind(key, l.id, c?.id ?? null, now(), one(b.lang, WRITE), one(b.type, TYPES), line(b.subject, 200, true), text(b.body, 8000, true)), touch(db, l.id)]);
    return l.company;
  },
  async 'draft.approve'(db, u, b) { const { d, l } = await mine(db, b.id); must(await db.prepare("UPDATE drafts SET status='approved',decided=? WHERE id=? AND status='draft' RETURNING id").bind(now(), d.id).first()); return l.company; },
  // "I sent it": he sent the approved text from his own mailbox. The status moves only once, so a double click counts once.
  async 'draft.sent'(db, u, b) {
    const { d, l } = await mine(db, b.id), c = await person(db, l.id, d.contact_id);
    if (!(await db.prepare("UPDATE drafts SET status='sent',decided=? WHERE id=? AND status='approved' RETURNING id").bind(now(), d.id).first())) throw new Refuse(d.status === 'sent' ? 'already_sent' : 'not_approved', 409);
    const full = `${d.subject}\n\n${d.body}${d.type === 'first' ? `\n\n${foot(c?.found)[d.lang]}` : ''}`;
    await db.batch([db.prepare("INSERT INTO activities (lead_id,contact_id,kind,way,who,text) VALUES (?,?,'email_out','out',?,?)").bind(l.id, d.contact_id, u.name, full), db.prepare("UPDATE leads SET changed=?,state=CASE WHEN state='new' THEN 'contacted' ELSE state END WHERE id=?").bind(now(), l.id)]);
    return `${l.company}: ${d.type}`;
  },

  async 'crm.goals'(db, u, b) { const g = Object.fromEntries(['contacted', 'calls', 'proposals', 'won'].map((k) => [k, count(b[k])])); await db.prepare("INSERT INTO crm (key,value) VALUES ('goals',?1) ON CONFLICT(key) DO UPDATE SET value=?1").bind(JSON.stringify(g)).run(); return 'goals'; },
};

// Every morning. Nothing personal stays when nothing came of it.
export async function tidyLeads(db) {
  const t = now(), gone = "SELECT id FROM leads WHERE review='approved' AND state IN ('new','contacted','lost') AND changed<?";
  await db.batch([
    db.prepare("DELETE FROM leads WHERE review='suggested' AND changed<?").bind(t - 90 * 86400),
    db.prepare("DELETE FROM leads WHERE review='rejected'"),
    db.prepare(`DELETE FROM drafts WHERE lead_id IN (${gone})`).bind(t - 365 * 86400), db.prepare(`DELETE FROM activities WHERE kind<>'change' AND lead_id IN (${gone})`).bind(t - 365 * 86400), db.prepare(`DELETE FROM contacts WHERE lead_id IN (${gone})`).bind(t - 365 * 86400),
    db.prepare(`UPDATE leads SET notes='',need='',next='',due='' WHERE id IN (${gone})`).bind(t - 365 * 86400),
  ]);
}
