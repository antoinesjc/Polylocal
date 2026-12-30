// Tries to break into the portal as each role. Runs only against a local server:
//   npx wrangler d1 execute polylocal-portal --local --persist-to /tmp/pstate --file migrations/0001_portal.sql
//   npx wrangler dev --port 8799 --persist-to /tmp/pstate > /tmp/dev.log   (with PORTAL_DEV=1 in .dev.vars)
//   node tests/portal-security.mjs /tmp/dev.log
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
const unk = await post('login', { email: 'nobody@test.local' }); ok('unknown address: same answer', unk.s === A.a.s && JSON.stringify(unk.j) === JSON.stringify(A.a.j) && unk.c.length === A.a.c.length);
ok('unknown address: no email', (await code('nobody@test.local')) === null);
// ---- two companies, two clients, two freelancers
for (const x of ['Alpha', 'Beta']) await adm({ action: 'client.save', name: x, market: 'Germany', lang: 'en', goal: `${x} secret goal` });
let S = (await get(A.jar)).j; const id = (x) => S.clients.find((c) => c.name === x).id;
for (const x of ['Alpha', 'Beta']) {
  await adm({ action: 'step.save', client: id(x), ch: 'seo', name: `${x} step`, due: '2027-02-01' }); await adm({ action: 'ask.save', client: id(x), name: `${x} text`, why: '' });
  await adm({ action: 'update.add', client: id(x), ch: 'seo', date: '2027-01-02', text: `${x} news` });
  await adm({ action: 'report.save', client: id(x), date: '2027-01-31', title: `${x} report`, blocks: [{ t: 'p', x: 'x' }], state: 'published' });
  await adm({ action: 'user.save', email: `${x.toLowerCase()}@test.local`, name: x, role: 'client', client: id(x), lang: 'en', active: true });
}
for (const x of ['lena', 'marco']) await adm({ action: 'user.save', email: `${x}@test.local`, name: x, role: 'freelancer', lang: 'en', langs: 'German', active: true });
S = (await get(A.jar)).j; const U = (x) => S.users.find((u) => u.email === `${x}@test.local`).id;
await adm({ action: 'task.save', client: id('Alpha'), ch: 'seo', who: U('lena'), due: '2027-01-10', state: 'todo', name: 'Lena task', brief: 'b' });
await adm({ action: 'task.save', client: id('Beta'), ch: 'seo', who: U('marco'), due: '2027-01-10', state: 'todo', name: 'Marco task', brief: 'b' });
S = (await get(A.jar)).j; const beta = S.clients.find((c) => c.name === 'Beta'), alpha = S.clients.find((c) => c.name === 'Alpha'), task = (x) => S.tasks.find((t) => t.name === `${x} task`);
// ---- what each role receives
const a = await enter('alpha@test.local'), l = await enter('lena@test.local');
const sa = JSON.stringify((await get(a.jar)).j), sl = JSON.stringify((await get(l.jar)).j);
ok('client sees own data', sa.includes('Alpha report')); ok('client sees nothing of the other company', !sa.includes('Beta')); ok('client sees no tasks, users or log', !/Lena|marco|@test|"log"|"users"|"subs"|"letters"/.test(sa));
ok('freelancer sees own task', sl.includes('Lena task')); ok('freelancer sees nothing else', !/Marco|Beta|goal|report|@test|"users"|"subs"|"letters"|"log"/.test(sl));
// ---- crossing over
ok('client cannot approve for another company', (await post('do', { action: 'approve', id: beta.approvals[0].id }, a.jar)).s === 404);
ok('client cannot change for another company', (await post('do', { action: 'change', id: beta.approvals[0].id, text: 'x', client_id: beta.id }, a.jar)).s === 404);
ok('freelancer cannot touch another task', (await post('do', { action: 'progress', id: task('Marco').id, state: 'review', text: 'x' }, l.jar)).s === 404);
ok('freelancer cannot mark done', (await post('do', { action: 'progress', id: task('Lena').id, state: 'done' }, l.jar)).s === 400);
const all = ['client.save', 'client.delete', 'step.save', 'step.delete', 'ask.save', 'ask.again', 'ask.delete', 'update.add', 'update.delete', 'task.set', 'plan.add', 'map.save', 'map.delete', 'metric.save', 'metric.delete', 'point.save', 'point.delete', 'message.send', 'message.seen', 'message.delete', 'file.save', 'file.delete', 'report.save', 'report.delete', 'task.save', 'task.delete', 'note.send', 'note.keep', 'user.save', 'user.delete', 'user.invite', 'sub.tag', 'sub.delete', 'letter.save', 'letter.delete', 'letter.test', 'letter.send', 'letter.more', 'constructor', '__proto__', 'toString', 'hasOwnProperty'];
for (const act of all) for (const [who, j] of [['client', a.jar], ['freelancer', l.jar]]) ok(`${who} refused ${act}`, (await post('do', { action: act, id: beta.id, client: beta.id, name: 'x', role: 'admin', email: 'x@x.xx' }, j)).s === 403);
ok('client refused progress', (await post('do', { action: 'progress', id: task('Lena').id, state: 'review' }, a.jar)).s === 403); ok('freelancer refused approve', (await post('do', { action: 'approve', id: alpha.approvals[0].id }, l.jar)).s === 403);
ok('nobody becomes admin through the form', (await adm({ action: 'user.save', email: 'evil@test.local', name: 'e', role: 'admin', lang: 'en', active: true })).s === 400);
ok('admin login cannot be edited or deleted', (await adm({ action: 'user.delete', id: S.users.find((u) => u.role === 'admin').id })).s === 404);
// ---- without login, from other sites, bad input
ok('no cookie: no data', (await get({})).s === 401); ok('invented cookie', (await get({ '__Host-pl_session': 'a'.repeat(64) })).s === 401);
ok('other site refused', (await post('do', { action: 'approve', id: alpha.approvals[0].id }, a.jar, { origin: 'https://evil.example' })).s === 403);
ok('no origin refused', (await fetch(`${B}/api/portal/do`, { method: 'POST', headers: { 'content-type': 'application/json', cookie: `__Host-pl_session=${a.jar['__Host-pl_session']}` }, body: '{}' })).status === 403);
ok('form post refused', (await post('do', 'x=1', a.jar, { 'content-type': 'application/x-www-form-urlencoded' })).s === 403);
ok('sql in id refused', (await post('do', { action: 'approve', id: "' OR 1=1 --" }, a.jar)).s === 400);
ok('javascript link refused', (await adm({ action: 'ask.save', client: alpha.id, name: 'x', link: 'javascript:alert(1)' })).s === 400);
ok('huge body refused', (await adm({ action: 'update.add', text: 'x'.repeat(70000) })).s === 413);
// ---- codes
const g = {}; await post('login', { email: 'beta@test.local' }, g); const right = await code('beta@test.local');
ok('code useless in another browser', (await post('verify', { code: right }, {})).s === 401);
const wrong = right === '000000' ? '111111' : '000000'; const many = await Promise.all(Array.from({ length: 12 }, () => post('verify', { code: wrong }, { ...g }))); ok('wrong codes refused', many.every((r) => r.s === 401));
ok('right code dead after 5 wrong tries', (await post('verify', { code: right }, { ...g })).s === 401);
const b2 = await enter('beta@test.local'); ok('beta logs in with a new code', b2.v.s === 200); ok('code works once', (await post('verify', { code: b2.c }, b2.first)).s === 401);
await post('login', { email: 'beta@test.local' }); ok('fourth code within 15 minutes refused', (await post('login', { email: 'beta@test.local' })).s === 429);
// ---- nobody gets an account by themselves: every public form is used with a new address, then that address tries to log in
const stranger = 'stranger@test.local', pub = async (path, b) => (await fetch(B + path, { method: 'POST', headers: { origin: B, 'content-type': 'application/json' }, body: JSON.stringify(b) })).status;
const before = (await get(A.jar)).j.users.length;
ok('subscribe answered', (await pub('/api/subscribe', { email: stranger, lang: 'en', page: '/' })) < 500); await pub('/api/training', { lang: 'en', name: 'S', company: 'S', email: stranger, topic: 'linkedin', people: '3', place: 'Taipei' }); await pub('/api/audit', { lang: 'en', name: 'S', company: 'S', email: stranger, product: 'x', markets: ['de'] });
for (const w of ['register', 'signup', 'user', 'invite', 'user.save']) ok(`no way in through ${w}`, [401, 403, 404].includes((await post(w, { email: stranger, name: 'S', role: 'admin' }, {})).s));
ok('user.save without login refused', (await post('do', { action: 'user.save', email: stranger, name: 'S', role: 'client', client: alpha.id, lang: 'en', active: true }, {})).s === 401);
ok('no accounts were made', (await get(A.jar)).j.users.length === before);
const sj = {}; await post('login', { email: stranger }, sj); ok('no code is sent to someone who was not added', (await code(stranger)) === null); ok('and guessing does not help', (await post('verify', { code: '123456' }, sj)).s === 401);
// ---- access off, logout, delete
await post('do', { action: 'progress', id: task('Lena').id, state: 'doing', text: 'half done' }, l.jar); ok('update waits for admin', (await get(A.jar)).j.tasks.some((t) => t.notes.some((x) => x.queued)) && !JSON.stringify((await get(a.jar)).j).includes('half done'));
await adm({ action: 'user.save', id: U('lena'), email: 'lena@test.local', name: 'lena', role: 'freelancer', lang: 'en', active: false }); ok('access off works at once', (await get(l.jar)).s === 401);
const old = { ...a.jar }; await post('logout', {}, a.jar); ok('old session dead after logout', (await get(old)).s === 401);
ok('delete needs the exact name', (await adm({ action: 'client.delete', id: beta.id, confirm: 'beta' })).s === 400); ok('delete client', (await adm({ action: 'client.delete', id: beta.id, confirm: 'Beta' })).s === 200);
ok('its login dies with it', (await get(b2.jar)).s === 401); const end = (await get(A.jar)).j; ok('its data is gone', !JSON.stringify({ c: end.clients, t: end.tasks, u: end.users }).includes('Beta')); ok('log is written', end.log.length > 20);
const page = await fetch(`${B}/portal`); ok('page headers', page.status === 200 && /script-src 'self'/.test(page.headers.get('content-security-policy')) && page.headers.get('x-frame-options') === 'DENY' && page.headers.get('cache-control') === 'no-store');
console.log(`${n - bad} of ${n} checks passed`); process.exit(bad ? 1 : 0);
