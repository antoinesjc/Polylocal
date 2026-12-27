// Newsletter test with a fake mail server on port 8798. Local only, on an empty database (see portal-security.mjs), with in .dev.vars:
//   PORTAL_DEV=1  RESEND_API_KEY=local-test  RESEND_URL=http://localhost:8798
import { createServer } from 'node:http'; import { readFileSync } from 'node:fs'; import { execSync } from 'node:child_process';
const B = 'http://localhost:8799', LOG = process.argv[2]; let bad = 0, n = 0, mode = 'ok'; const got = [], keys = new Set();
createServer((q, r) => { let s = ''; q.on('data', (c) => { s += c; }); q.on('end', () => {
  const k = q.headers['idempotency-key']; if (mode === 'down' || (mode === 'second' && k?.endsWith('-1'))) { r.writeHead(500); return r.end('{}'); }
  if (k && keys.has(k)) { r.writeHead(409); return r.end('{"name":"invalid_idempotent_request"}'); } if (k) keys.add(k);
  got.push({ k, mails: JSON.parse(s) }); r.writeHead(200, { 'content-type': 'application/json' }); r.end('{"data":[]}'); }); }).listen(8798);
const ok = (name, pass, info = '') => { n += 1; if (!pass) { bad += 1; console.log('FAIL', name, info); } };
const jar = {}; const cook = () => Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ');
const post = async (path, body, h = {}) => { const r = await fetch(B + path, { method: 'POST', headers: { origin: B, 'content-type': 'application/json', cookie: cook(), ...h }, body: JSON.stringify(body) }); r.headers.getSetCookie().forEach((c) => { const [k, v] = c.split(';')[0].split('='); jar[k] = v; }); return { s: r.status, j: await r.json().catch(() => null) }; };
const act = (action, d = {}) => post('/api/portal/do', { action, ...d }); const S = async () => (await fetch(`${B}/api/portal/state`, { headers: { cookie: cook() } })).json();
const sub = (email, lang, page = '/') => post('/api/subscribe', { email, lang, page });
await post('/api/portal/login', { email: 'admin@test.local' }); await new Promise((r) => setTimeout(r, 600));
await post('/api/portal/verify', { code: readFileSync(LOG, 'utf8').split('\n').filter((x) => x.includes('MAIL')).at(-1).match(/(\d{6})/)[1] });
// sign-up and tags
ok('en', (await sub('A@Test.local', 'en')).s === 200); await sub('b@test.local', 'zh-TW', '/zh_TW/services'); await sub('c@test.local', 'zh-CN', '/zh_CN'); await sub('d@test.local', '__proto__');
let s = await S(); const who = (e) => s.subs.find((x) => x.email === e);
ok('tags', who('a@test.local').lang === 'en' && who('b@test.local').lang === 'tw' && who('c@test.local').lang === 'cn' && who('d@test.local').lang === 'en'); ok('page kept', who('b@test.local').page === '/zh_TW/services');
ok('leave key never reaches the browser', !JSON.stringify(s).includes('leave_key'));
ok('bad address', (await sub('nope', 'en')).s === 400); ok('spam trap', (await post('/api/subscribe', { email: 'bot@test.local', website: 'x' })).s === 200 && !(await S()).subs.some((x) => x.email === 'bot@test.local'));
ok('other site refused', (await post('/api/subscribe', { email: 'e@test.local' }, { origin: 'https://evil.example' })).s === 403);
ok('markup in page dropped', (await sub('f@test.local', 'en', '/<script>')).s === 200 && (await S()).subs.find((x) => x.email === 'f@test.local').page === '');
await sub('a@test.local', 'zh-TW'); s = await S(); ok('same address again: one row, latest language', s.subs.filter((x) => x.email === 'a@test.local').length === 1 && who('a@test.local').lang === 'tw');
await act('sub.tag', { id: who('a@test.local').id, lang: 'en' }); s = await S(); ok('tag changed by hand', who('a@test.local').lang === 'en');
for (let i = 0; i < 6; i += 1) await sub(`x${i}@test.local`, 'en'); ok('too many from one connection refused', (await sub('y@test.local', 'en')).s === 429);
// writing and testing
await act('letter.save', { lang: 'en', subject: 'Hello <b>', body: '# Title\n\nFirst & second <script>alert(1)</script>\n\n- one\n- two\n\n[site](https://polylocal.eu) [bad](javascript:alert(1))' }); s = await S(); let L = s.letters[0];
await act('letter.test', { id: L.id }); ok('test goes only to the admin', got.length === 1 && got[0].mails.length === 1 && got[0].mails[0].to[0] === 'admin@test.local' && got[0].mails[0].subject.startsWith('[Test]'));
const h = got[0].mails[0].html; ok('text is safe and formatted', !h.includes('<script>') && !h.includes('href="javascript') && h.includes('<h2') && h.includes('<li') && h.includes('href="https://polylocal.eu"') && h.includes('First &amp; second'));
// sending, 230 people, second batch fails
const sql = `INSERT INTO subscribers (id,email,lang,leave_key,created) WITH RECURSIVE c(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM c WHERE i<221) SELECT lower(hex(randomblob(4)))||'-0000-4000-8000-'||lower(hex(randomblob(6))),'bulk'||i||'@test.local','en',lower(hex(randomblob(32))),i FROM c`;
execSync(`npx wrangler d1 execute polylocal-portal --local --persist-to /tmp/pstate --command "${sql}"`, { stdio: 'ignore' });
s = await S(); const en = s.subs.filter((x) => x.lang === 'en' && x.state === 'on'); got.length = 0;
ok('refused when the number changed', (await act('letter.send', { id: L.id, count: en.length - 1 })).s === 409); mode = 'second';
const r1 = await act('letter.send', { id: L.id, count: en.length }); L = r1.j.letters[0]; ok('stops on failure and says so', r1.j.warn === 'not_sent' && L.state === 'sending' && L.sent === 100, JSON.stringify([L.sent, L.waiting]));
ok('cannot be started twice', (await act('letter.send', { id: L.id, count: en.length })).s === 404); ok('cannot be edited or deleted once started', (await act('letter.save', { id: L.id, lang: 'en', subject: 'x', body: 'x' })).s === 404 && (await act('letter.delete', { id: L.id })).s === 404);
// someone still waiting leaves
const sentTo = new Set(got.flatMap((g) => g.mails.map((m) => m.to[0]))); const waits = en.find((x) => !sentTo.has(x.email));
const key = JSON.parse(execSync(`npx wrangler d1 execute polylocal-portal --local --persist-to /tmp/pstate --json --command "SELECT leave_key FROM subscribers WHERE id='${waits.id}'"`).toString())[0].results[0].leave_key;
const url = `${B}/unsubscribe?k=${key}`; const page = await fetch(url); ok('opening the link does not unsubscribe', page.status === 200 && (await S()).subs.find((x) => x.id === waits.id).state === 'on' && /form method="post"/.test(await page.text()));
ok('one-click post unsubscribes', (await fetch(url, { method: 'POST', body: 'List-Unsubscribe=One-Click', headers: { 'content-type': 'application/x-www-form-urlencoded' } })).status === 200 && (await S()).subs.find((x) => x.id === waits.id).state === 'off');
ok('wrong key', (await fetch(`${B}/unsubscribe?k=${'a'.repeat(64)}`)).status === 404 && (await fetch(`${B}/unsubscribe?k=%27OR1`)).status === 404);
mode = 'ok'; await Promise.all([act('letter.more', { id: L.id }), act('letter.more', { id: L.id })]); L = (await S()).letters[0];
const all = got.flatMap((g) => g.mails); const to = all.map((m) => m.to[0]);
ok('finished', L.state === 'sent' && L.waiting === 0, JSON.stringify([L.state, L.sent, L.waiting])); ok('nobody twice', new Set(to).size === to.length, `${to.length} mails`); ok('everyone except the one who left', to.length === en.length - 1 && !to.includes(waits.email));
ok('only the right tag', !to.includes('b@test.local') && !to.includes('c@test.local')); ok('each person has an own unsubscribe link', new Set(all.map((m) => m.headers['List-Unsubscribe'])).size === all.length && all.every((m) => m.html.includes(m.headers['List-Unsubscribe'].slice(1, -1)) && m.text.includes('Unsubscribe: ')));
ok('empty tag refused after deleting', (await act('sub.delete', { id: who('c@test.local').id })).s === 200 && (await act('letter.save', { lang: 'cn', subject: 'x', body: 'x' })).s === 200 && (await act('letter.send', { id: (await S()).letters.find((x) => x.lang === 'cn').id, count: 0 })).s === 400);
console.log(`${n - bad} of ${n} newsletter checks passed`); process.exit(bad ? 1 : 0);
