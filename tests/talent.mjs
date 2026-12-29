// The forms on /contact and /work-with-us, and the CRM in the portal. Local only, on an empty database (see portal-security.mjs).
import { readFileSync } from 'node:fs'; import { execSync } from 'node:child_process';
const B = 'http://localhost:8799', LOG = process.argv[2]; let bad = 0, n = 0;
const ok = (name, pass, info = '') => { n += 1; if (!pass) { bad += 1; console.log('FAIL', name, info); } };
const jar = {}, cook = () => Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; '), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const post = async (path, body, h = {}) => { const r = await fetch(B + path, { method: 'POST', headers: { origin: B, 'content-type': 'application/json', cookie: cook(), ...h }, body: JSON.stringify(body) }); for (const c of r.headers.getSetCookie()) { const [k, v] = c.split(';')[0].split('='); jar[k] = v; } return { s: r.status, j: await r.json().catch(() => ({})) }; };
const sql = (q) => execSync(`npx wrangler d1 execute polylocal-portal --local --persist-to /tmp/pstate --command "${q}"`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString(), fresh = () => sql('DELETE FROM signups');
const act = (action, d = {}) => post('/api/portal/do', { action, ...d }), S = async () => (await fetch(`${B}/api/portal/state`, { headers: { cookie: cook() } })).json();
await post('/api/portal/login', { email: 'admin@test.local' }); await wait(600); await post('/api/portal/verify', { code: readFileSync(LOG, 'utf8').split('\n').filter((x) => x.includes('MAIL')).at(-1).match(/(\d{6})/)[1] });
// ---- contact
const C = { lang: 'zh-TW', name: 'Lin', company: '', email: 'Lin@Test.local', message: 'Hello\nwe sell <b>pumps</b>' };
ok('message saved', (await post('/api/contact', C)).s === 200); let s = await S(), l = s.leads[0];
ok('it is a lead', s.leads.length === 1 && l.company === 'Lin' && l.review === 'approved' && l.state === 'new' && l.source === 'Contact form' && l.need.includes('<b>pumps') && l.notes.includes('Traditional Chinese') && l.ref.startsWith('contact:'), JSON.stringify(l));
await wait(500); let log = readFileSync(LOG, 'utf8'); ok('admin gets an email', log.includes('New message from the website: Lin'));
ok('company used', (await post('/api/contact', { ...C, company: 'Acme', email: 'other@test.local' })).s === 200 && (await S()).leads.some((x) => x.company === 'Acme'));
for (const [k, d, code] of [['no message', { message: ' ' }, 'missing'], ['no name', { name: '' }, 'missing'], ['bad email', { email: 'x' }, 'bad_email'], ['too long', { message: 'x'.repeat(3001) }, 'too_long']]) ok(k, (await post('/api/contact', { ...C, ...d })).j.error === code);
ok('spam trap', (await post('/api/contact', { ...C, trap: 'x' })).s === 200 && (await S()).leads.length === 2); ok('other site', (await post('/api/contact', C, { origin: 'https://evil.example' })).s === 403); ok('only POST', (await fetch(`${B}/api/contact`)).status === 405);
for (let i = 0; i < 3; i += 1) await post('/api/contact', C); ok('too many', (await post('/api/contact', C)).s === 429); fresh();
ok('lead becomes a client', (await act('lead.client', { id: l.id })).s === 200);
// ---- freelancers
const F = { lang: 'en', name: 'Anna', email: 'anna@test.local', base: 'Vienna, Austria', markets: 'Austria, Germany', languages: 'German (native)', skills: ['ads', 'seo', 'ads'], link: 'linkedin.com/in/anna', rate: '€50', about: 'x' };
ok('form saved', (await post('/api/freelance', F)).s === 200); s = await S(); let t = s.talent[0]; ok('in the database as new', s.talent.length === 1 && t.state === 'new' && t.skills === 'ads,seo' && t.link === 'https://linkedin.com/in/anna' && s.leads.length === 2, JSON.stringify(t));
await wait(500); ok('admin gets an email', readFileSync(LOG, 'utf8').includes('New freelancer: Anna'));
for (const [k, d] of [['script link', { link: 'javascript:alert(1)' }], ['data link', { link: 'data:text/html,x' }], ['no link', { link: '' }], ['nonsense link', { link: 'hello' }]]) ok(k, (await post('/api/freelance', { ...F, ...d })).s === 400);
fresh(); for (const [k, d] of [['unknown skill', { skills: ['constructor'] }], ['no skill', { skills: [] }], ['skill as text', { skills: 'ads' }], ['no markets', { markets: '' }], ['no languages', { languages: '' }], ['no place', { base: '' }], ['markets as a list', { markets: ['x'] }]]) ok(k, (await post('/api/freelance', { ...F, ...d })).s === 400);
ok('nothing extra saved', (await S()).talent.length === 1); ok('state cannot be chosen', (await post('/api/freelance', { ...F, state: 'pool', notes: 'hi' })).s === 200 && (await S()).talent.every((x) => x.state === 'new' && !x.notes));
ok('state', (await act('talent.state', { id: t.id, state: 'pool' })).j.talent.find((x) => x.id === t.id).state === 'pool'); ok('state checked', (await act('talent.state', { id: t.id, state: 'x' })).s === 400);
let r = await act('talent.save', { ...t, state: 'pool', skill_email: true, skill_ads: true, notes: 'Good' }); t = r.j.talent.find((x) => x.id === t.id); ok('edited', t.notes === 'Good' && t.skills === 'email,ads', t.skills); ok('added by hand', (await act('talent.save', { state: 'pool', name: 'Bo', email: 'bo@test.local' })).j.talent.length === 3); ok('bad link refused', (await act('talent.save', { ...t, link: 'javascript:1' })).j.error === 'bad_link');
ok('deleted', (await act('talent.delete', { id: t.id })).j.talent.length === 2);
delete jar.pl_session; for (const k of Object.keys(jar)) delete jar[k]; ok('nobody else reads or changes', (await fetch(`${B}/api/portal/state`)).status === 401 && (await act('talent.state', { id: t.id, state: 'no' })).s === 401);
// ---- two years
sql("UPDATE talent SET changed=1 WHERE name='Bo'"); await fetch(`${B}/cdn-cgi/handler/scheduled`); await wait(1500); const left = sql('SELECT name FROM talent'); ok('old profiles go, new ones stay', !left.includes('Bo') && left.includes('Anna'), left);
// ---- pages
for (const p of ['/contact', '/work-with-us']) for (const z of ['', '/zh_TW', '/zh_CN']) { const h = await fetch(B + z + p, { redirect: 'manual' }), x = await h.text(); ok(`page ${z}${p}`, h.status === 200 && x.includes('data-enq=') && !x.includes('id="news-pop"')); }
const home = await (await fetch(`${B}/zh_TW`)).text(), foot = home.slice(home.indexOf('ag-foot"')); ok('footer', ['/zh_TW/services', '/zh_TW/events', '/zh_TW/contact', '/zh_TW/work-with-us'].every((x) => foot.includes(`href="${x}"`)) && !/href="\/zh_TW\/(insight|about-us|contactus|how-we-work|services\/[a-z-]+)"/.test(foot) && !foot.includes('/portal#'));
ok('sitemap', (await (await fetch(`${B}/sitemap.xml`)).text()).includes('https://polylocal.eu/zh_CN/work-with-us'));
console.log(`${n - bad} of ${n} contact and freelancer checks passed`); process.exit(bad ? 1 : 0);
