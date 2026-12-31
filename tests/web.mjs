// Website statistics and Search Console. Local only, on an empty database: node tests/web.mjs /tmp/dev.log
// Plays Google on port 8796. .dev.vars needs GOOGLE_URL=http://localhost:8796 and GOOGLE_KEY='{"type":"service_account",…}' with a throwaway key.
import { readFileSync } from 'node:fs'; import { createServer } from 'node:http'; import { execSync } from 'node:child_process';
import { visit, sourceName } from '../worker/web.js';
const B = 'http://localhost:8799', LOG = process.argv[2]; let bad = 0, n = 0;
const ok = (name, pass, info = '') => { n += 1; if (!pass) { bad += 1; console.log('FAIL', name, JSON.stringify(info)); } };
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36', PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const H = { 'user-agent': UA, 'sec-fetch-dest': 'document', 'sec-fetch-mode': 'navigate', 'sec-fetch-site': 'cross-site' };
const v = (path, h = {}, status = 200, method = 'GET') => { const u = new URL(path, 'https://polylocal.eu'); return visit({ method, headers: new Headers({ ...H, ...h }) }, u, status); };

ok('a page', v('/about-us').path === '/about-us' && v('/about-us').lang === 'en' && v('/about-us').source === 'Direct' && v('/').path === '/' && v('/').device === 'Computer');
ok('languages', v('/zh_TW/events').path === '/events' && v('/zh_TW/events').lang === 'tw' && v('/zh_CN/').path === '/' && v('/zh_CN').lang === 'cn');
ok('unchanged pages count too', !!v('/', {}, 304)); ok('phone', v('/', { 'user-agent': PHONE }).device === 'Phone or tablet');
ok('not counted', [v('/x', {}, 404), v('/x', {}, 301), v('/', {}, 200, 'HEAD'), v('/css/a.css'), v('/a.png'), v('/api/events'), v('/portal'), v('/unsubscribe'), v('/', { 'sec-fetch-dest': 'image' }), v('/', { 'sec-purpose': 'prefetch;prerender' }), v('/', { 'user-agent': 'Googlebot/2.1 (+http://www.google.com/bot.html)' }), v('/', { 'user-agent': '' }), v('/', { cookie: 'a=1; __Host-pl_session=abc' })].every((x) => x === null));
ok('robot without the browser headers', visit({ method: 'GET', headers: new Headers({ 'user-agent': UA }) }, new URL('https://polylocal.eu/'), 200) === null);
ok('inside the website', v('/a', { referer: 'https://polylocal.eu/', 'sec-fetch-site': 'same-origin' }).entry === 0 && v('/a', { referer: 'https://www.polylocal.eu/' }).entry === 0);
ok('sources', sourceName('www.google.com.tw') === 'Google' && sourceName('l.instagram.com') === 'Instagram' && sourceName('chatgpt.com') === 'ChatGPT' && sourceName('gemini.google.com') === 'Gemini' && sourceName('mail.google.com') === 'Email' && sourceName('t.co') === 'X' && sourceName('com.linkedin.android') === 'LinkedIn' && sourceName('www.founduz.com') === 'founduz.com' && sourceName('notgoogle.com') === 'notgoogle.com' && sourceName('') === 'Direct');
ok('utm', v('/?utm_source=chatgpt.com').source === 'ChatGPT' && v('/?utm_source=linkedin').source === 'LinkedIn' && v('/?utm_source=<script>').source === 'Direct' && v('/?email=a@b.c').path === '/');

