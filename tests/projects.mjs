// The client workspace: tasks, milestones, mind maps, results, reports, messages, files, and what a client may see of them. Local server only:
//   npx wrangler d1 execute polylocal-portal --local --persist-to /tmp/pstate --file migrations/0001_portal.sql
//   npx wrangler dev --port 8799 --persist-to /tmp/pstate > /tmp/dev.log   (with PORTAL_DEV=1 in .dev.vars)
//   node tests/projects.mjs /tmp/dev.log
import { readFileSync } from 'node:fs';
const B = 'http://localhost:8799', LOG = process.argv[2]; let bad = 0, n = 0;
const ok = (name, pass, info = '') => { n += 1; if (!pass) { bad += 1; console.log('FAIL', name, info); } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function post(what, body, jar = {}, extra = {}) {
  const r = await fetch(`${B}/api/portal/${what}`, { method: 'POST', headers: { origin: B, 'content-type': 'application/json', cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; '), ...extra }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  r.headers.getSetCookie().forEach((c) => { const [k, v] = c.split(';')[0].split('='); if (v) jar[k] = v; else delete jar[k]; });
  return { s: r.status, c: r.headers.getSetCookie(), j: await r.json().catch(() => null) };
}
const get = async (jar) => { const r = await fetch(`${B}/api/portal/state`, { headers: { cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ') } }); return { s: r.status, j: await r.json() }; };
const code = async (email) => { await wait(500); const l = readFileSync(LOG, 'utf8').split('\n').filter((x) => x.includes('MAIL') && x.includes(email)); return l.length ? l.at(-1).match(/(\d{6})/)?.[1] : null; };
async function enter(email) { const jar = {}; const a = await post('login', { email }, jar); const c = await code(email); const first = { ...jar }; const v = await post('verify', { code: c }, jar); return { jar, a, v, c, first }; }

// ---- login
const A = await enter('admin@test.local'); ok('admin logs in', A.v.s === 200);
const sc = A.v.c.find((c) => c.startsWith('__Host-pl_session')); ok('cookie flags', /HttpOnly/.test(sc) && /Secure/.test(sc) && /SameSite=Lax/.test(sc) && /Path=\//.test(sc));
const adm = (b, j = A.jar) => post('do', b, j);

const mails = async (to) => { await wait(500); return readFileSync(LOG, 'utf8').split('\n').filter((x) => x.includes('MAIL') && x.includes(to)).length; };
for (const x of ['Alpha', 'Beta']) { await adm({ action: 'client.save', name: x, market: 'Belgium', lang: 'en', goal: 'g' }); }
let S = (await get(A.jar)).j; const id = (x) => S.clients.find((c) => c.name === x).id, me = S.me.id, al = id('Alpha'), be = id('Beta'); ok('admin knows own id', !!me);
for (const x of ['alpha', 'beta']) await adm({ action: 'user.save', email: `${x}@test.local`, name: x, role: 'client', client: x === 'alpha' ? al : be, lang: 'en', active: true });
await adm({ action: 'user.save', email: 'lena@test.local', name: 'Lena', role: 'freelancer', lang: 'en', active: true }); S = (await get(A.jar)).j; const lena = S.users.find((u) => u.name === 'Lena').id;
const C = (x = 'Alpha') => S.clients.find((c) => c.name === x), Tk = (n) => S.tasks.find((t) => t.name === n), go = async (b) => { const r = await adm(b); if (r.s === 200) S = r.j; return r; };
// ---- plan and tasks
await go({ action: 'plan.add', client: al, steps: [{ name: 'Website ready', due: '2027-02-01', ch: 'web', tasks: [{ name: 'Copy' }, { name: 'Pictures' }] }], tasks: [{ name: 'Loose one' }] });
ok('plan added', C().steps.length === 1 && S.tasks.length === 3 && Tk('Copy').step_id === C().steps[0].id && Tk('Loose one').step_id === null);
const key = crypto.randomUUID(); await go({ action: 'plan.add', client: al, tasks: [{ id: key, name: 'From map', step: C().steps[0].id }] }); ok('own id kept', S.tasks.some((t) => t.id === key));
ok('milestone of another client refused', (await go({ action: 'plan.add', client: be, tasks: [{ name: 'x', step: C().steps[0].id }] })).s === 404); ok('empty plan refused', (await go({ action: 'plan.add', client: al })).s === 400);
ok('too many refused', (await go({ action: 'plan.add', client: al, steps: [1, 2].map(() => ({ name: 'x', due: '2027-01-01', tasks: Array(100).fill({ name: 'y' }) })) })).s === 400 && C().steps.length === 1);
const base = { action: 'task.save', client: al, ch: 'web', state: 'todo', due: '', start: '' };
await go({ ...base, name: 'Mine', who: me, checks: [{ t: 'one', d: 0 }, { t: 'two', d: 1 }], brief: 'internal words', note: 'team only' }); ok('for the admin, no deadline, checklist', Tk('Mine').who === me && Tk('Mine').due === '' && Tk('Mine').checks.length === 2 && Tk('Mine').notes.length === 1);
ok('start after deadline refused', (await go({ ...base, name: 'x', start: '2027-03-02', due: '2027-03-01' })).s === 400); ok('client user cannot be given a team task', (await go({ ...base, name: 'x', who: S.users.find((u) => u.name === 'alpha').id })).s === 404);
await go({ ...base, name: 'Send logo', who: 'client', brief: 'As a PNG please', due: '2027-01-20' }); ok('for the client: always shared', Tk('Send logo').whose === 'client' && Tk('Send logo').shared === 1 && Tk('Send logo').who === null);
await go({ ...base, name: 'Shared work', who: lena, shared: true, brief: 'secret brief', due: '2027-01-31', start: '2027-01-15', every: 'month', checks: [{ t: 'c', d: 1 }] });
await go({ action: 'task.set', id: Tk('Shared work').id, key: 'state', value: 'done' }); let rep = S.tasks.filter((t) => t.name === 'Shared work');
ok('monthly task comes back once', rep.length === 2 && rep.some((t) => t.state === 'todo' && t.due === '2027-02-28' && t.start === '2027-02-15' && t.checks[0].d === 0 && t.every === 'month') && rep.some((t) => t.state === 'done' && t.done_at && t.every === ''));
const dn = rep.find((t) => t.state === 'done'); await go({ action: 'task.set', id: dn.id, key: 'state', value: 'todo' }); await go({ action: 'task.set', id: dn.id, key: 'state', value: 'done' }); ok('and not twice', S.tasks.filter((t) => t.name === 'Shared work').length === 2);
await go({ action: 'task.set', id: Tk('Copy').id, key: 'who', value: lena }); await go({ action: 'task.set', id: Tk('Copy').id, key: 'due', value: '2027-01-25' }); await go({ action: 'task.set', id: Tk('Copy').id, key: 'step', value: '' }); ok('set one thing', Tk('Copy').who === lena && Tk('Copy').due === '2027-01-25' && Tk('Copy').step_id === null);
await go({ action: 'task.set', id: Tk('Pictures').id, key: 'who', value: 'client' }); ok('given to the client', Tk('Pictures').whose === 'client' && Tk('Pictures').shared === 1); await go({ action: 'task.set', id: Tk('Pictures').id, key: 'who', value: '' }); ok('taken back', Tk('Pictures').whose === 'team' && Tk('Pictures').who === null); await go({ action: 'task.set', id: Tk('Pictures').id, key: 'shared', value: 0 });
ok('unknown field refused', (await go({ action: 'task.set', id: Tk('Copy').id, key: 'client_id', value: be })).s === 400); ok('unknown state refused', (await go({ action: 'task.set', id: Tk('Copy').id, key: 'state', value: 'gone' })).s === 400);
await go({ action: 'step.save', id: C().steps[0].id, ch: 'web', name: 'Website ready', due: '2027-02-01', done: true }); ok('milestone remembers when', C().steps[0].done_at > 0);
// ---- maps
await go({ action: 'map.save', client: al, name: 'Hidden map', data: { t: 'Goal', k: [{ t: 'Secret idea', task: key, c: 2, junk: '<b>' }] } }); const m1 = S.made; ok('map kept, junk dropped', C().maps[0].data.k[0].task === key && !JSON.stringify(C().maps).includes('junk'));
await go({ action: 'map.save', client: al, name: 'Open map', data: { t: 'Goal', k: [{ t: 'Public idea', task: key }] }, shared: true });
let deep = { t: 'x' }; for (let i = 0; i < 20; i += 1) deep = { t: 'x', k: [deep] }; ok('too deep refused', (await go({ action: 'map.save', client: al, name: 'x', data: deep })).s === 400); ok('too many branches refused', (await go({ action: 'map.save', client: al, name: 'x', data: { t: 'x', k: Array(4).fill({ t: 'y', k: Array(150).fill({ t: 'z' }) }) } })).s === 400);
// ---- results
await go({ action: 'metric.save', client: al, name: 'Tickets sold', target: '300', kind: 'last' }); const mt = C().metrics[0]; ok('first number is the main one', mt.main === 1 && mt.target === 300);
await go({ action: 'point.save', metric: mt.id, date: '2027-01-10', value: '40' }); await go({ action: 'point.save', metric: mt.id, date: '2027-01-10', value: '42,5' }); await go({ action: 'point.save', metric: mt.id, date: '2027-01-03', value: '10' }); ok('one number a day, in order', JSON.stringify(C().metrics[0].points) === '[["2027-01-03",10],["2027-01-10",42.5]]');
ok('words refused as a number', (await go({ action: 'point.save', metric: mt.id, date: '2027-01-11', value: 'abc' })).s === 400); ok('empty refused as a number', (await go({ action: 'point.save', metric: mt.id, date: '2027-01-11', value: '' })).s === 400);
await go({ action: 'metric.save', client: al, name: 'Visits', kind: 'sum', main: true }); ok('only one main', C().metrics.filter((m) => m.main).length === 1);
// ---- pictures and reports
const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200)]).toString('base64'), im = await post('image', { client: al, data: jpg }, A.jar); ok('picture saved', im.s === 200 && im.j.made);
ok('not a picture refused', (await post('image', { client: al, data: Buffer.from('<svg onload=alert(1)>'.repeat(20)).toString('base64') }, A.jar)).s === 400);
const blocks = [{ t: 'h', x: 'In short' }, { t: 'p', x: 'Going well' }, { t: 'chart', m: mt.id, name: 'Tickets sold', unit: '', target: 300, kind: 'last', pts: [['2027-01-10', 42]], x: '' }, { t: 'img', id: im.j.made, x: 'c' }, { t: 'map', m: m1, name: 'M', tree: { t: 'Goal', k: [{ t: 'a', task: key }] } }, { t: 'tab', x: 'a | b' }, { t: 'link', x: 'w', u: 'https://example.com' }];
await go({ action: 'report.save', client: al, date: '2027-01-31', since: '2027-01-01', title: 'Draft report', blocks }); const dr = S.made; ok('draft with all kinds of blocks', C().reports[0].blocks.length === 7 && C().reports[0].state === 'draft' && !JSON.stringify(C().reports).includes('"task"'));
ok('unknown block refused', (await go({ action: 'report.save', client: al, date: '2027-01-31', title: 'x', blocks: [{ t: 'html', x: '<script>' }] })).s === 400); ok('bad link refused', (await go({ action: 'report.save', client: al, date: '2027-01-31', title: 'x', blocks: [{ t: 'link', u: 'javascript:alert(1)' }] })).s === 400); ok('report cannot move to another client', (await go({ action: 'report.save', id: dr, client: be, date: '2027-01-31', title: 'x', blocks: [] })).s === 404);
await go({ action: 'file.save', client: al, name: 'Secret file', url: 'https://example.com/a' }); await go({ action: 'file.save', client: al, name: 'Open file', url: 'https://example.com/b', shared: true }); ok('bad file link refused', (await go({ action: 'file.save', client: al, name: 'x', url: 'http://x.example' })).s === 400);
await go({ action: 'update.add', client: al, ch: 'web', date: '2027-01-12', text: 'On our way', mood: 'good' }); await go({ action: 'metric.save', client: be, name: 'Beta number', kind: 'last' }); await go({ action: 'message.send', client: be, text: 'Beta words' });
// ---- what the client gets
const a = await enter('alpha@test.local'), l = await enter('lena@test.local'), b = await enter('beta@test.local'); let c = (await get(a.jar)).j, sa = JSON.stringify(c);
ok('client: only shared tasks', c.client.tasks.length === 3 && c.client.tasks.every((t) => ['Send logo', 'Shared work'].includes(t.name))); ok('client: no internal words', !/internal words|team only|secret brief|Lena|Hidden map|Secret|Draft report|Beta|Loose|Mine|admin@/.test(sa)); ok('client: brief of own to-do', sa.includes('As a PNG please')); ok('client: shared map without task links', c.client.maps.length === 1 && !JSON.stringify(c.client.maps).includes('task')); ok('client: numbers, file, mood', c.client.metrics[0].points && c.client.files.length === 1 && c.client.updates[0].mood === 'good');
const before = await mails('alpha@'); await go({ action: 'report.save', id: dr, client: al, date: '2027-01-31', title: 'January', blocks, state: 'published', notify: true }); ok('client told about the report', (await mails('alpha@')) === before + 1); c = (await get(a.jar)).j; ok('client reads the report', c.client.reports[0].title === 'January' && c.client.reports[0].blocks.length === 7);
const pic = async (jar) => { const r = await fetch(`${B}/api/portal/image/${im.j.made}`, { headers: { cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ') } }); await r.arrayBuffer(); return [r.status, r.headers.get('content-type')]; };
ok('picture: own client', (await pic(a.jar))[0] === 200 && (await pic(a.jar))[1] === 'image/jpeg'); ok('picture: other client', (await pic(b.jar))[0] === 404); ok('picture: freelancer', (await pic(l.jar))[0] === 404); ok('picture: logged out', (await pic({}))[0] === 401); ok('client cannot add pictures', (await post('image', { client: al, data: jpg }, a.jar)).s === 403);
// ---- what the client does
const am = await mails('admin@'); ok('client writes', (await post('do', { action: 'say', text: 'Hello <b>', task: c.client.tasks.find((t) => t.name === 'Send logo').id }, a.jar)).s === 200); await post('do', { action: 'say', text: 'Second line' }, a.jar); ok('one email for two lines', (await mails('admin@')) === am + 1);
S = (await get(A.jar)).j; ok('admin sees it as new', C().messages.length === 2 && C().messages.every((x) => !x.seen && !x.ours)); await go({ action: 'message.seen', client: al }); ok('read', C().messages.every((x) => x.seen));
ok('no message about a hidden task', (await post('do', { action: 'say', text: 'x', task: Tk('Mine').id }, a.jar)).s === 404); ok('other client cannot finish the to-do', (await post('do', { action: 'todo.done', id: Tk('Send logo').id }, b.jar)).s === 404); ok('client cannot finish team work', (await post('do', { action: 'todo.done', id: S.tasks.find((t) => t.name === 'Shared work' && t.state === 'todo').id }, a.jar)).s === 404);
ok('client finishes the to-do', (await post('do', { action: 'todo.done', id: Tk('Send logo').id }, a.jar)).s === 200); S = (await get(A.jar)).j; ok('admin sees it done, with a message', Tk('Send logo').state === 'done' && C().messages.at(-1).text.includes('Send logo'));
ok('freelancer cannot write to clients', (await post('do', { action: 'say', text: 'x' }, l.jar)).s === 403); const lm = await mails('alpha@'); await go({ action: 'message.send', client: al, text: 'Answer', notify: true }); ok('client told about the answer', (await mails('alpha@')) === lm + 1);
let slow = 0; for (let i = 0; i < 32; i += 1) slow = (await post('do', { action: 'say', text: 'again' }, b.jar)).s; ok('no flood', slow === 429);
// ---- freelancer: ticks the list, changes nothing else
await go({ ...base, id: Tk('Copy').id, name: 'Copy', who: lena, checks: [{ t: 'first', d: 0 }, { t: 'second', d: 0 }] }); await post('do', { action: 'progress', id: Tk('Copy').id, state: 'doing', ck1: true, checks: [{ t: 'changed' }] }, l.jar); S = (await get(A.jar)).j; ok('freelancer ticks', JSON.stringify(Tk('Copy').checks) === '[{"t":"first","d":0},{"t":"second","d":1}]'); ok('freelancer: own tasks only', (await get(l.jar)).j.tasks.every((t) => ['Copy', 'Shared work'].includes(t.name)));
// ---- taking away
await go({ action: 'client.save', id: be, name: 'Beta', lang: 'en', state: 'paused' }); ok('client paused', C('Beta').state === 'paused'); await go({ action: 'step.delete', id: C().steps[0].id }); ok('tasks stay when a milestone goes', Tk('From map').step_id === null);
await go({ action: 'client.delete', id: al, confirm: 'Alpha' }); ok('client gone', !S.clients.some((x) => x.name === 'Alpha') && !S.tasks.length);
console.log(`${n - bad} of ${n} passed`); process.exit(bad ? 1 : 0);
