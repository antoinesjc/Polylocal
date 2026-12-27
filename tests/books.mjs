// Leads, events read from a link, and accounting. Local only, on an empty database: node tests/books.mjs /tmp/dev.log
// Plays Stripe, Wise and the European Central Bank on port 8797. .dev.vars needs STRIPE_URL, WISE_URL and ECB_URL = http://localhost:8797,
// STRIPE_KEY=sk_org_live_test and WISE_TOKEN=wise-test.
import { readFileSync } from 'node:fs'; import { createServer } from 'node:http'; import { execSync } from 'node:child_process';
import { readEvent, findDate, findTimes } from '../worker/page.js'; import { check, limits } from '../worker/checks.js'; import { fromWise } from '../worker/books.js';
const B = 'http://localhost:8799', LOG = process.argv[2]; let bad = 0, n = 0;
const ok = (name, pass, info = '') => { n += 1; if (!pass) { bad += 1; console.log('FAIL', name, typeof info === 'string' ? info : JSON.stringify(info)); } };
const T = (d) => Date.parse(d) / 1000, today = new Date().toISOString().slice(0, 10), Y = today.slice(0, 4);

// ---- pretend services
const asked = []; let down = false, strong = false, wiseNow = 1390.5;
const ch = (i, d, amount, cur, country, extra = {}) => ({ id: `txn_${i}`, amount, fee: 50, net: amount - 50, currency: cur, created: T(d), type: 'charge', reporting_category: 'charge', description: 'Subscription creation', source: { object: 'charge', id: `ch_${i}`, billing_details: { address: { country } }, payment_method_details: { card: { country: 'BE' } } }, ...extra });
const all = [ch(9, `${Y}-01-20`, 2500, 'usd', 'US'), { id: 'txn_8', amount: -90000, fee: 0, currency: 'eur', created: T(`${Y}-01-12`), type: 'payout', reporting_category: 'payout', description: 'STRIPE PAYOUT', source: { object: 'payout', id: 'po_1' } }, { id: 'txn_7', amount: -1000, fee: 0, currency: 'eur', created: T(`${Y}-01-11`), type: 'refund', reporting_category: 'refund', description: 'REFUND', source: { object: 'refund', id: 're_1', charge: 'ch_1' } }, { id: 'txn_6', amount: -20, fee: 0, currency: 'eur', created: T(`${Y}-01-10`), type: 'stripe_fee', reporting_category: 'fee', description: 'Billing - Usage Fee', source: null }, ch(5, `${Y}-01-09`, 1500, 'jpy', 'JP'), ch(4, `${Y}-01-08`, 3000, 'eur', null), ch(3, `${Y}-01-07`, 100000, 'eur', 'GB'), ch(2, `${Y}-01-06`, 4000, 'eur', 'EE'), ch(1, `${Y}-01-05`, 5000, 'eur', 'FR')];
const srv = createServer((q, a) => {
  const u = new URL(q.url, 'http://x'); asked.push([q.method, u.pathname, q.headers.authorization || '', q.headers['stripe-context'] || '', q.headers['stripe-version'] || '']); const j = (o, s = 200) => { a.writeHead(s, { 'content-type': 'application/json' }); a.end(JSON.stringify(o)); };
  if (down && u.pathname.startsWith('/v1')) return j({}, 401);
  if (u.pathname === '/v1/products') return j({ data: [] }, strong ? 200 : 403);
  if (u.pathname.startsWith('/v1') && q.headers['stripe-context'] === 'acct_1TPnzV2ZmZG05VO8') return j(u.pathname === '/v1/balance' ? { available: [], pending: [] } : { data: [], has_more: false }); // Bubble Tea Island: empty
  if (u.pathname.startsWith('/v1') && q.headers['stripe-context'] !== 'acct_1TJeDOFSITwJ0tdS') return j({}, 403); // Sakura Zest: not in the organization
  if (u.pathname === '/v1/balance_transactions') { const i = all.findIndex((t) => t.id === u.searchParams.get('starting_after')) + 1; return j({ data: all.slice(i, i + 4), has_more: i + 4 < all.length }); }
  if (u.pathname === '/v1/balance') return j({ available: [{ amount: 9000, currency: 'eur' }, { amount: 12000, currency: 'usd' }], pending: [{ amount: 1000, currency: 'eur' }] });
  if (u.pathname === '/v2/profiles') return j([{ id: 1, type: 'PERSONAL', fullName: 'Polylocal Owner' }, { id: 2, type: 'BUSINESS', businessName: 'Polylocal OÜ' }]);
  if (u.pathname === '/v4/profiles/2/balances') return j([{ currency: 'EUR', type: 'STANDARD', amount: { value: wiseNow, currency: 'EUR' } }, { currency: 'TWD', type: 'STANDARD', amount: { value: 5000, currency: 'TWD' } }]);
  if (u.pathname.includes('/EXR/')) { a.writeHead(200); return a.end(`KEY,FREQ,CURRENCY,TIME_PERIOD,OBS_VALUE\nx,D,USD,${Y}-01-16,1.25\nx,D,USD,${Y}-01-19,1.6\nx,D,JPY,${Y}-01-09,150\n`); }
  return j({}, 404);
}).listen(8797);