ok('campaign', v('/?utm_source=LinkedIn&utm_campaign=January post').camp === 'January post' && v('/?utm_campaign=<b>').camp === '' && v('/?utm_source=QR code').source === 'QR code' && v('/?utm_campaign=講座').camp === '講座');
ok('page with the link, without its question mark', v('/', { referer: 'https://www.founduz.com/events/a?email=x@y.z' }).ref === 'founduz.com/events/a' && v('/', { referer: 'https://www.google.com/' }).ref === '' && v('/a', { referer: 'https://polylocal.eu/b' }).ref === '');
// ---- pretend Google
const day = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10); let sites = [], fail = false; const asked = [];
const srv = createServer((q, a) => { let b = ''; q.on('data', (c) => { b += c; }).on('end', () => {
  const j = (o, s = 200) => { a.writeHead(s, { 'content-type': 'application/json' }); a.end(JSON.stringify(o)); }; asked.push([q.method, q.url, b, q.headers.authorization || '']);
  if (q.url === '/token') return fail ? j({ error: 'invalid_grant', error_description: 'Invalid JWT Signature.' }, 400) : j({ access_token: 'ya29.secret' });
  if (q.url === '/webmasters/v3/sites') return j({ siteEntry: sites });
  const d = JSON.parse(b).dimensions; const row = (k, c, i, p) => ({ keys: k, clicks: c, impressions: i, ctr: c / i, position: p });
  if (d.length === 1) return j({ rows: [row([day(40)], 2, 20, 8), row([day(3)], 3, 30, 10), row([day(2)], 1, 10, 2)] });
  if (d[1] === 'query') return j({ rows: [row([day(3), "l'agence <b>"], 3, 30, 10), row([day(2), "l'agence <b>"], 1, 10, 2)] });
  if (d[1] === 'country') return j({ rows: [row([day(2), 'twn'], 1, 10, 2)] }); return j({});
}); }).listen(8796);

