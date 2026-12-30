// The client workspace: milestones, tasks, mind maps, results, reports, messages and files. Tables: migrations/0014_workspace.sql.
// What a client receives is chosen here, field by field. Descriptions, internal notes, drafts and names of freelancers never leave.
import { now, uid, Refuse, text, id, one, date, link } from './lib.js';

export const CHANNELS = ['plan', 'content', 'social', 'email', 'seo', 'ads', 'web', 'event', 'training', 'linkedin', 'list'];
const STATES = ['todo', 'doing', 'review', 'done'];
const must = (row) => { if (!row) throw new Refuse('not_found', 404); return row; };
const run = async (stmt) => must((await stmt.run()).meta.changes);
const line = (v, max, need) => text(v, max, need).replace(/\s+/g, ' ');
const day = (v) => (v ? date(v) : '');
const num = (v) => { const n = typeof v === 'number' ? v : Number(String(v ?? '').trim().replace(',', '.') || NaN); if (!Number.isFinite(n) || Math.abs(n) > 1e12) throw new Refuse('bad_number'); return n; };
const json = (s, or) => { try { return JSON.parse(s); } catch { return or; } };
const tz = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const list = (v, max) => { if (!Array.isArray(v)) throw new Refuse('invalid'); if (v.length > max) throw new Refuse('too_long'); return v; };

// ---------- checks of what is stored as JSON ----------
function checks(v) { const a = typeof v === 'string' ? json(v || '[]', null) : v ?? []; return JSON.stringify(list(a, 60).map((c) => ({ t: line(c?.t, 300, true), d: c?.d ? 1 : 0 }))); }
export function tree(v, left = { n: 500 }, depth = 0) { // a mind map: t text, k branches, c colour, s folded, task the task made from it
  if (!v || typeof v !== 'object' || depth > 14 || (left.n -= 1) < 0) throw new Refuse('too_long');
  const o = { t: line(v.t, 300) }, k = v.k == null ? [] : list(v.k, 200).map((x) => tree(x, left, depth + 1));
  if (k.length) o.k = k; if (Number.isInteger(v.c) && v.c > 0 && v.c < 7) o.c = v.c; if (v.s) o.s = 1; if (v.task) o.task = id(v.task);
  return o;
}
const bare = ({ task, k, ...o }) => ({ ...o, ...(k ? { k: k.map(bare) } : {}) }); // for clients: without the links to tasks
const BLOCK = {
  h: (b) => ({ x: line(b.x, 200) }), p: (b) => ({ x: text(b.x, 8000) }), say: (b) => ({ x: text(b.x, 2000) }),
  list: (b) => ({ h: line(b.h, 200), x: text(b.x, 6000), i: one(b.i || 'dot', ['dot', 'done', 'next', 'you']) }),
  chart: (b) => ({ m: id(b.m), name: line(b.name, 120), unit: line(b.unit, 20), target: num(b.target || 0), kind: one(b.kind, ['last', 'sum']), pts: list(b.pts || [], 400).map((p) => [date(p?.[0]), num(p?.[1])]), x: text(b.x, 1500) }),
  img: (b) => ({ id: id(b.id), x: line(b.x, 300) }), map: (b) => ({ m: id(b.m), name: line(b.name, 160), tree: bare(tree(b.tree)) }), tab: (b) => ({ x: text(b.x, 6000) }), link: (b) => ({ x: line(b.x, 200), u: link(b.u) }),
};
export const clean = (v) => list(v, 80).map((b) => { const t = one(b?.t, Object.keys(BLOCK)); return { t, ...BLOCK[t](b) }; });

