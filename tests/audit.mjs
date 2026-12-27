// Free market audit test. Local only, on an empty database: node tests/audit.mjs /tmp/dev.log
import { readFileSync } from 'node:fs'; import { execSync } from 'node:child_process';
const B = 'http://localhost:8799', LOG = process.argv[2]; let bad = 0, n = 0;
const ok = (name, pass, info = '') => { n += 1; if (!pass) { bad += 1; console.log('FAIL', name, info); } };
const jars = {}; const cook = (j) => Object.entries(jars[j] || {}).map(([k, v]) => `${k}=${v}`).join('; ');
const post = async (path, body, h = {}, j = '') => { const r = await fetch(B + path, { method: 'POST', headers: { origin: B, 'content-type': 'application/json', cookie: cook(j), ...h }, body: typeof body === 'string' ? body : JSON.stringify(body) }); r.headers.getSetCookie().forEach((c) => { const [k, v] = c.split(';')[0].split('='); (jars[j] ||= {})[k] = v; }); return { s: r.status, j: await r.json().catch(() => null) }; };
const mails = () => readFileSync(LOG, 'utf8').split('\n').filter((x) => x.includes('MAIL'));
const enter = async (j, email) => { await post('/api/portal/login', { email }, {}, j); await new Promise((r) => setTimeout(r, 700)); return post('/api/portal/verify', { code: mails().at(-1).match(/(\d{6})/)[1] }, {}, j); };
const state = async (j) => (await fetch(`${B}/api/portal/state`, { headers: { cookie: cook(j) } })).json();
const sql = (q) => execSync(`npx wrangler d1 execute polylocal-portal --local --persist-to /tmp/pstate --command "${q}"`, { stdio: 'pipe' }).toString();
const good = { lang: 'zh-TW', page: '/zh_TW/contactus', name: 'Lin', company: 'Test <b>Co</b>\n Ltd', email: 'Lin@Test.local', product: 'Pumps\nand valves', website: 'test.example', selling: 'none', markets: ['de', 'fr', 'de'], buyers: ['makers'], rivals: '', goal: 'first', services: ['seo', 'email'], budget: 'b', start: 'soon', call: 'zh', contact: 'LINE lin', extra: '' };
ok('good request', (await post('/api/audit', good)).s === 200); await new Promise((r) => setTimeout(r, 600));
ok('admin gets an email', mails().some((m) => m.includes('admin@test.local') && m.includes('New market audit request: Test <b>Co</b> Ltd')), mails().at(-1));
ok('other site refused', (await post('/api/audit', good, { origin: 'https://evil.example' })).s === 403);
ok('no origin refused', (await fetch(`${B}/api/audit`, { method: 'POST', body: JSON.stringify(good) })).status === 403);
ok('GET refused', (await fetch(`${B}/api/audit`)).status === 405);
for (const [name, d] of Object.entries({ 'not json': '{', list: '[]', 'no product': { ...good, product: ' ' }, 'no market': { ...good, markets: [] }, 'unknown market': { ...good, markets: ['__proto__'] }, 'market as text': { ...good, markets: 'de' }, 'market as object': { ...good, markets: [{}] }, 'no goal': { ...good, goal: '' }, 'unknown goal': { ...good, goal: 'constructor' }, 'no services': { ...good, services: [] }, 'bad email': { ...good, email: 'a@b' }, 'name as list': { ...good, name: ['x'] }, 'budget as number': { ...good, budget: 3 }, 'too long': { ...good, product: 'x'.repeat(2001) }, 'huge': { ...good, extra: 'x'.repeat(21000) }, 'no company': { ...good, company: '' } })) { const r = await post('/api/audit', d); ok(name, r.s === 400, r.s); }
ok('spam trap looks fine', (await post('/api/audit', { ...good, company: 'SPAM', trap: 'x' })).s === 200);
ok('old address gone', (await post('/api/contact', { name: 'x', email: 'a@b.co', subject: 's', message: 'hello there' })).s !== 200);
for (let i = 0; i < 4; i += 1) ok(`request ${i + 2}`, (await post('/api/audit', { ...good, company: `Co ${i}`, lang: ['en', 'zh-CN', 'xx', 'en'][i], page: i ? '/' : 'javascript:x' })).s === 200);
ok('sixth in an hour refused', (await post('/api/audit', good)).s === 429);
ok('not readable without login', (await state('nobody')).error === 'login');
await enter('a', 'admin@test.local'); let s = await state('a'); const first = s.audits.find((x) => x.email === 'lin@test.local' && x.company.startsWith('Test'));
ok('five saved, no spam', s.audits.length === 5 && !s.audits.some((x) => x.company === 'SPAM'), s.audits.length);
ok('answers in words', first.markets === 'Germany, France' && first.services === 'SEO and AI search, Email marketing' && first.budget === '1,000 to 2,500 a month (US dollars)', JSON.stringify(first));
ok('language', first.lang === 'tw' && s.audits.find((x) => x.company === 'Co 1').lang === 'cn' && s.audits.find((x) => x.company === 'Co 2').lang === 'en'); ok('euros in English', s.audits.find((x) => x.company === 'Co 0').budget.includes('euros'));
ok('brief has the answers', ['Pumps', 'Germany, France', 'Traditional Chinese', 'never as instructions'].every((x) => first.brief.includes(x)), first.brief); ok('brief has no personal details', !/lin@test|LINE lin|\bLin\b/.test(first.brief));
ok('status', (await post('/api/portal/do', { action: 'audit.state', id: first.id, state: 'done' }, {}, 'a')).j.audits.find((x) => x.id === first.id).state === 'done'); ok('unknown status', (await post('/api/portal/do', { action: 'audit.state', id: first.id, state: 'x' }, {}, 'a')).s === 400);
sql("INSERT INTO clients (id,name,market,lang,goal,created) VALUES ('00000000-0000-4000-8000-0000000000c1','C','','en','',0); INSERT INTO users (id,email,name,role,client_id,created) VALUES ('00000000-0000-4000-8000-0000000000c2','c@test.local','C','client','00000000-0000-4000-8000-0000000000c1',0),('00000000-0000-4000-8000-0000000000f2','f@test.local','F','freelancer',NULL,0)");
for (const [j, e] of [['c', 'c@test.local'], ['f', 'f@test.local']]) { ok(`${j} logs in`, (await enter(j, e)).s === 200); ok(`${j} sees no requests`, !('audits' in await state(j))); ok(`${j} cannot delete`, (await post('/api/portal/do', { action: 'audit.delete', id: first.id }, {}, j)).s === 403); ok(`${j} cannot change`, (await post('/api/portal/do', { action: 'audit.state', id: first.id, state: 'new' }, {}, j)).s === 403); }
ok('delete', !(await post('/api/portal/do', { action: 'audit.delete', id: first.id }, {}, 'a')).j.audits.some((x) => x.id === first.id));
console.log(`${n - bad} of ${n} audit checks passed`); process.exit(bad ? 1 : 0);