// ---- login
const jars = {}; const cook = (j) => Object.entries(jars[j] || {}).map(([k, v]) => `${k}=${v}`).join('; ');
const post = async (path, body, j = '', h = {}) => { const r = await fetch(B + path, { method: 'POST', headers: { origin: B, 'content-type': 'application/json', cookie: cook(j), ...h }, body: JSON.stringify(body) }); r.headers.getSetCookie().forEach((c) => { const [k, v] = c.split(';')[0].split('='); (jars[j] ||= {})[k] = v; }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
const enter = async (j, email) => { await post('/api/portal/login', { email }, j); await new Promise((r) => setTimeout(r, 700)); const m = readFileSync(LOG, 'utf8').split('\n').filter((x) => x.includes('MAIL') && x.includes(email)); return post('/api/portal/verify', { code: m.at(-1).match(/(\d{6})/)[1] }, j); };
const act = (j, action, d = {}) => post('/api/portal/do', { action, ...d }, j), statement = (j, text, h) => post('/api/portal/statement', { text }, j, h);
const sql = (q) => execSync(`npx wrangler d1 execute polylocal-portal --local --persist-to /tmp/pstate --command "${q}"`, { stdio: 'pipe' }).toString();
await enter('a', 'admin@test.local');

// ---- leads
let r = await act('a', 'lead.save', { state: 'new', company: 'Acme', email: 'x@acme.tw', value: '3000', due: '2026-01-01', next: 'Call' }); ok('lead saved', r.s === 200 && r.j.leads[0].company === 'Acme' && r.j.leads[0].value === 3000, r);
const lead = r.j.leads[0].id; ok('lead needs a company', (await act('a', 'lead.save', { state: 'new', company: ' ' })).s === 400); ok('lead state is checked', (await act('a', 'lead.state', { id: lead, state: 'x' })).s === 400);
r = await act('a', 'lead.client', { id: lead }); ok('lead becomes a client', r.j.clients?.some((c) => c.name === 'Acme') && r.j.leads[0].state === 'won' && r.j.leads[0].client_id === r.j.clients[0].id); ok('only once', (await act('a', 'lead.client', { id: lead })).s === 409);
sql("INSERT INTO trainings (id,created,lang,name,company,email,topic) VALUES ('00000000-0000-4000-8000-0000000000aa',1,'en','Wu','Beta','wu@beta.tw','linkedin')");
r = await act('a', 'lead.from', { from: 'training', id: '00000000-0000-4000-8000-0000000000aa' }); ok('lead from a request', r.j.leads?.some((l) => l.company === 'Beta' && l.source === 'Training request')); ok('not twice', (await act('a', 'lead.from', { from: 'training', id: '00000000-0000-4000-8000-0000000000aa' })).s === 409);
ok('unknown origin refused', (await act('a', 'lead.from', { from: 'constructor', id: lead })).s === 400);

// ---- events from a link
ok('link must be public', (await act('a', 'event.read', { link: 'https://localhost/x' })).s === 400 && (await act('a', 'event.read', { link: 'https://10.0.0.1/' })).s === 400 && (await act('a', 'event.read', { link: 'http://example.com' })).s === 400);
const bti = readEvent('<!doctype html><html lang="en"><head><title>Chinese New Year\'s Eve · Bubble</title><meta name="description" content="Food &amp; drinks."><meta property="og:title" content="Chinese New Year&#39;s Eve"></head><body><nav><a href="/">1 January 2020</a></nav><h1>Chinese New Year\'s Eve</h1><ul><li><svg><path d="1"/></svg><span>Friday, 5 February 2027</span></li><li><span>19:00 to 22:00 (Taipei time)</span></li><li><span>Private event space (The Happ)<small>Ground floor (1F), No. 195, Section 2, Chengde Rd</small><a class="map" href="https://maps.app.goo.gl/x">Open in Maps</a></span></li><li><span>NT$688 online, NT$888 at the door</span></li></ul><script>var x="6 March 2028"</script></body></html>', 'https://e.com/a');
ok('page without event data', bti.title === "Chinese New Year's Eve" && bti.text === 'Food & drinks.' && bti.date === '2027-02-05' && bti.starts === '19:00' && bti.ends === '22:00' && bti.place === 'Private event space (The Happ), Ground floor (1F), No. 195, Section 2, Chengde Rd' && bti.price === 'NT$688 online, NT$888 at the door' && bti.lang === 'en', bti);
const ld = readEvent(`<html><script type="application/ld+json">${JSON.stringify({ '@graph': [{ '@type': 'WebPage' }, { '@type': 'BusinessEvent', name: '歐洲市場講座', startDate: '2027-03-01T18:30:00+08:00', endDate: '2027-03-01T20:00:00+08:00', location: { name: 'Hall', address: { streetAddress: 'Road 1', addressLocality: 'Taipei' } }, offers: { price: '500', priceCurrency: 'TWD' } }] })}</script></html>`, 'https://e.com');
ok('page with event data', ld.date === '2027-03-01' && ld.starts === '18:30' && ld.ends === '20:00' && ld.place === 'Hall, Road 1, Taipei' && ld.price === 'NT$500' && ld.lang === 'tw', ld);
ok('dates', ['2027年2月5日', 'Feb 5, 2027', '5th of February 2027', '2027/2/5', 'Fri 5 Feb 2027'].every((d) => findDate(d) === '2027-02-05') && findDate('31 February 2027') === '' && findDate('hello') === '');
ok('times', findTimes('7pm - 10pm').join() === '19:00,22:00' && findTimes('7 to 9:30 pm').join() === '19:00,21:30' && findTimes('19:00～22:00').join() === '19:00,22:00' && findTimes('Doors 18:30').join() === '18:30,' && findTimes('5 to 10 people')[0] === '', [findTimes('7 to 9:30 pm'), findTimes('5 to 10 people')]);

// ---- Stripe and Wise
r = await act('a', 'books.sync'); let K = r.j.books, row = (i) => K.rows.find((x) => x.id === `stripe:txn_${i}`);
ok('all pages read', K?.rows.length === all.length, r.s); ok('only GET requests', asked.every((a) => a[0] === 'GET')); ok('every Stripe request names account and version', asked.filter((a) => a[1].startsWith('/v1')).every((a) => a[3].startsWith('acct_') && a[4])); ok('only the three company accounts', new Set(asked.map((a) => a[3]).filter(Boolean)).size === 3);
ok('keys never reach the browser', !/sk_org|wise-test|acct_/.test(JSON.stringify(r.j))); ok('private Wise profile not read', !asked.some((a) => a[1].includes('/profiles/1/')));
ok('dollars at the rate before the payment', row(9).eur === Math.round(2500 / 1.6) && row(9).fee_eur === Math.round(50 / 1.6), row(9)); ok('yen has no cents', row(5).amount === 150000 && row(5).eur === 1000, row(5)); ok('refund gets the country of the sale', row(7).country === 'FR'); ok('card country as fallback', row(4).country === 'BE');
ok('categories', row(1).cat === 'sale' && row(6).cat === 'fees' && row(8).cat === 'transfer'); const flag = (k) => K.flags.find((f) => f.key === k);
ok('balances', K.owned.some((o) => o.account === 'Mandarin Zest' && o.cur === 'EUR' && o.value === 10000) && K.owned.some((o) => o.account === 'Wise' && o.cur === 'TWD' && o.eur === null)); ok('limits', K.limits.eu === 5000 - 1000 + 3000 && K.limits.ee === 4000 + 7000 && K.limits.uk === 100000, K.limits);
ok('asks for the bank statement', flag('nowise')); ok('dollars waiting', flag('idle:Mandarin Zest:USD')); ok('UK flagged', flag(`uk:${Y}`)); ok('VAT status asked', flag('vat')); ok('one account failing does not stop the others', flag('sync:Sakura Zest') && !flag('sync:Bubble Tea Island')); ok('sync twice in a row refused', (await act('a', 'books.sync')).s === 429);
const H = '"TransferWise ID",Date,Amount,Currency,Description,"Payment Reference","Running Balance","Exchange From","Exchange To","Exchange Rate","Payer Name","Payee Name","Payee Account Number",Merchant,"Card Last Four Digits","Card Holder Full Name",Attachment,Note,"Total fees"';
const w = (i, d, a, b, payer, payee, shop, what = 'x') => `${i},${d.split('-').reverse().join('-')},${a},EUR,"${what}",,${b},,,,${payer},"${payee}",,"${shop}",,,,,0`;
const one = [H, w('CARD-3', `${Y}-01-25`, -20, 1370, '', '', 'Canva'), w('CARD-2', `${Y}-01-22`, -20, 1390, '', '', 'Canva'), w('TRANSFER-2', `${Y}-01-20`, -90, 1410, '', 'Lena, ""L""', '', 'Sent money, thanks'), w('TRANSFER-1', `${Y}-01-14`, 900, 1500, 'STRIPE', '', '')].join('\r\n');
ok('statement read, oldest first', fromWise(one).map((x) => x.id.split(':')[1]).join() === 'TRANSFER-1,TRANSFER-2,CARD-2,CARD-3' && fromWise(one)[1].who === 'Lena, "L"');
r = await statement('a', one); K = r.j.books; ok('statement added', r.j.got?.added === 4, r); ok('payout found at Wise', !flag('payouts')); ok('not explained', flag('cat')?.rows.length === 3); ok('Wise moved since', flag('wise:EUR')); ok('same amount twice', K.flags.some((f) => f.key.startsWith('twice:')));
r = await statement('a', one); ok('same file again adds nothing', r.j.got.added === 0);
r = await act('a', 'money.save', { id: 'wise:CARD-2:EUR', cat: 'software', doc: '', nodoc: false, note: '', country: 'au' }); K = r.j.books; ok('same shop learns the category', K.rows.find((x) => x.id === 'wise:CARD-3:EUR').cat === 'software'); ok('invoice missing', flag('doc')?.rows.length === 2); ok('limited VAT explained with the payments', flag(`limited:${Y}`)?.rows.length === 2);
r = await act('a', 'money.save', { id: 'wise:CARD-2:EUR', cat: 'software', doc: 'https://drive.google.com/x', country: '', amount: '1', cur: 'USD' }); ok('bank data cannot be changed', r.j.books.rows.find((x) => x.id === 'wise:CARD-2:EUR').amount === -2000); ok('bank data cannot be deleted', (await act('a', 'money.delete', { id: 'wise:CARD-2:EUR' })).s === 404); ok('script link refused', (await act('a', 'money.save', { id: 'wise:CARD-2:EUR', cat: '', doc: 'javascript:x' })).s === 400);
const later = [H, w('CARD-4', `${Y}-02-10`, -20, 1300, '', '', 'Canva')].join('\n'); r = await statement('a', later); K = r.j.books; ok('missing days found', flag('gap:EUR')); ok('new statement gets the known category', K.rows.find((x) => x.id === 'wise:CARD-4:EUR').cat === 'software');
ok('changed file refused', (await statement('a', one.replace('1410', '1411'))).j.error === 'wise_sums'); ok('other file refused', (await statement('a', 'a,b\n1,2')).j.error === 'not_wise'); ok('two currencies refused', (await statement('a', `${one}\r\n${w('CARD-9', `${Y}-01-01`, 1, 1, '', '', '').replace('EUR', 'USD')}`)).j.error === 'one_currency');
r = await act('a', 'money.save', { what: 'Venue', who: 'The Happ', way: 'out', amount: '3,500.50', cur: 'twd', date: `${Y}-01-15`, cat: 'events', country: 'TW' }); K = r.j.books; ok('no rate for Taiwan dollars', flag('eur')); const hand = K.rows.find((x) => x.source === 'hand'); ok('typed by hand', hand.amount === -350050 && hand.eur === null, hand);
r = await act('a', 'money.save', { id: hand.id, what: 'Venue', who: 'The Happ', way: 'out', amount: '3500.50', cur: 'TWD', eur: '95', date: `${Y}-01-15`, cat: 'events' }); K = r.j.books; ok('value typed in', K.rows.find((x) => x.id === hand.id).eur === -9500 && !flag('eur')); ok('delete by hand', (await act('a', 'money.delete', { id: hand.id })).s === 200);
r = await act('a', 'flag.ok', { id: `uk:${Y}`, note: 'Asked, live lessons only' }); K = r.j.books; ok('marked as fine', !flag(`uk:${Y}`) && K.settled.length === 1); ok('a reason is needed', (await act('a', 'flag.ok', { id: 'x', note: '' })).s === 400); r = await act('a', 'flag.ok', { id: 'cat', note: 'x' }); K = r.j.books; ok('real gaps cannot be waved away', flag('gap:EUR') && flag('doc'));
r = await act('a', 'books.set', { vat: 'none', fy: '12-31', since: `${Y - 1}-06-01` }); K = r.j.books; ok('settings', K.set.vat === 'none' && !flag('vat')); ok('annual report', flag(`report:${Y - 1}`));
down = true; await new Promise((x) => setTimeout(x, 20500)); r = await act('a', 'books.sync'); K = r.j.books; ok('broken key: old data stays, warning shown', K.rows.length >= all.length + 5 && /refused the key/.test(flag('sync:Mandarin Zest')?.why || '') && K.accounts[0].good > 0);

down = false; strong = true; await new Promise((x) => setTimeout(x, 20500)); r = await act('a', 'books.sync'); K = r.j.books; ok('a key that can do too much is not used', /more than read/.test(flag('sync:Mandarin Zest')?.why || ''));

// ---- others see nothing
const c = r.j.clients[0].id; await act('a', 'user.save', { email: 'c@test.local', name: 'C', role: 'client', client: c, lang: 'en', active: true }); await act('a', 'user.save', { email: 'f@test.local', name: 'F', role: 'freelancer', lang: 'en', active: true }); await enter('c', 'c@test.local'); await enter('f', 'f@test.local');
for (const j of ['c', 'f']) {
  const s = JSON.stringify(await (await fetch(`${B}/api/portal/state`, { headers: { cookie: cook(j) } })).json()); ok(`${j}: no leads, no money`, s.includes('"me"') && !/"leads"|"books"|stripe:|Canva/.test(s), s.slice(0, 200));
  for (const a of ['lead.save', 'lead.state', 'lead.from', 'lead.client', 'lead.delete', 'event.read', 'books.sync', 'books.set', 'money.save', 'money.delete', 'flag.ok', 'flag.back']) ok(`${j} refused ${a}`, (await act(j, a, { id: lead })).s === 403);
  ok(`${j} refused statement`, (await statement(j, one)).s === 403);
}
ok('statement needs a login', (await statement('', one)).s === 401); ok('statement from another site refused', (await statement('a', one, { origin: 'https://evil.example' })).s === 403);

// ---- checks on their own
const m = (o) => ({ id: 'a', source: 'stripe', account: 'Mandarin Zest', at: 1, seq: 0, date: '2026-03-01', kind: 'charge', who: '', what: '', country: 'FR', cur: 'EUR', amount: 1100000, eur: 1100000, fee: 0, fee_eur: 0, bal: null, cat: 'sale', doc: '', nodoc: 0, note: '', ...o }), ask = (rows, s = {}) => check({ rows, set: { vat: 'none', fy: '12-31', since: '', ...s }, sync: { accounts: [] }, today: '2026-06-01' }).map((f) => `${f.level} ${f.key}`);
ok('EU limit passed', ask([m()]).includes('fix oss:2026')); ok('EU limit near', ask([m({ eur: 800000 })]).includes('look oss75:2026')); ok('event tickets not counted', limits([m({ account: 'Bubble Tea Island' })], '2026').eu === 0); ok('Estonian limit', ask([m({ country: 'EE', eur: 4100000 })]).includes('fix ee:2026'));
ok('lost payout', ask([m({ id: 'p', kind: 'payout', cat: 'transfer', amount: -500, eur: -500 }), m({ id: 'w', source: 'wise', date: '2026-02-01', bal: 100, amount: 100, cat: 'transfer' }), m({ id: 'x', source: 'wise', at: 2, date: '2026-04-01', bal: 200, amount: 100, cat: 'transfer' })]).includes('fix payouts'));
ok('early statements missing', ask([m({ source: 'wise', bal: 0 })], { since: '2025-06-01' }).includes('look early'));
ok('owner payments explained', ask([m({ source: 'wise', cat: 'owner', amount: -100, eur: -100, bal: 0 })]).includes('fix owner') && !ask([m({ source: 'wise', cat: 'owner', amount: -100, eur: -100, bal: 0, note: 'Dividend' })]).includes('fix owner'));
console.log(`${n - bad} of ${n} checks passed`); srv.close(); process.exit(bad ? 1 : 0);
