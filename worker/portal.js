// Portal API (/api/portal/*): login by emailed code, and everything clients, freelancers and the admin read or change.
//
// Rules this file keeps:
// - Who you are comes only from the session cookie. Nothing the browser says about role or company is believed.
// - Clients: every query is limited to their own client_id. Freelancers: to tasks assigned to them.
// - Codes and session keys are stored as hashes. Answers to a login never tell whether an address exists.
// - Every change is written to the activity log.

import { EMAIL, LANGS, now, uid, hex, sha, token, HEAD, reply, Refuse, text, id, one, date, count, link, mail, esc } from './lib.js';
import { NEWS, newsState } from './news.js';
import { AUDIT, auditState } from './audit.js';
import { EVENTS, eventsState, savePoster } from './events.js';
import { TALENT, talentState } from './talent.js';
import { LEADS, leadsState, leadDetail } from './leads.js';
import { AGENT } from './agent.js';
import { BOOKS, booksState, importWise } from './books.js';
import { fetchEvent } from './page.js';
import { TICKETS } from './tickets.js';
import { WEB, webState } from './web.js';

const CODE_LIFE = 600, CODE_TRIES = 5;
const SESSION = { admin: 86400, client: 14 * 86400, freelancer: 14 * 86400 };
const CHANNELS = ['plan', 'list', 'linkedin', 'email', 'seo', 'ads'];

function sixDigits() { // no bias towards low numbers
  const a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= 4294000000);
  return String(a[0] % 1000000).padStart(6, '0');
}
function same(a, b) { // takes the same time wherever the difference is
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i += 1) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

