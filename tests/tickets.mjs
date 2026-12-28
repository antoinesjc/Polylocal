// Buying tickets. Local only, on an empty database: node tests/tickets.mjs /tmp/dev.log
// Plays Stripe on port 8795. .dev.vars needs TICKETS_URL=http://localhost:8795, STRIPE_TICKETS_KEY=rk_test_abc, STRIPE_TICKETS_PUBLIC=pk_test_abc, STRIPE_TICKETS_WEBHOOK=whsec_test.
import { problem } from '../worker/tickets.js'; import { readFileSync } from 'node:fs'; import { createServer } from 'node:http'; import { createHmac } from 'node:crypto'; import { execSync } from 'node:child_process';
const B = 'http://localhost:8799', LOG = process.argv[2]; let bad = 0, n = 0;
const ok = (name, pass, info = '') => { n += 1; if (!pass) { bad += 1; console.log('FAIL', name, JSON.stringify(info)); } };
const S = {}, asked = []; let down = false, refunds = {};
const srv = createServer((q, a) => { let b = ''; q.on('data', (c) => { b += c; }).on('end', () => {
  const j = (o, s = 200) => { a.writeHead(s, { 'content-type': 'application/json' }); a.end(JSON.stringify(o)); }, p = new URLSearchParams(b), m = q.url.match(/^\/v1\/checkout\/sessions\/(cs_\d+)(\/expire)?$/); asked.push([q.method, q.url, Object.fromEntries(p), q.headers]);
  if (down) return j({ error: { type: 'api_error' } }, 500);
  if (q.url === '/v1/checkout/sessions') { const id = `cs_${Object.keys(S).length + 1}`; S[id] = { id, client_secret: `${id}_secret`, status: 'open', payment_status: 'unpaid', amount_total: Number(p.get('line_items[0][price_data][unit_amount]')), currency: p.get('line_items[0][price_data][currency]'), metadata: { order: p.get('metadata[order]') }, payment_intent: null }; return j(S[id]); }
  if (m) { const s = S[m[1]]; if (!s) return j({ error: { code: 'resource_missing' } }, 404); if (m[2]) { if (s.status !== 'open') return j({ error: { type: 'invalid_request_error' } }, 400); s.status = 'expired'; } return j(s); }
  if (q.url === '/v1/refunds') { const k = p.get('payment_intent'); if (refunds[k]) return j({ error: { code: 'charge_already_refunded' } }, 400); refunds[k] = 1; return j({ id: 're_1', status: 'succeeded' }); }
  return j({}, 404);
}); }).listen(8795);
const paid = (id) => { Object.assign(S[id], { status: 'complete', payment_status: 'paid', payment_intent: `pi_${id}` }); };
const jars = {}; const cook = (j) => Object.entries(jars[j] || {}).map(([k, x]) => `${k}=${x}`).join('; '), wait = (t) => new Promise((r) => setTimeout(r, t));
const post = async (path, body, j = '', h = {}) => { const r = await fetch(B + path, { method: 'POST', headers: { origin: B, 'content-type': 'application/json', cookie: cook(j), ...h }, body: typeof body === 'string' ? body : JSON.stringify(body) }); r.headers.getSetCookie().forEach((c) => { const [k, x] = c.split(';')[0].split('='); (jars[j] ||= {})[k] = x; }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
const mails = () => readFileSync(LOG, 'utf8').split('\n').filter((x) => x.includes('MAIL'));
const enter = async (j, email) => { await post('/api/portal/login', { email }, j); await wait(700); return post('/api/portal/verify', { code: mails().filter((x) => x.includes(email)).at(-1).match(/(\d{6})/)[1] }, j); };
const act = (j, action, d = {}) => post('/api/portal/do', { action, ...d }, j), list = async (q = '') => (await (await fetch(`${B}/api/events?lang=en${q}`)).json()).events, state = async (o) => (await fetch(`${B}/api/ticket/state?order=${o}`)).json();
const sql = (q) => JSON.parse(execSync(`npx wrangler d1 execute polylocal-portal --local --persist-to /tmp/pstate --json --command "${q}"`, { stdio: 'pipe' }).toString())[0].results, forget = () => sql('DELETE FROM signups');
const hook = (type, object, { secret = 'whsec_test', t = Math.floor(Date.now() / 1000) } = {}) => { const raw = JSON.stringify({ id: 'evt_1', type, data: { object } }); return post('/api/stripe', raw, '', { origin: 'https://stripe.com', 'stripe-signature': `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${raw}`).digest('hex')}` }); };
await enter('a', 'admin@test.local');
const ev = { kind: 'workshop', date: '2099-03-01', starts: '14:00', ends: '17:00', place: 'Taipei', speak: 'zh', price: '', link: '', seats: '2', shown: '1', title_en: 'LinkedIn day', title_tw: '工作坊', title_cn: '', text_en: '', text_tw: '', text_cn: '', amount: '1,500', cur: 'TWD', refund: '48h' };

ok('save with a price', (await act('a', 'event.save', ev)).s === 200); let l = await list(); const E = l[0]; ok('price in public', E.ticket?.amount === 150000 && E.ticket.cur === 'TWD' && E.ticket.open === true && !/pk_|rk_|seats/.test(JSON.stringify(l)), l);
for (const [k, d] of Object.entries({ 'words': { amount: 'abc' }, 'minus': { amount: '-5' }, 'half dollars': { amount: '99.5' }, 'too cheap': { amount: '5' }, 'three decimals': { amount: '9.999', cur: 'EUR' }, 'currency': { cur: 'JPY' }, 'rule': { refund: 'x' }, 'shown': { shown: '3' }, 'price and link': { link: 'https://x.co/' } })) ok(`refused: ${k}`, (await act('a', 'event.save', { ...ev, ...d })).s === 400);
await act('a', 'event.save', { ...ev, title_en: 'Secret', shown: '2', amount: '1', cur: 'EUR', seats: '' }); ok('link only', (await list()).length === 1); const X = sql("SELECT id FROM events WHERE title_en='Secret'")[0].id; ok('found with the link', (await list(`&event=${X}`)).some((e) => e.id === X && e.ticket.amount === 100));
const buy = (email, more = {}, h) => post('/api/ticket', { event: E.id, name: 'Mei', company: 'Co', email, lang: 'zh-TW', ...more }, '', h);
ok('other sites cannot buy', (await buy('a@t.co', {}, { origin: 'https://evil.co' })).s === 403); ok('free form is closed for it', (await post('/api/reserve', { event: E.id, name: 'M', email: 'm@t.co', lang: 'en' })).s === 404); ok('needs a name', (await buy('a@t.co', { name: '' })).s === 400);

let r = await buy('One@t.co', { amount: 1, cur: 'eur' }); const A = r.j.order, q = asked.at(-1); ok('payment opened', r.s === 200 && r.j.secret === 'cs_1_secret' && r.j.key === 'pk_test_abc', r);
ok('what Stripe is asked', q[2]['line_items[0][price_data][unit_amount]'] === '150000' && q[2]['line_items[0][price_data][currency]'] === 'twd' && q[2].ui_mode === 'embedded' && q[2].redirect_on_completion === 'never' && q[2].locale === 'zh-TW' && q[2].customer_email === 'one@t.co' && q[2]['line_items[0][price_data][product_data][name]'] === '工作坊' && q[3]['idempotency-key'] === `order:${A}`, q[2]);
ok('30 minutes', Number(q[2].expires_at) - Date.now() / 1000 > 1800); ok('the secret key stays here', !JSON.stringify(r.j).includes('rk_')); ok('not paid yet', (await state(A)).state === 'held');
r = await buy('one@t.co'); const A2 = r.j.order; ok('starting again closes the old payment', r.s === 200 && S.cs_1.status === 'expired' && (await state(A)).state === 'expired');
const two = (await buy('two@t.co')).j.order; ok('kept places count', (await buy('three@t.co')).s === 409 && (await list())[0].full === true);
await post('/api/ticket/state', { order: two }); ok('closing the window gives the place back', S.cs_3.status === 'expired' && (await list())[0].full === false);

// ---- messages
const m0 = mails().length; paid('cs_2');
ok('wrong signature', (await hook('checkout.session.completed', S.cs_2, { secret: 'x' })).s === 400); ok('old message', (await hook('checkout.session.completed', S.cs_2, { t: 1 })).s === 400); ok('no signature', (await post('/api/stripe', {})).s === 400); ok('nothing booked by those', sql('SELECT count(*) n FROM seats')[0].n === 0);
ok('message works', (await hook('checkout.session.completed', S.cs_2)).s === 200); await wait(500); ok('booked', (await state(A2)).state === 'paid' && sql(`SELECT count(*) n FROM seats WHERE id='${A2}'`)[0].n === 1);
await hook('checkout.session.completed', S.cs_2); await wait(400); const got = mails().slice(m0); ok('one ticket and one alert', got.length === 2 && got.some((x) => x.includes('one@t.co') && x.includes('你的票券')) && got.some((x) => x.includes('Ticket sold')), got);
ok('one ticket per address', (await buy('one@t.co')).s === 410); ok('unknown payment is fine', (await hook('checkout.session.completed', { id: 'cs_99' })).s === 200);
forget(); const four = (await buy('four@t.co')).j.order; S.cs_4.amount_total = 100; paid('cs_4'); ok('wrong amount is not a ticket', (await state(four)).state === 'held'); S.cs_4.amount_total = 150000; await Promise.all([state(four), state(four), hook('checkout.session.completed', S.cs_4)]); await wait(400);
ok('page and message at the same time', sql(`SELECT count(*) n FROM seats WHERE id='${four}'`)[0].n === 1 && mails().filter((x) => x.includes('four@t.co')).length === 1); ok('sold out', (await buy('five@t.co')).s === 409);

// ---- admin
r = await act('a', 'seat.delete', { id: A2 }); ok('paid people are not just removed', r.s === 409); ok('event with tickets stays', (await act('a', 'event.delete', { id: E.id })).s === 409);
sql("INSERT INTO users (id,email,name,role,created) VALUES ('00000000-0000-4000-8000-0000000000f1','free@test.local','F','freelancer',0)"); await enter('f', 'free@test.local'); ok('refund only by the admin', (await act('f', 'ticket.refund', { id: A2 })).s === 403 && (await act('', 'ticket.refund', { id: A2 })).s === 401);
r = await act('a', 'ticket.refund', { id: A2 }); const e2 = r.j.events.find((e) => e.id === E.id); ok('refund', r.s === 200 && refunds.pi_cs_2 && e2.people.length === 1 && e2.orders.find((o) => o.id === A2).state === 'refunded', r.s); ok('the person is told', mails().some((x) => x.includes('one@t.co') && x.includes('退款')));
ok('not twice', (await act('a', 'ticket.refund', { id: A2 })).s === 404); await hook('charge.refunded', { id: 'ch', refunded: false, payment_intent: 'pi_cs_4' }); ok('part of it back keeps the place', (await state(four)).state === 'paid'); await hook('charge.refunded', { id: 'ch', refunded: true, payment_intent: 'pi_cs_4' }); ok('refund in Stripe itself', (await state(four)).state === 'refunded' && (await list())[0].full === false);
ok('intent never public', !JSON.stringify(await state(four)).includes('pi_'));
down = true; r = await buy('six@t.co'); ok('Stripe down', r.s === 503 && (await list())[0].full === false, r); down = false;
forget(); let last = 0; for (let i = 0; i < 13; i += 1) last = (await buy('seven@t.co')).s; ok('not endlessly', last === 429, last);
sql("UPDATE orders SET state='expired' WHERE state='held'"); ok('then the event can go', (await act('a', 'event.delete', { id: E.id })).s === 200 && sql(`SELECT count(*) n FROM orders WHERE event_id='${E.id}'`)[0].n === 0);
ok('strange questions', (await fetch(`${B}/api/ticket/state?order=x`)).status === 400 && (await fetch(`${B}/api/stripe`)).status === 405);
forget(); const soon = (d) => new Date(Date.now() + 8 * 3600e3 + d * 864e5).toISOString().slice(0, 10), eb = { ...ev, title_en: 'Mesa', seats: '', speak: 'es', amount: '250', early: '200', early_to: soon(0), ask: 'Quiero presentar' };
ok('early bird saved', (await act('a', 'event.save', eb)).s === 200); let M = (await list()).find((e) => e.title === 'Mesa'); ok('early price on its last day', M.ticket.amount === 20000 && M.ticket.later.amount === 25000 && M.speak === 'es' && M.ask === 'Quiero presentar', M);
r = await buy('e@t.co', { event: M.id, ask: true }); ok('Stripe gets the early price', asked.at(-1)[2]['line_items[0][price_data][unit_amount]'] === '20000'); const cs = Object.keys(S).at(-1); paid(cs); await state(r.j.order); await wait(400);
ok('tick is kept', sql(`SELECT ask FROM seats WHERE id='${r.j.order}'`)[0].ask === 1 && readFileSync(LOG, 'utf8').split('\n').some((x) => x.startsWith('BODY e@t.co') && x.includes('Quiero presentar') && x.includes('西班牙語') && x.includes('NT$200')));
sql(`UPDATE events SET early_to='${soon(-1)}' WHERE id='${M.id}'`); M = (await list()).find((e) => e.title === 'Mesa'); await buy('g@t.co', { event: M.id }); ok('normal price the day after', M.ticket.amount === 25000 && !M.ticket.later && asked.at(-1)[2]['line_items[0][price_data][unit_amount]'] === '25000');
for (const [k, d] of Object.entries({ 'early too high': { early: '250' }, 'early without a day': { early_to: '' }, 'early after the event': { early_to: '2099-03-02' } })) ok(k, (await act('a', 'event.save', { ...eb, ...d })).s === 400);
const env = (k, p, w) => ({ STRIPE_TICKETS_KEY: k, STRIPE_TICKETS_PUBLIC: p, STRIPE_TICKETS_WEBHOOK: w }); ok('good keys', problem(env('rk_live_a', ' pk_live_b\n', 'whsec_c')) === ''); ok('says what is wrong, not the key', /KEY contains a full secret key/.test(problem(env('sk_live_SECRET', 'pk_live_b', 'whsec_c'))) && !/SECRET/.test(problem(env('sk_live_SECRET', 'pk_live_b', 'whsec_c')).replace('STRIPE', '')) && /WEBHOOK is empty/.test(problem(env('rk_live_a', 'pk_live_b', ''))) && /tests/.test(problem(env('rk_live_a', 'pk_test_b', 'whsec_c'))));
srv.close(); console.log(`${n - bad}/${n} checks passed`); process.exit(bad ? 1 : 0);