// ---------- reading ----------
const of = (rows, c) => rows.filter((x) => x.client_id === c);
const withPoints = (ms, ps) => ms.map((m) => ({ ...m, points: ps.filter((p) => p.metric_id === m.id).map((p) => [p.date, p.value]) }));
export async function projectState(db) { // for the admin
  const [clients, steps, asks, ups, reports, tasks, notes, maps, metrics, points, messages, files] = (await db.batch([
    db.prepare('SELECT id,name,market,lang,goal,state FROM clients ORDER BY name'), db.prepare("SELECT * FROM steps ORDER BY due"), db.prepare('SELECT * FROM approvals ORDER BY created DESC'), db.prepare('SELECT * FROM updates ORDER BY date DESC, created DESC'),
    db.prepare('SELECT * FROM reports ORDER BY date DESC, created DESC'), db.prepare("SELECT * FROM tasks ORDER BY due='', due, created"), db.prepare('SELECT id,task_id,by_name,text,queued,created FROM notes ORDER BY created'),
    db.prepare('SELECT * FROM maps ORDER BY created'), db.prepare('SELECT * FROM metrics ORDER BY main DESC, created'), db.prepare('SELECT * FROM points ORDER BY date'), db.prepare('SELECT * FROM messages ORDER BY at, rowid'), db.prepare('SELECT * FROM files ORDER BY created DESC'),
  ])).map((r) => r.results), ms = withPoints(metrics, points);
  return { clients: clients.map((c) => ({ ...c, steps: of(steps, c.id), approvals: of(asks, c.id), updates: of(ups, c.id), reports: of(reports, c.id).map((r) => ({ ...r, blocks: json(r.blocks, []) })), maps: of(maps, c.id).map((m) => ({ ...m, data: json(m.data, { t: m.name }) })), metrics: of(ms, c.id), messages: of(messages, c.id), files: of(files, c.id) })),
    tasks: tasks.map((x) => ({ ...x, checks: json(x.checks, []), notes: notes.filter((n) => n.task_id === x.id) })) };
}
export async function clientState(db, c) { // for one client: only their company, only what is shared
  const [cl, steps, asks, ups, reports, tasks, maps, metrics, points, messages, files] = (await db.batch([
    db.prepare('SELECT id,name,market,lang,goal FROM clients WHERE id=?').bind(c), db.prepare('SELECT id,ch,name,due,done FROM steps WHERE client_id=? ORDER BY due').bind(c),
    db.prepare('SELECT id,name,why,link,state FROM approvals WHERE client_id=? ORDER BY created DESC').bind(c), db.prepare('SELECT id,ch,date,text,mood FROM updates WHERE client_id=? ORDER BY date DESC, created DESC LIMIT 60').bind(c),
    db.prepare("SELECT id,date,since,title,body,link,blocks FROM reports WHERE client_id=? AND state='published' ORDER BY date DESC, created DESC").bind(c),
    db.prepare("SELECT id,step_id,ch,name,start,due,state,whose,done_at,CASE WHEN whose='client' THEN brief ELSE '' END brief FROM tasks WHERE client_id=? AND (shared=1 OR whose='client') ORDER BY due='', due, created").bind(c),
    db.prepare('SELECT id,name,data FROM maps WHERE client_id=? AND shared=1 ORDER BY created').bind(c), db.prepare('SELECT id,name,unit,target,kind,main FROM metrics WHERE client_id=? ORDER BY main DESC, created').bind(c),
    db.prepare('SELECT p.* FROM points p JOIN metrics m ON m.id=p.metric_id WHERE m.client_id=? ORDER BY p.date').bind(c), db.prepare('SELECT id,task_id,by_name,ours,text,at FROM messages WHERE client_id=? ORDER BY at, rowid').bind(c),
    db.prepare('SELECT id,name,url FROM files WHERE client_id=? AND shared=1 ORDER BY created DESC').bind(c),
  ])).map((r) => r.results);
  return { ...cl[0], steps, approvals: asks, updates: ups, reports: reports.map((r) => ({ ...r, blocks: json(r.blocks, []) })), tasks, maps: maps.map((m) => ({ ...m, data: bare(json(m.data, { t: m.name })) })), metrics: withPoints(metrics, points), messages, files };
}
export async function showImage(db, user, key) { // pictures in reports: the admin, and the company they belong to
  const r = await db.prepare('SELECT client_id,data FROM images WHERE id=?').bind(id(key)).first();
  if (!r || (user.role !== 'admin' && !(user.role === 'client' && user.client_id === r.client_id))) throw new Refuse('not_found', 404);
  return new Response(new Uint8Array(r.data), { headers: { 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'", 'cache-control': 'private, max-age=86400' } });
}
export async function saveImage(db, b) { // always a JPEG that the portal has made small
  if (typeof b.data !== 'string' || b.data.length > 1.3e6) throw new Refuse('too_long', 413);
  let s; try { s = atob(b.data); } catch { throw new Refuse('invalid'); }
  const d = Uint8Array.from(s, (c) => c.charCodeAt(0)); if (d.length < 100 || d[0] !== 0xff || d[1] !== 0xd8 || d[2] !== 0xff) throw new Refuse('invalid');
  const c = must(await db.prepare('SELECT id FROM clients WHERE id=?').bind(id(b.client)).first()), key = uid();
  await db.prepare('INSERT INTO images (id,client_id,data,created) VALUES (?,?,?,?)').bind(key, c.id, d.buffer, now()).run(); return key;
}

// ---------- what the admin does ----------
const owner = async (db, i) => must(await db.prepare('SELECT id FROM clients WHERE id=?').bind(id(i)).first()).id;
const del = (table) => async (db, u, b) => { await run(db.prepare(`DELETE FROM ${table} WHERE id=?`).bind(id(b.id))); return b.id; };
const step = async (db, c, i) => (i ? must(await db.prepare('SELECT id FROM steps WHERE id=? AND client_id=?').bind(id(i), c).first()).id : null);
const worker = async (db, i) => (i ? must(await db.prepare("SELECT id FROM users WHERE id=? AND role IN ('freelancer','admin')").bind(id(i)).first()).id : null);
const later = (d, every) => { const x = new Date(`${d || tz()}T12:00:00Z`), n = x.getUTCDate(); if (every === 'week') x.setUTCDate(n + 7); else { x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + 1); x.setUTCDate(Math.min(n, new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate())); } return x.toISOString().slice(0, 10); };
// Moves a task to a status. A repeating task that is finished comes back once, for the next week or month.
export async function move(db, t, to) {
  const jobs = [db.prepare("UPDATE tasks SET state=?1,done_at=CASE WHEN ?1='done' THEN coalesce(done_at,?2) END WHERE id=?3").bind(to, now(), t.id)];
  if (to === 'done' && t.state !== 'done' && t.every) {
    jobs.push(db.prepare("INSERT INTO tasks (id,client_id,ch,who,due,state,name,brief,created,step_id,start,top,whose,shared,checks,every) SELECT ?,client_id,ch,who,?,'todo',name,brief,?,step_id,?,top,whose,shared,?,every FROM tasks WHERE id=?").bind(uid(), later(t.due, t.every), now(), t.start ? later(t.start, t.every) : '', JSON.stringify(json(t.checks, []).map((c) => ({ ...c, d: 0 }))), t.id), db.prepare("UPDATE tasks SET every='' WHERE id=?").bind(t.id));
  }
  await db.batch(jobs);
}
export const PROJECTS = {
  async 'step.save'(db, u, b) {
    const v = [one(b.ch, CHANNELS), text(b.name, 200, true), date(b.due), b.done ? 1 : 0];
    if (b.id) await run(db.prepare('UPDATE steps SET ch=?1,name=?2,due=?3,done=?4,done_at=CASE WHEN ?4=1 THEN coalesce(done_at,?5) END WHERE id=?6').bind(...v, now(), id(b.id)));
    else await db.prepare('INSERT INTO steps (ch,name,due,done,done_at,id,client_id) VALUES (?,?,?,?,?,?,?)').bind(...v, v[3] ? now() : null, uid(), await owner(db, b.client)).run();
    return `${v[1]}, ${v[2]}${v[3] ? ', done' : ''}`;
  },
  'step.delete': del('steps'),
  async 'task.save'(db, u, b) {
    const c = await owner(db, b.client), old = b.id ? must(await db.prepare('SELECT * FROM tasks WHERE id=?').bind(id(b.id)).first()) : null, whose = b.who === 'client' ? 'client' : 'team', state = one(b.state || 'todo', STATES);
    const v = { client_id: c, ch: one(b.ch, CHANNELS), who: whose === 'client' ? null : await worker(db, b.who), due: day(b.due), name: line(b.name, 200, true), brief: text(b.brief, 5000), step_id: await step(db, c, b.step), start: day(b.start), top: b.top ? 1 : 0, whose, shared: b.shared || whose === 'client' ? 1 : 0, checks: checks(b.checks), every: one(b.every || '', ['', 'week', 'month']) }, k = Object.keys(v), key = old?.id || uid(), note = text(b.note, 3000);
    if (v.start && v.due && v.start > v.due) throw new Refuse('start_late');
    if (old) await run(db.prepare(`UPDATE tasks SET ${k.map((x) => `${x}=?`).join(',')} WHERE id=?`).bind(...Object.values(v), key));
    else await db.prepare(`INSERT INTO tasks (id,created,state,done_at,${k.join(',')}) VALUES (?,?,?,?,${k.map(() => '?').join(',')})`).bind(key, now(), state, state === 'done' ? now() : null, ...Object.values(v)).run();
    if (old && old.state !== state) await move(db, { ...old, ...v }, state);
    if (note) await db.prepare('INSERT INTO notes (id,task_id,user_id,by_name,text,created) VALUES (?,?,?,?,?,?)').bind(uid(), key, u.id, u.name, note, now()).run();
    return `${v.name}: ${state}`;
  },
  async 'task.set'(db, u, b) { // one thing at a time, from the list, the board or the timeline
    const t = must(await db.prepare('SELECT * FROM tasks WHERE id=?').bind(id(b.id)).first()), k = one(b.key, ['state', 'due', 'who', 'step', 'top', 'shared']), v = b.value;
    if (k === 'state') await move(db, t, one(v, STATES));
    else if (k === 'due') { const d = day(v); if (d && t.start && t.start > d) throw new Refuse('start_late'); await db.prepare('UPDATE tasks SET due=? WHERE id=?').bind(d, t.id).run(); }
    else if (k === 'who') await db.prepare("UPDATE tasks SET who=?1,whose=?2,shared=CASE WHEN ?2='client' THEN 1 ELSE shared END WHERE id=?3").bind(v === 'client' ? null : await worker(db, v), v === 'client' ? 'client' : 'team', t.id).run();
    else if (k === 'step') await db.prepare('UPDATE tasks SET step_id=? WHERE id=?').bind(await step(db, t.client_id, v), t.id).run();
    else await db.prepare(`UPDATE tasks SET ${k}=? WHERE id=?`).bind(v || (k === 'shared' && t.whose === 'client') ? 1 : 0, t.id).run();
    return `${t.name}: ${k}`;
  },
  'task.delete': del('tasks'),
  // Many at once: a template, or a branch of a mind map. steps: [{name, due, ch, tasks: [{id, name}]}], and tasks without a milestone.
  async 'plan.add'(db, u, b) {
    const c = await owner(db, b.client), t = now(), jobs = []; let n = 0;
    const add = (x, st, ch, due) => { n += 1; if (n > 150) throw new Refuse('too_long'); jobs.push(db.prepare("INSERT INTO tasks (id,client_id,step_id,ch,due,state,name,created) VALUES (?,?,?,?,?,'todo',?,?)").bind(x.id ? id(x.id) : uid(), c, st, ch, due, line(x.name, 200, true), t)); };
    for (const s of list(b.steps || [], 30)) { const key = uid(), ch = one(s.ch || 'plan', CHANNELS), due = date(s.due); jobs.push(db.prepare('INSERT INTO steps (id,client_id,ch,name,due) VALUES (?,?,?,?,?)').bind(key, c, ch, line(s.name, 200, true), due)); for (const x of list(s.tasks || [], 100)) add(x, key, ch, ''); }
    for (const x of list(b.tasks || [], 100)) add(x, await step(db, c, x.step), 'plan', '');
    if (!jobs.length) throw new Refuse('missing');
    await db.batch(jobs); return `${n} tasks`;
  },
  async 'map.save'(db, u, b, x) {
    const name = line(b.name, 160, true), data = JSON.stringify(tree(b.data)), shared = b.shared ? 1 : 0; if (data.length > 50000) throw new Refuse('too_long');
    if (b.id) { await run(db.prepare('UPDATE maps SET name=?,data=?,shared=?,changed=? WHERE id=?').bind(name, data, shared, now(), id(b.id))); return null; } // saved while typing: not in the activity log
    x.made = uid(); await db.prepare('INSERT INTO maps (id,client_id,name,data,shared,created,changed) VALUES (?,?,?,?,?,?,?)').bind(x.made, await owner(db, b.client), name, data, shared, now(), now()).run(); return name;
  },
  'map.delete': del('maps'),
  async 'metric.save'(db, u, b) {
    const v = [line(b.name, 120, true), line(b.unit, 20), b.target ? num(b.target) : 0, one(b.kind, ['last', 'sum']), b.main ? 1 : 0], c = b.id ? must(await db.prepare('SELECT client_id FROM metrics WHERE id=?').bind(id(b.id)).first()).client_id : await owner(db, b.client);
    const first = !(await db.prepare('SELECT 1 FROM metrics WHERE client_id=?').bind(c).first()); if (first) v[4] = 1;
    await db.batch([...(v[4] ? [db.prepare('UPDATE metrics SET main=0 WHERE client_id=?').bind(c)] : []), b.id ? db.prepare('UPDATE metrics SET name=?,unit=?,target=?,kind=?,main=? WHERE id=?').bind(...v, id(b.id)) : db.prepare('INSERT INTO metrics (name,unit,target,kind,main,id,client_id,created) VALUES (?,?,?,?,?,?,?,?)').bind(...v, uid(), c, now())]);
    return v[0];
  },
  'metric.delete': del('metrics'),
  async 'point.save'(db, u, b) { const m = must(await db.prepare('SELECT id,name FROM metrics WHERE id=?').bind(id(b.metric)).first()), n = num(b.value), d = date(b.date); await db.prepare('INSERT INTO points (metric_id,date,value) VALUES (?,?,?) ON CONFLICT(metric_id,date) DO UPDATE SET value=excluded.value').bind(m.id, d, n).run(); return `${m.name}, ${d}: ${n}`; },
  async 'point.delete'(db, u, b) { await run(db.prepare('DELETE FROM points WHERE metric_id=? AND date=?').bind(id(b.metric), date(b.date))); return b.date; },
  async 'report.save'(db, u, b, x) {
    const c = await owner(db, b.client), blocks = JSON.stringify(clean(b.blocks ?? [])), state = one(b.state || 'draft', ['draft', 'published']); if (blocks.length > 60000) throw new Refuse('too_long');
    const v = [date(b.date), day(b.since), line(b.title, 200, true), blocks, state], old = b.id ? must(await db.prepare('SELECT state FROM reports WHERE id=? AND client_id=?').bind(id(b.id), c).first()) : null;
    if (old) await run(db.prepare('UPDATE reports SET date=?,since=?,title=?,blocks=?,state=? WHERE id=? AND client_id=?').bind(...v, id(b.id), c));
    else { x.made = uid(); await db.prepare('INSERT INTO reports (date,since,title,blocks,state,id,client_id,created) VALUES (?,?,?,?,?,?,?,?)').bind(...v, x.made, c, now()).run(); }
    if (b.notify && state === 'published') x.warn = await x.tellClient(c, 'report', v[2]);
    return old && old.state === state && state === 'draft' ? null : `${v[2]}: ${state}`;
  },
  'report.delete': del('reports'),
  async 'message.send'(db, u, b, x) {
    const c = await owner(db, b.client), t = b.task ? must(await db.prepare('SELECT id FROM tasks WHERE id=? AND client_id=?').bind(id(b.task), c).first()).id : null, m = text(b.text, 5000, true);
    await db.batch([db.prepare('INSERT INTO messages (id,client_id,task_id,by_name,ours,text,at,seen) VALUES (?,?,?,?,1,?,?,1)').bind(uid(), c, t, u.name, m, now()), db.prepare('UPDATE messages SET seen=1 WHERE client_id=?').bind(c)]);
    if (b.notify) x.warn = await x.tellClient(c, 'message', '');
    return 'message to the client';
  },
  async 'message.seen'(db, u, b) { await db.prepare('UPDATE messages SET seen=1 WHERE client_id=?').bind(id(b.client)).run(); return null; },
  'message.delete': del('messages'),
  async 'file.save'(db, u, b) { const n = line(b.name, 200, true), l = link(text(b.url, 500, true)), s = b.shared ? 1 : 0; if (b.id) await run(db.prepare('UPDATE files SET name=?,url=?,shared=? WHERE id=?').bind(n, l, s, id(b.id))); else await db.prepare('INSERT INTO files (id,client_id,name,url,shared,created) VALUES (?,?,?,?,?,?)').bind(uid(), await owner(db, b.client), n, l, s, now()).run(); return n; },
  'file.delete': del('files'),
};

// ---------- what a client does ----------
export const FROM_CLIENT = {
  async say(db, u, b, x) {
    const t = b.task ? must(await db.prepare("SELECT id FROM tasks WHERE id=? AND client_id=? AND (shared=1 OR whose='client')").bind(id(b.task), u.client_id).first()).id : null, m = text(b.text, 5000, true);
    const n = (await db.prepare('SELECT count(*) n, coalesce(max(CASE WHEN seen=0 THEN at END),0) last FROM messages WHERE client_id=? AND ours=0 AND at>?').bind(u.client_id, now() - 3600).first()); if (n.n >= 30) throw new Refuse('slow_down', 429);
    await db.prepare('INSERT INTO messages (id,client_id,task_id,by_name,ours,text,at) VALUES (?,?,?,?,0,?,?)').bind(uid(), u.client_id, t, u.name, m, now()).run();
    if (n.last < now() - 600) await x.tellAdmin(u, `New message from ${u.name}`, m.slice(0, 400)); // not one email for every line
    return 'message';
  },
  async 'todo.done'(db, u, b, x) {
    const t = must(await db.prepare("SELECT * FROM tasks WHERE id=? AND client_id=? AND whose='client' AND state<>'done'").bind(id(b.id), u.client_id).first());
    await move(db, t, 'done'); await db.prepare('INSERT INTO messages (id,client_id,task_id,by_name,ours,text,at) VALUES (?,?,?,?,0,?,?)').bind(uid(), u.client_id, t.id, u.name, `✓ ${t.name}`, now()).run();
    await x.tellAdmin(u, `${u.name} finished: ${t.name}`, 'It is marked as done in the portal.'); return t.name;
  },
};