const cookie = (name, value, age) => `__Host-${name}=${value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${age}`;
function readCookie(request, name) {
  const m = (request.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)__Host-${name}=([0-9a-f-]{16,64})(?:;|$)`));
  return m ? m[1] : '';
}

// ---------- emails ----------
export const MAIL = {
  en: { code: ['Your Polylocal login code: {x}', 'Your login code is', 'It works once, for 10 minutes, in the browser where you asked for it. We will never ask you for this code. If you did not try to log in, you can ignore this email.'],
    invite: ['Your Polylocal portal is ready', 'Hello {n},', 'You can now log in to the Polylocal portal with this email address. There is no password: each time you log in, we email you a six-digit code.', 'Open the portal'],
    report: ['New report: {x}', 'Hello {n},', 'A new report is ready for you in the Polylocal portal: {x}.', 'Read the report'] },
  tw: { code: ['你的 Polylocal 登入驗證碼：{x}', '你的登入驗證碼是', '驗證碼 10 分鐘內有效，只能使用一次，且只能在提出登入的瀏覽器中使用。我們絕不會向你索取驗證碼。如果你沒有嘗試登入，請忽略這封郵件。'],
    invite: ['你的 Polylocal 專案平台已開通', '{n}，你好：', '你現在可以用這個電子郵件登入 Polylocal 專案平台。不需要密碼，每次登入時，我們會寄給你一組六位數驗證碼。', '開啟平台'],
    report: ['新報告：{x}', '{n}，你好：', '新的報告已放上 Polylocal 專案平台：{x}。', '閱讀報告'] },
  cn: { code: ['你的 Polylocal 登录验证码：{x}', '你的登录验证码是', '验证码 10 分钟内有效，只能使用一次，且只能在发起登录的浏览器中使用。我们绝不会向你索取验证码。如果你没有尝试登录，请忽略这封邮件。'],
    invite: ['你的 Polylocal 项目平台已开通', '{n}，你好：', '你现在可以用这个邮箱登录 Polylocal 项目平台。不需要密码，每次登录时，我们会发给你一组六位数验证码。', '打开平台'],
    report: ['新报告：{x}', '{n}，你好：', '新的报告已放到 Polylocal 项目平台：{x}。', '阅读报告'] },
};
// Lines are plain text, except { code: '123456' }, which is shown large. button is [label, address].
export function layout(lines, button) {
  const sign = 'Polylocal OÜ, Tallinn, Estonia', isCode = (l) => typeof l === 'object';
  const body = lines.map((l) => (isCode(l) ? `<p style="font:bold 34px/1.2 Arial,sans-serif;letter-spacing:6px;margin:20px 0">${esc(l.code)}</p>` : `<p style="margin:0 0 14px">${esc(l)}</p>`)).join('');
  const html = `<div style="font:16px/1.6 Arial,sans-serif;color:#17222A;max-width:480px;margin:0 auto;padding:24px"><p style="font:bold 20px/1.2 Arial,sans-serif;color:#3E6C82;margin:0 0 24px">Polylocal</p>${body}${button ? `<p style="margin:22px 0"><a href="${esc(button[1])}" style="display:inline-block;background:#17222A;color:#fff;text-decoration:none;padding:12px 20px;border-radius:6px">${esc(button[0])}</a></p>` : ''}<p style="color:#56656C;font-size:13px;margin:32px 0 0">${sign}</p></div>`;
  const text = [...lines.map((l) => (isCode(l) ? l.code : l)), ...(button ? [`${button[0]}: ${button[1]}`] : []), sign].join('\n\n');
  return { html, text };
}
export async function send(env, to, subject, lines, button) {
  if (env.PORTAL_DEV === '1') { console.log('MAIL', to, subject); console.log('BODY', to, [].concat(lines).join(' / ')); return true; } // local tests only
  if (!env.RESEND_API_KEY) { console.error('portal: RESEND_API_KEY is not set'); return false; }
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ from: 'Polylocal <portal@polylocal.eu>', reply_to: 'contact@polylocal.eu', to: [to], subject, ...layout(lines, button) }) });
  if (!r.ok) console.error('portal: email not sent', r.status, (await r.text()).slice(0, 200));
  return r.ok;
}
const fill = (s, v) => s.replace(/\{(\w)\}/g, (_, k) => v[k] ?? '');

// ---------- login ----------
async function login(env, ctx, request, body, ip) {
  const email = mail(body.email), t = now(), db = env.PORTAL;
  const [byMail, byDay, byIp] = (await db.batch([
    db.prepare('SELECT count(*) n FROM codes WHERE email=? AND created>?').bind(email, t - 900),
    db.prepare('SELECT count(*) n FROM codes WHERE email=? AND created>?').bind(email, t - 86400),
    db.prepare('SELECT count(*) n FROM codes WHERE ip=? AND created>?').bind(ip, t - 3600),
  ])).map((r) => r.results[0].n);
  // Same answer for known and unknown addresses: unknown ones are counted too.
  if (byMail >= 3 || byDay >= 20 || byIp >= 15) throw new Refuse('slow_down', 429);
  const user = await db.prepare('SELECT id,lang FROM users WHERE email=? AND active=1').bind(email).first();
  const code = sixDigits(), tryId = uid();
  await db.batch([
    db.prepare('INSERT INTO codes (id,email,user_id,hash,ip,created,expires) VALUES (?,?,?,?,?,?,?)').bind(tryId, email, user?.id ?? null, await sha(`${tryId}:${code}`), ip, t, t + CODE_LIFE),
    db.prepare('DELETE FROM codes WHERE created<?').bind(t - 2 * 86400),
    db.prepare('DELETE FROM sessions WHERE expires<?').bind(t),
    db.prepare('DELETE FROM log WHERE at<?').bind(t - 365 * 86400),
  ]);
  if (user) {
    const m = MAIL[LANGS.includes(body.lang) ? body.lang : user.lang].code;
    ctx.waitUntil(send(env, email, fill(m[0], { x: code }), [m[1], { code }, m[2]]));
  }
  return reply({ ok: true }, 200, [cookie('pl_try', tryId, CODE_LIFE)]);
}

async function verify(env, request, body, ip) {
  const db = env.PORTAL, tryId = readCookie(request, 'pl_try'), t = now();
  const code = typeof body.code === 'string' ? body.code.replace(/\s/g, '') : '';
  if (!tryId || !/^\d{6}$/.test(code)) throw new Refuse('wrong_code', 401);
  // Counting the try and reading the code is one step, so parallel guesses cannot get extra tries.
  const row = await db.prepare('UPDATE codes SET tries=tries+1 WHERE id=? AND used=0 AND tries<? AND expires>? RETURNING hash,user_id').bind(tryId, CODE_TRIES, t).first();
  if (!row || !same(row.hash, await sha(`${tryId}:${code}`)) || !row.user_id) throw new Refuse('wrong_code', 401);
  const won = await db.prepare('UPDATE codes SET used=1 WHERE id=? AND used=0 RETURNING id').bind(tryId).first();
  const user = won && await db.prepare('SELECT id,name,role FROM users WHERE id=? AND active=1').bind(row.user_id).first();
  if (!user) throw new Refuse('wrong_code', 401);
  const key = token(), life = SESSION[user.role];
  await db.batch([
    db.prepare('INSERT INTO sessions (hash,user_id,created,expires) VALUES (?,?,?,?)').bind(await sha(key), user.id, t, t + life),
    db.prepare('UPDATE users SET last_login=? WHERE id=?').bind(t, user.id),
    logRow(db, user, 'login', '', ip),
  ]);
  return reply({ ok: true }, 200, [cookie('pl_session', key, life), cookie('pl_try', '', 0)]);
}

async function whoIs(env, request) {
  const key = readCookie(request, 'pl_session');
  if (!key) return null;
  return env.PORTAL.prepare('SELECT u.id,u.email,u.name,u.role,u.client_id,u.lang FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.hash=? AND s.expires>? AND u.active=1').bind(await sha(key), now()).first();
}
const logRow = (db, user, action, detail, ip) => db.prepare('INSERT INTO log (at,who,action,detail,ip) VALUES (?,?,?,?,?)').bind(now(), `${user.name} (${user.role})`, action, String(detail || '').slice(0, 200), ip || '');

// ---------- what each role can read ----------
async function state(env, user) {
  const db = env.PORTAL, me = { name: user.name, role: user.role, lang: user.lang };
  if (user.role === 'client') {
    const c = user.client_id;
    const [cl, steps, asks, ups, weeks, reports] = (await db.batch([
      db.prepare('SELECT id,name,market,lang,goal FROM clients WHERE id=?').bind(c),
      db.prepare('SELECT id,ch,name,due,done FROM steps WHERE client_id=? ORDER BY due').bind(c),
      db.prepare('SELECT id,name,why,link,state FROM approvals WHERE client_id=? ORDER BY created DESC').bind(c),
      db.prepare('SELECT id,ch,date,text FROM updates WHERE client_id=? ORDER BY date DESC, created DESC LIMIT 60').bind(c),
      db.prepare('SELECT week,visits,replies,meetings FROM weeks WHERE client_id=? ORDER BY week').bind(c),
      db.prepare('SELECT id,date,title,body,link FROM reports WHERE client_id=? ORDER BY date DESC, created DESC').bind(c),
    ])).map((r) => r.results);
    return { me, client: { ...cl[0], steps, approvals: asks, updates: ups, weeks, reports } };
  }
  if (user.role === 'freelancer') {
    const [tasks, notes] = (await db.batch([
      db.prepare('SELECT t.id,t.ch,t.due,t.state,t.name,t.brief,c.name client_name FROM tasks t JOIN clients c ON c.id=t.client_id WHERE t.who=? ORDER BY t.due').bind(user.id),
      db.prepare('SELECT n.task_id,n.by_name,n.text,n.created FROM notes n JOIN tasks t ON t.id=n.task_id WHERE t.who=? ORDER BY n.created').bind(user.id),
    ])).map((r) => r.results);
    return { me, tasks: tasks.map((x) => ({ ...x, notes: notes.filter((n) => n.task_id === x.id) })) };
  }
  if (user.role !== 'admin') throw new Refuse('forbidden', 403);
  const [clients, steps, asks, ups, weeks, reports, tasks, notes, users, log] = (await db.batch([
    db.prepare('SELECT id,name,market,lang,goal FROM clients ORDER BY name'), db.prepare('SELECT * FROM steps ORDER BY due'),
    db.prepare('SELECT * FROM approvals ORDER BY created DESC'), db.prepare('SELECT * FROM updates ORDER BY date DESC, created DESC'),
    db.prepare('SELECT * FROM weeks ORDER BY week'), db.prepare('SELECT * FROM reports ORDER BY date DESC, created DESC'),
    db.prepare('SELECT * FROM tasks ORDER BY due'), db.prepare('SELECT id,task_id,by_name,text,queued,created FROM notes ORDER BY created'),
    db.prepare('SELECT id,email,name,role,client_id,lang,langs,does,active,last_login FROM users ORDER BY name'),
    db.prepare('SELECT at,who,action,detail,ip FROM log ORDER BY id DESC LIMIT 200'),
  ])).map((r) => r.results);
  const of = (list, c) => list.filter((x) => x.client_id === c.id);
  return { me, clients: clients.map((c) => ({ ...c, steps: of(steps, c), approvals: of(asks, c), updates: of(ups, c), weeks: of(weeks, c), reports: of(reports, c) })),
    tasks: tasks.map((x) => ({ ...x, notes: notes.filter((n) => n.task_id === x.id) })), users, log, ...(await newsState(db)), ...(await auditState(db)), ...(await eventsState(db, env)), ...(await leadsState(db)), ...(await talentState(db)), ...(await booksState(db, env)) };
}

// ---------- what each role can change ----------
// Each action returns what to write in the log. "must" refuses when the row does not exist or is not theirs.
const must = (row) => { if (!row) throw new Refuse('not_found', 404); return row; };
const run = async (stmt) => must((await stmt.run()).meta.changes);

const ANYONE = {
  async lang(db, u, b) { await run(db.prepare('UPDATE users SET lang=? WHERE id=?').bind(one(b.lang, LANGS), u.id)); return null; },
};
const CLIENT = {
  ...ANYONE,
  async approve(db, u, b) { return must(await db.prepare("UPDATE approvals SET state='ok',note='' WHERE id=? AND client_id=? AND state='open' RETURNING name").bind(id(b.id), u.client_id).first()).name; },
  async change(db, u, b) { return must(await db.prepare("UPDATE approvals SET state='change',note=? WHERE id=? AND client_id=? AND state='open' RETURNING name").bind(text(b.text, 3000, true), id(b.id), u.client_id).first()).name; },
};
const FREELANCER = {
  ...ANYONE,
  async progress(db, u, b) {
    const t = must(await db.prepare("SELECT id,name,state FROM tasks WHERE id=? AND who=? AND state<>'done'").bind(id(b.id), u.id).first());
    const s = one(b.state, ['todo', 'doing', 'review']), note = text(b.text, 3000);
    const q = [db.prepare('UPDATE tasks SET state=? WHERE id=? AND who=?').bind(s, t.id, u.id)];
    if (note) q.push(db.prepare('INSERT INTO notes (id,task_id,user_id,by_name,text,queued,created) VALUES (?,?,?,?,?,1,?)').bind(uid(), t.id, u.id, u.name, note, now()));
    await db.batch(q); return `${t.name}: ${s}`;
  },
};
const del = (table) => async (db, u, b) => { await run(db.prepare(`DELETE FROM ${table} WHERE id=?`).bind(id(b.id))); return b.id; };
const ADMIN = {
  ...ANYONE,
  async 'client.save'(db, u, b) {
    const v = [text(b.name, 120, true), text(b.market, 120), one(b.lang, LANGS), text(b.goal, 600)];
    if (b.id) await run(db.prepare('UPDATE clients SET name=?,market=?,lang=?,goal=? WHERE id=?').bind(...v, id(b.id)));
    else await db.prepare('INSERT INTO clients (name,market,lang,goal,id,created) VALUES (?,?,?,?,?,?)').bind(...v, uid(), now()).run();
    return v[0];
  },
  async 'client.delete'(db, u, b) { // removes the company, its logins and all its data
    const c = must(await db.prepare('SELECT id,name FROM clients WHERE id=?').bind(id(b.id)).first());
    if (b.confirm !== c.name) throw new Refuse('name_differs');
    await db.prepare('DELETE FROM clients WHERE id=?').bind(c.id).run(); return c.name;
  },
  async 'step.save'(db, u, b) {
    const v = [one(b.ch, CHANNELS), text(b.name, 200, true), date(b.due), b.done ? 1 : 0];
    if (b.id) await run(db.prepare('UPDATE steps SET ch=?,name=?,due=?,done=? WHERE id=?').bind(...v, id(b.id)));
    else await db.prepare('INSERT INTO steps (ch,name,due,done,id,client_id) VALUES (?,?,?,?,?,?)').bind(...v, uid(), id(b.client)).run();
    return `${v[1]}, ${v[2]}${v[3] ? ', done' : ''}`;
  },
  'step.delete': del('steps'),
  async 'ask.save'(db, u, b) { const n = text(b.name, 200, true); await db.prepare('INSERT INTO approvals (id,client_id,name,why,link,created) VALUES (?,?,?,?,?,?)').bind(uid(), id(b.client), n, text(b.why, 1000), link(b.link), now()).run(); return n; },
  async 'ask.again'(db, u, b) { return must(await db.prepare("UPDATE approvals SET state='open',note='' WHERE id=? RETURNING name").bind(id(b.id)).first()).name; },
  'ask.delete': del('approvals'),
  async 'update.add'(db, u, b) { const t = text(b.text, 3000, true); await db.prepare('INSERT INTO updates (id,client_id,ch,date,text,created) VALUES (?,?,?,?,?,?)').bind(uid(), id(b.client), one(b.ch, CHANNELS), date(b.date), t, now()).run(); return t.slice(0, 80); },
  'update.delete': del('updates'),
  async 'week.save'(db, u, b) {
    const v = [id(b.client), date(b.week), count(b.visits), count(b.replies), count(b.meetings)];
    await db.prepare('INSERT INTO weeks (client_id,week,visits,replies,meetings) VALUES (?,?,?,?,?) ON CONFLICT(client_id,week) DO UPDATE SET visits=excluded.visits,replies=excluded.replies,meetings=excluded.meetings').bind(...v).run();
    return `Week of ${v[1]}`;
  },
  async 'week.delete'(db, u, b) { await run(db.prepare('DELETE FROM weeks WHERE client_id=? AND week=?').bind(id(b.client), date(b.week))); return `Week of ${b.week}`; },
  async 'report.save'(db, u, b, x) {
    const c = must(await db.prepare('SELECT id FROM clients WHERE id=?').bind(id(b.client)).first());
    const v = [date(b.date), text(b.title, 200, true), text(b.body, 20000), link(b.link)];
    if (b.id) await run(db.prepare('UPDATE reports SET date=?,title=?,body=?,link=? WHERE id=? AND client_id=?').bind(...v, id(b.id), c.id));
    else await db.prepare('INSERT INTO reports (date,title,body,link,id,client_id,created) VALUES (?,?,?,?,?,?,?)').bind(...v, uid(), c.id, now()).run();
    if (b.notify) {
      const to = (await db.prepare("SELECT email,name,lang FROM users WHERE client_id=? AND role='client' AND active=1").bind(c.id).all()).results;
      let ok = to.length > 0;
      for (const p of to) { const m = MAIL[p.lang].report, w = { x: v[1], n: p.name }; ok = (await send(x.env, p.email, fill(m[0], w), [fill(m[1], w), fill(m[2], w)], [m[3], `${x.origin}/portal`])) && ok; }
      if (!ok) x.warn = to.length ? 'not_sent' : 'no_login';
    }
    return v[1];
  },
  'report.delete': del('reports'),
  async 'task.save'(db, u, b) {
    const who = b.who ? must(await db.prepare("SELECT id FROM users WHERE id=? AND role='freelancer'").bind(id(b.who)).first()).id : null;
    const v = [id(b.client), one(b.ch, CHANNELS), who, date(b.due), one(b.state, ['todo', 'doing', 'review', 'done']), text(b.name, 200, true), text(b.brief, 5000)];
    const tid = b.id ? id(b.id) : uid(), note = text(b.note, 3000);
    if (b.id) await run(db.prepare('UPDATE tasks SET client_id=?,ch=?,who=?,due=?,state=?,name=?,brief=? WHERE id=?').bind(...v, tid));
    else await db.prepare('INSERT INTO tasks (client_id,ch,who,due,state,name,brief,id,created) VALUES (?,?,?,?,?,?,?,?,?)').bind(...v, tid, now()).run();
    if (note) await db.prepare('INSERT INTO notes (id,task_id,user_id,by_name,text,created) VALUES (?,?,?,?,?,?)').bind(uid(), tid, u.id, u.name, note, now()).run();
    return `${v[5]}: ${v[4]}`;
  },
  'task.delete': del('tasks'),
  async 'note.send'(db, u, b) { // a freelancer's update, checked and passed on to the client
    const n = must(await db.prepare('SELECT n.id,t.client_id,t.ch FROM notes n JOIN tasks t ON t.id=n.task_id WHERE n.id=? AND n.queued=1').bind(id(b.id)).first()), t = text(b.text, 3000, true);
    await db.batch([db.prepare('UPDATE notes SET queued=0 WHERE id=?').bind(n.id), db.prepare('INSERT INTO updates (id,client_id,ch,date,text,created) VALUES (?,?,?,?,?,?)').bind(uid(), n.client_id, n.ch, date(b.date), t, now())]);
    return t.slice(0, 80);
  },
  async 'note.keep'(db, u, b) { await run(db.prepare('UPDATE notes SET queued=0 WHERE id=?').bind(id(b.id))); return ''; },
  async 'user.save'(db, u, b) { // admins are not made here on purpose
    const role = one(b.role, ['client', 'freelancer']), email = mail(b.email), active = b.active ? 1 : 0;
    const v = [email, text(b.name, 120, true), role, role === 'client' ? must(await db.prepare('SELECT id FROM clients WHERE id=?').bind(id(b.client)).first()).id : null, one(b.lang, LANGS), text(b.langs, 200), text(b.does, 200), active];
    const twin = await db.prepare('SELECT id FROM users WHERE email=?').bind(email).first();
    if (twin && twin.id !== b.id) throw new Refuse('email_taken');
    if (b.id) {
      const old = must(await db.prepare("SELECT id,email,role,client_id FROM users WHERE id=? AND role<>'admin'").bind(id(b.id)).first());
      await db.prepare('UPDATE users SET email=?,name=?,role=?,client_id=?,lang=?,langs=?,does=?,active=? WHERE id=?').bind(...v, old.id).run();
      if (!active || old.email !== email || old.role !== role || old.client_id !== v[3]) await db.batch([db.prepare('DELETE FROM sessions WHERE user_id=?').bind(old.id), db.prepare('DELETE FROM codes WHERE user_id=?').bind(old.id)]);
    } else await db.prepare('INSERT INTO users (email,name,role,client_id,lang,langs,does,active,id,created) VALUES (?,?,?,?,?,?,?,?,?,?)').bind(...v, uid(), now()).run();
    return `${v[1]}, ${email}${active ? '' : ', access off'}`;
  },
  async 'user.delete'(db, u, b) { return must(await db.prepare("DELETE FROM users WHERE id=? AND role<>'admin' RETURNING email").bind(id(b.id)).first()).email; },
  async 'user.invite'(db, u, b, x) {
    const p = must(await db.prepare("SELECT email,name,lang FROM users WHERE id=? AND active=1 AND role<>'admin'").bind(id(b.id)).first()), m = MAIL[p.lang].invite;
    if (!(await send(x.env, p.email, m[0], [fill(m[1], { n: p.name }), m[2]], [m[3], `${x.origin}/portal`]))) throw new Refuse('not_sent', 502);
    return p.email;
  },
};
// Reads the page of an event elsewhere and gives back what it says, to fill in the form. Nothing is saved.
const READ = { async 'event.read'(db, u, b, x) { x.page = await fetchEvent(link(text(b.link, 500, true)), new URL(x.origin).hostname); return x.page.link; } };
const CAN = { admin: { ...ADMIN, ...NEWS, ...AUDIT, ...EVENTS, ...LEADS, ...AGENT, ...TALENT, ...BOOKS, ...READ, ...WEB, ...TICKETS }, client: CLIENT, freelancer: FREELANCER };

// ---------- entry ----------
export async function portalApi(request, env, ctx, url) {
  const what = url.pathname.slice('/api/portal/'.length), ip = request.headers.get('cf-connecting-ip') || 'local';
  try {
    if (what === 'state' && request.method === 'GET') {
      const user = await whoIs(env, request);
      return user ? reply(await state(env, user)) : reply({ error: 'login' }, 401);
    }
    if (what === 'lead' && request.method === 'GET') { // one lead with its people, timeline and drafts, only for the admin
      const user = await whoIs(env, request); if (!user) return reply({ error: 'login' }, 401);
      if (user.role !== 'admin') throw new Refuse('forbidden', 403);
      return reply(await leadDetail(env.PORTAL, url.searchParams.get('id')));
    }
    if (what === 'web' && request.method === 'GET') { // website statistics, only for the admin
      const user = await whoIs(env, request); if (!user) return reply({ error: 'login' }, 401);
      if (user.role !== 'admin') throw new Refuse('forbidden', 403);
      return reply(await webState(env, Number(url.searchParams.get('days'))));
    }
    if (request.method !== 'POST') throw new Refuse('method', 405);
    // Changes only from our own pages: other sites cannot send this combination with the cookie.
    if (request.headers.get('origin') !== url.origin || !(request.headers.get('content-type') || '').startsWith('application/json')) throw new Refuse('forbidden', 403);
    if (what === 'poster') { // so is a poster
      const user = await whoIs(env, request); if (!user) return reply({ error: 'login' }, 401);
      if (user.role !== 'admin') throw new Refuse('forbidden', 403);
      const raw = await request.text(); if (raw.length > 1.4e6) throw new Refuse('too_long', 413);
      let body; try { body = JSON.parse(raw); } catch { throw new Refuse('invalid'); }
      await logRow(env.PORTAL, user, 'event.poster', await savePoster(env.PORTAL, body || {}), ip).run();
      return reply(await state(env, user));
    }
    if (what === 'statement') { // a bank statement is bigger than other requests, so first see who is asking
      const user = await whoIs(env, request); if (!user) return reply({ error: 'login' }, 401);
      if (user.role !== 'admin') throw new Refuse('forbidden', 403);
      const raw = await request.text(); if (raw.length > 3.2e6) throw new Refuse('too_long', 413);
      let body; try { body = JSON.parse(raw); } catch { throw new Refuse('invalid'); }
      const got = await importWise(env, body || {});
      await logRow(env.PORTAL, user, 'wise.statement', `${got.cur}, ${got.from} to ${got.to}: ${got.added} new`, ip).run();
      return reply({ ...(await state(env, user)), got });
    }
    const raw = await request.text(); if (raw.length > 65536) throw new Refuse('too_long', 413);
    let body; try { body = JSON.parse(raw); } catch { throw new Refuse('invalid'); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Refuse('invalid');
    if (what === 'login') return await login(env, ctx, request, body, ip);
    if (what === 'verify') return await verify(env, request, body, ip);
    if (what === 'logout') {
      const key = readCookie(request, 'pl_session');
      if (key) await env.PORTAL.prepare('DELETE FROM sessions WHERE hash=?').bind(await sha(key)).run();
      return reply({ ok: true }, 200, [cookie('pl_session', '', 0)]);
    }
    if (what !== 'do') throw new Refuse('not_found', 404);
    const user = await whoIs(env, request); if (!user) return reply({ error: 'login' }, 401);
    const table = CAN[user.role];
    if (typeof body.action !== 'string' || !table || !Object.hasOwn(table, body.action)) throw new Refuse('forbidden', 403);
    const x = { env, origin: url.origin, send, warn: '' };
    const detail = await table[body.action](env.PORTAL, user, body, x);
    if (detail !== null) await logRow(env.PORTAL, user, body.action, detail, ip).run();
    return reply({ ...(await state(env, body.action === 'lang' ? { ...user, lang: body.lang } : user)), warn: x.warn, page: x.page, event: x.event, key: x.key });
  } catch (e) {
    if (e instanceof Refuse) return reply({ error: e.code }, e.status);
    console.error('portal', what, e?.message);
    return reply({ error: 'server' }, 500);
  }
}

// Strict rules for the portal pages: only our own files, no framing, nothing kept in shared caches.
export function guard(response) {
  const r = new Response(response.body, response), h = r.headers;
  h.set('content-security-policy', "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
  h.set('x-frame-options', 'DENY'); h.set('x-content-type-options', 'nosniff'); h.set('referrer-policy', 'no-referrer');
  h.set('strict-transport-security', 'max-age=31536000'); h.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
  h.set('cross-origin-opener-policy', 'same-origin'); h.set('cache-control', 'no-store'); h.set('x-robots-tag', 'noindex, nofollow');
  return r;
}