const jars = {}; const cook = (j) => Object.entries(jars[j] || {}).map(([k, x]) => `${k}=${x}`).join('; ');
const post = async (path, body, j = '') => { const r = await fetch(B + path, { method: 'POST', headers: { origin: B, 'content-type': 'application/json', cookie: cook(j) }, body: JSON.stringify(body) }); r.headers.getSetCookie().forEach((c) => { const [k, x] = c.split(';')[0].split('='); (jars[j] ||= {})[k] = x; }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
const enter = async (j, email) => { await post('/api/portal/login', { email }, j); await new Promise((r) => setTimeout(r, 700)); const m = readFileSync(LOG, 'utf8').split('\n').filter((x) => x.includes('MAIL') && x.includes(email)); return post('/api/portal/verify', { code: m.at(-1).match(/(\d{6})/)[1] }, j); };
const sql = (q) => execSync(`npx wrangler d1 execute polylocal-portal --local --persist-to /tmp/pstate --json --command "${q}"`, { stdio: 'pipe' }).toString();
const web = async (j, days = 28) => { const r = await fetch(`${B}/api/portal/web?days=${days}`, { headers: { cookie: cook(j) } }); return { s: r.status, j: await r.json() }; };
sql("INSERT INTO users (id,email,name,role,created) VALUES ('00000000-0000-4000-8000-0000000000f1','free@test.local','F','freelancer',0)");
await enter('a', 'admin@test.local'); await enter('f', 'free@test.local');

// node's fetch overwrites the sec-fetch headers, so real requests go through curl
const open = (path, ua = UA, more = '') => execSync(`curl -s -o /dev/null -w "%{http_code} %header{set-cookie}" -A "${ua}" -H "sec-fetch-dest: document" -H "sec-fetch-mode: navigate" ${more} "${B}${path}"`).toString().trim();
ok('no cookie on a page', open('/', UA, '-H "referer: https://www.google.com/"') === '200'); open('/events', UA, '-H "referer: http://localhost:8799/" -H "sec-fetch-site: same-origin"'); open('/zh_TW/events', PHONE); open('/nothing-here'); open('/', 'curl/8');
await new Promise((r) => setTimeout(r, 900));
{ const x = (await web('a')).j; ok('nobody counts before a sign of life', x.daily.at(-1).visitors === 0 && x.daily.at(-1).robots === 2 && x.sources.length === 0 && x.latest.length === 0, x.daily); }
const here = (ua, m = 'POST') => execSync(`curl -s -o /dev/null -w "%{http_code}" -X ${m} -A "${ua}" ${B}/api/here`).toString(); ok('sign of life', here(UA) === '204' && here(PHONE) === '204' && here('curl/8.0 long enough to be one') === '204'); await new Promise((r) => setTimeout(r, 700));
ok('needs a login', (await web('')).s === 401); ok('not for freelancers', (await web('f')).s === 403 && (await post('/api/portal/do', { action: 'web.sync' }, 'f')).s === 403); ok('only known periods', (await web('a', 5)).s === 400);
let r = await web('a'); const today = r.j.daily?.at(-1);
ok('counted', r.s === 200 && today.visitors === 2 && today.views === 3, r.j); ok('pages', r.j.pages[0].name === '/events' && r.j.pages[0].visitors === 2, r.j.pages); ok('sources', r.j.sources.map((x) => x.name).sort().join() === 'Direct,Google', r.j.sources);
ok('details of a source', r.j.bySource.find((x) => x.name === 'Google')?.views === 2 && r.j.bySource.find((x) => x.name === 'Google').pages[0].name === '/', r.j.bySource); ok('the way through the site', r.j.latest.length === 2 && r.j.latest.some((x) => x.source === 'Google' && x.pages.join() === '/,/events') && !JSON.stringify(r.j.latest).includes('visitor'), r.j.latest);
const rows = sql('SELECT * FROM visits'); ok('no address saved', !/127\.0\.0\.1|::1|Mozilla/.test(rows)); ok('one secret', JSON.parse(sql("SELECT count(*) n FROM web WHERE key LIKE 'salt:%'"))[0].results[0].n === 1);

// ---- Search Console
r = await post('/api/portal/do', { action: 'web.sync' }, 'a'); ok('sync answers', r.s === 200, r); r = await web('a'); ok('says who must be added', /portal@test\.iam/.test(r.j.google.error), r.j.google);
const again = async () => { sql("DELETE FROM web WHERE key='last'"); await post('/api/portal/do', { action: 'web.sync' }, 'a'); return web('a'); };
sites = [{ siteUrl: 'https://polylocal.eu/', permissionLevel: 'siteRestrictedUser' }, { siteUrl: 'sc-domain:other.com', permissionLevel: 'siteOwner' }]; r = await again();
ok('connected', r.j.google.good && !r.j.google.error && r.j.google.site === 'https://polylocal.eu/', r.j.google); ok('position is weighted', r.j.google.queries[0].name === "l'agence <b>" && r.j.google.queries[0].clicks === 4 && r.j.google.queries[0].pos === 8, r.j.google.queries);
ok('period before is there', r.j.google.daily.length === 3 && r.j.google.to === day(2)); ok('only our own site is read', asked.filter((x) => x[1].includes('searchAnalytics')).every((x) => x[1].includes('polylocal.eu'))); ok('read-only', asked.filter((x) => x[1] === '/token').every((x) => { const c = JSON.parse(Buffer.from(new URLSearchParams(x[2]).get('assertion').split('.')[1], 'base64url')); return c.scope.endsWith('webmasters.readonly'); }));
r = await again(); ok('reading twice changes nothing', r.j.google.queries[0].clicks === 4); fail = true; r = await again(); ok('an error keeps the numbers', /Invalid JWT/.test(r.j.google.error) && r.j.google.good && r.j.google.daily.length === 3, r.j.google);
ok('the key stays on the server', !/PRIVATE KEY|ya29/.test(JSON.stringify(r.j)));
ok('proof for Google', (await (await fetch(`${B}/googleb40fbdb08e4d23fe.html`, { redirect: 'manual' })).text()) === 'google-site-verification: googleb40fbdb08e4d23fe.html');
srv.close(); console.log(`${n - bad}/${n} checks passed`); process.exit(bad ? 1 : 0);
