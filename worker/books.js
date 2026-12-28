// Accounting: reads Stripe every day (read-only keys), Wise balances, and Wise statements uploaded as CSV; values everything in euros; runs the checks.
// Keys are Worker secrets. They are never sent to the browser. This file only ever reads from Stripe and Wise.
import { now, uid, Refuse, text, one, date, link } from './lib.js';
import { check, limits } from './checks.js';

// Polylocal OÜ's six accounts in the Stripe organization (Dec 2026): name, account, secret with its key.
// Stripe lets the key of the organization (STRIPE_KEY) into Bubble Tea Island only. The others were opened through Odoo or Luma, so each needs a key of its own.
// Four Pillars is not in the organization: that account belongs to a person, not to the company.
export const STRIPE = [['Mandarin Zest', 'acct_1TJeDOFSITwJ0tdS', 'STRIPE_KEY_MANDARIN_ZEST'], ['Bubble Tea Island', 'acct_1TPnzV2ZmZG05VO8', 'STRIPE_KEY'], ['Innym Szlakiem', 'acct_1U01BWF7HJBoY405', 'STRIPE_KEY_INNYM_SZLAKIEM'], ['Sakura Zest', 'acct_1TjfuZF9MG4ujGwE', 'STRIPE_KEY_SAKURA_ZEST'], ['Polylocal', 'acct_1TeDrc2V8ev7ICOb', 'STRIPE_KEY_POLYLOCAL'], ['Polylocal (Luma)', 'acct_1UgLWCCicQVs8lfq', 'STRIPE_KEY_LUMA']];
const STRIPE_VERSION = '2025-03-31.basil'; // a key of an organization needs a fixed version
export const CATS = ['sale', 'refund', 'otherin', 'fees', 'software', 'ads', 'freelancers', 'teachers', 'events', 'travel', 'office', 'salary', 'tax', 'other', 'dispute', 'transfer', 'owner'];
// Parts of the business. co = shared by all of them. Innym Szlakiem belongs to Mandarin Zest.
export const PROJECTS = ['mz', 'pl', 'cs', 'bti', 'sz', 'co'], BRAND = { 'Mandarin Zest': 'mz', 'Innym Szlakiem': 'mz', 'Bubble Tea Island': 'bti', 'Sakura Zest': 'sz', Polylocal: 'pl', 'Polylocal (Luma)': 'pl' };
const project = (r) => r.project || BRAND[r.account] || (['fees', 'otherin'].includes(r.cat) ? 'co' : ''); // bank fees and cashback are shared
// Facebook and others put a new number behind their name every time.
const shop = (who) => (/^(facebk|google|canva)/i.exec(who) || [who])[0].toLowerCase();
const NO_CENTS = ['BIF', 'CLP', 'DJF', 'GNF', 'JPY', 'KMF', 'KRW', 'MGA', 'PYG', 'RWF', 'UGX', 'VND', 'VUV', 'XAF', 'XOF', 'XPF'];
const PAGES = 10, day = (t) => new Date(t * 1000).toISOString().slice(0, 10), line = (v, max, need) => text(v, max, need).replace(/\s+/g, ' ');
const must = (row) => { if (!row) throw new Refuse('not_found', 404); return row; };
const read = async (db, key) => { const r = await db.prepare('SELECT value FROM books WHERE key=?').bind(key).first(); return r ? JSON.parse(r.value) : null; };
const write = (db, key, v) => db.prepare('INSERT INTO books (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(key, JSON.stringify(v));
const COLS = ['id', 'source', 'account', 'at', 'seq', 'date', 'kind', 'ref', 'what', 'who', 'country', 'cur', 'amount', 'fee', 'eur', 'fee_eur', 'bal', 'cat', 'nodoc', 'project'];
// A movement that is read again keeps what the admin typed: category, document, note, country.
const put = (db, r) => db.prepare(`INSERT INTO money (${COLS.join(',')}) VALUES (${COLS.map(() => '?').join(',')}) ON CONFLICT(id) DO UPDATE SET amount=excluded.amount,fee=excluded.fee,what=excluded.what,bal=excluded.bal,seq=excluded.seq,at=excluded.at,date=excluded.date`).bind(...COLS.map((c) => r[c] ?? (c === 'eur' || c === 'bal' ? null : ['seq', 'fee', 'fee_eur', 'nodoc'].includes(c) ? 0 : '')));

// ---------- Stripe ----------
const KIND = { charge: 'sale', payment: 'sale', refund: 'refund', payment_refund: 'refund', payment_failure_refund: 'refund', refund_failure: 'refund', stripe_fee: 'fees', tax_fee: 'fees', payout: 'transfer', payout_failure: 'transfer', payout_cancel: 'transfer' };
export function fromStripe(t, account) {
  const cur = t.currency.toUpperCase(), x = NO_CENTS.includes(cur) ? 100 : 1, s = t.source && typeof t.source === 'object' ? t.source : {};
  const card = s.payment_method_details?.card, country = s.object === 'charge' ? s.billing_details?.address?.country || card?.country || '' : '';
  const amount = t.amount * x, fee = t.fee * x, eur = cur === 'EUR';
  return { id: `stripe:${t.id}`, source: 'stripe', account, at: t.created, date: day(t.created), kind: t.type, ref: s.object === 'refund' ? s.charge || '' : s.id || (typeof t.source === 'string' ? t.source : ''), what: (t.description || '').slice(0, 200), country, cur, amount, fee, eur: eur ? amount : null, fee_eur: eur ? fee : 0, cat: /dispute/.test(t.reporting_category || '') ? 'dispute' : KIND[t.type] || '' };
}
async function get(url, key, who, more = {}) {
  let r; try { r = await fetch(url, { headers: { authorization: `Bearer ${key}`, ...more }, signal: AbortSignal.timeout(20000) }); } catch { throw new Error(`${who} did not answer.`); }
  if (r.status === 401) throw new Error(`${who} refused the key. It may have been deleted or copied incompletely.`);
  if (r.status === 403) { // pass on the reason, without any part of a key
    const why = String((await r.json().catch(() => null))?.error?.message || '').replace(/\b[a-z]{2}_(?:org_)?(?:live|test)_\S+/g, 'the key').slice(0, 240);
    throw new Error(`${who} did not allow this.${why ? ` Its reason: ${why}` : ' The key needs read access.'}`);
  }
  if (!r.ok) throw new Error(`${who} answered with error ${r.status}.`);
  return r.json();
}
const headers = (key, account) => ({ 'stripe-version': STRIPE_VERSION, ...(/^sk_org_/.test(key) ? { 'stripe-context': account } : {}) });
// Says what is wrong with a key, before it is used. The start of an account's key contains the account's number.
async function wrongKey(env, key, account, secret) {
  const org = secret === 'STRIPE_KEY';
  if (org ? !/^sk_org_/.test(key) : !/^rk_/.test(key)) return org ? 'This is not the key of the Stripe organization (it starts with sk_org_).' : 'This key must start with rk_, which is a key with limited permissions of this account.';
  const other = !org && STRIPE.find((a) => a[1] !== account && key.includes(a[1].slice(6))); if (other) return `This is the key of ${other[0]}.`;
  // Try something the portal does not need: if that works, the key can do too much.
  const r = await fetch(`${env.STRIPE_URL || 'https://api.stripe.com'}/v1/products?limit=1`, { headers: { authorization: `Bearer ${key}`, ...headers(key, account) }, signal: AbortSignal.timeout(20000) }).catch(() => null);
  return r?.ok ? 'This key can do more than read payments, so it is not used. Delete it in Stripe and create one with only “Balance Transaction Sources” on Read.' : '';
}
async function syncStripe(env, db, name, account, secret) {
  const K = `stripe:${name}`, old = (await read(db, K)) || {}, api = env.STRIPE_URL || 'https://api.stripe.com', key = env[secret].trim(), as = headers(key, account);
  try {
    const wrong = await wrongKey(env, key, account, secret); if (wrong) throw new Error(wrong);
    const newest = (await db.prepare("SELECT max(at) m FROM money WHERE source='stripe' AND account=?").bind(name).first()).m || 0;
    let cursor = old.cursor || '', until = old.cursor ? 0 : newest ? newest - 7 * 86400 : 0, more = '';
    for (let p = 0; p < PAGES; p += 1) {
      const j = await get(`${api}/v1/balance_transactions?limit=100&expand[]=data.source${cursor ? `&starting_after=${encodeURIComponent(cursor)}` : ''}`, key, 'Stripe', as);
      if (j.data.length) await db.batch(j.data.map((t) => put(db, fromStripe(t, name))));
      cursor = j.data.at(-1)?.id || ''; more = j.has_more && j.data.at(-1).created >= until ? cursor : '';
      if (!more) break;
    }
    const b = await get(`${api}/v1/balance`, key, 'Stripe', as), sum = {};
    for (const x of [...b.available, ...b.pending]) { const c = x.currency.toUpperCase(); sum[c] = (sum[c] || 0) + x.amount * (NO_CENTS.includes(c) ? 100 : 1); }
    // The refund has no country of its own: it gets the one of the sale.
    await db.prepare("UPDATE money SET country=(SELECT s.country FROM money s WHERE s.source='stripe' AND s.ref=money.ref AND s.cat='sale') WHERE cat='refund' AND country='' AND ref<>'' AND EXISTS (SELECT 1 FROM money s WHERE s.source='stripe' AND s.ref=money.ref AND s.cat='sale' AND s.country<>'')").run();
    await write(db, K, { at: now(), good: now(), cursor: more, balances: Object.entries(sum).map(([cur, value]) => ({ cur, value })) }).run();
  } catch (e) { await write(db, K, { ...old, at: now(), error: String(e.message).slice(0, 300) }).run(); }
}

// ---------- Wise ----------
async function syncWise(env, db, key) {
  const old = (await read(db, 'wise')) || {}, api = env.WISE_URL || 'https://api.wise.com';
  try {
    // The key can also see the owner's private profile. Only the company is read.
    const firms = (await get(`${api}/v2/profiles`, key, 'Wise')).filter((p) => /business/i.test(p.type)), nameOf = (p) => p.businessName || p.fullName || p.details?.name || '';
    const p = firms.find((f) => /polylocal/i.test(nameOf(f))); if (!p) throw new Error('Wise shows no business profile called Polylocal for this key.');
    const l = await get(`${api}/v4/profiles/${p.id}/balances?types=STANDARD,SAVINGS`, key, 'Wise');
    await write(db, 'wise', { at: now(), good: now(), balances: l.map((b) => ({ cur: b.currency || b.amount.currency, type: b.type || 'STANDARD', name: b.name || '', value: Math.round(b.amount.value * 100) })) }).run();
  } catch (e) { await write(db, 'wise', { ...old, at: now(), error: String(e.message).slice(0, 300) }).run(); }
}
export function csv(s) {
  const rows = []; let row = [], f = '', q = false; s = s.replace(/^\ufeff/, '');
  const sep = (s.split('\n', 1)[0].match(/;/g) || []).length > (s.split('\n', 1)[0].match(/,/g) || []).length ? ';' : ',';
  for (let i = 0; i < s.length; i += 1) { const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i += 1; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === sep) { row.push(f); f = ''; } else if (c === '\n') { row.push(f.replace(/\r$/, '')); rows.push(row); row = []; f = ''; } else f += c; }
  if (f || row.length) { row.push(f.replace(/\r$/, '')); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}
const cents = (s) => { const t = String(s ?? '').replace(/[\s,](?=\d{3}(?:\D|$))/g, '').replace(',', '.'); if (!/^[-+]?\d+(\.\d+)?$/.test(t)) return null; return Math.round(Number(t) * 100); };
// Shops whose name on the card changes with every payment, so the category cannot be learned from the name.
const SHOPS = [[/^facebk/i, 'ads'], [/^google (workspace|gsuite|cloud)/i, 'software'], [/^(canva|manychat|resend|wl \*odoo|odoo|cloudflare|anthropic|claude|openai|notion)\b/i, 'software'], [/^fiverr/i, 'freelancers']];
export function fromWise(s) { // a "balance statement" in CSV, one currency
  const [head, ...body] = csv(s), h = (head || []).map((x) => x.trim().toLowerCase()), col = (...n) => { for (const k of n) { const i = h.indexOf(k); if (i >= 0) return i; } return -1; };
  const C = { id: col('transferwise id', 'wise id', 'id'), date: col('date'), time: col('date time'), amount: col('amount'), cur: col('currency'), what: col('description'), ref: col('payment reference'), bal: col('running balance'), payer: col('payer name'), payee: col('payee name'), shop: col('merchant'), kind: col('transaction details type') };
  if ([C.id, C.date, C.amount, C.cur, C.bal].some((i) => i < 0) || !body.length) throw new Refuse('not_wise');
  let l = body.map((r) => {
    const g = (k) => (C[k] >= 0 ? (r[C[k]] || '').trim() : ''), m = g('date').match(/^(\d\d)[-/.](\d\d)[-/.](\d{4})/), d = m ? `${m[3]}-${m[2]}-${m[1]}` : g('date').slice(0, 10), amount = cents(g('amount')), bal = cents(g('bal')), cur = g('cur').toUpperCase();
    if (!/^20\d\d-\d\d-\d\d$/.test(d) || Number.isNaN(Date.parse(d)) || amount == null || bal == null || !/^[A-Z]{3}$/.test(cur) || !g('id')) throw new Refuse('not_wise');
    const who = (g('shop') || (amount > 0 ? g('payer') : g('payee'))).slice(0, 160), what = [g('what'), g('ref')].filter(Boolean).join(' / ').slice(0, 300), all = `${who} ${what}`;
    const cashback = /^BALANCE_CASHBACK/i.test(g('id')) || /^cashback$/i.test(what);
    // Payouts of Polylocal's own Stripe accounts are transfers. Gumroad also pays through Stripe, but that money is income: its sales are not in our Stripe.
    const cat = /^FEE/i.test(g('id')) || /fee/i.test(g('kind')) || /^BANK_DETAILS/i.test(g('id')) ? 'fees' : cashback ? 'otherin' : /gumroad/i.test(all) && amount > 0 ? 'sale' : /conversion/i.test(g('kind')) || /^BALANCE-/i.test(g('id')) || /^converted /i.test(what) || (amount > 0 && /\bstripe\b/i.test(all)) ? 'transfer' : (g('shop') && (SHOPS.find((x) => x[0].test(who)) || [])[1]) || '';
    return { id: `wise:${g('id')}:${cur}`, source: 'wise', account: `Wise ${cur}`, date: d, at: Date.parse(d) / 1000, kind: g('kind').toLowerCase(), what, who, cur, amount, bal, eur: cur === 'EUR' ? amount : null, cat, nodoc: cashback ? 1 : 0 };
  });
  if (new Set(l.map((r) => r.cur)).size > 1) throw new Refuse('one_currency');
  // Wise lists the newest first. The running balance tells which way round this file is.
  const follows = (x) => x.reduce((n, r, i) => n + (i && x[i - 1].bal + r.amount === r.bal ? 1 : 0), 0), back = [...l].reverse();
  if (follows(back) >= follows(l)) l = back;
  if (follows(l) !== l.length - 1) throw new Refuse('wise_sums');
  const seen = {}; // a payment and its fee can share a number
  return l.map((r, i) => { seen[r.id] = (seen[r.id] || 0) + 1; return { ...r, id: seen[r.id] > 1 ? `${r.id}:${seen[r.id]}` : r.id, seq: i }; });
}

// ---------- euros ----------
export async function value(env, db) { // rates of the European Central Bank; the last one before the payment counts
  const need = (await db.prepare("SELECT cur,min(date) d FROM money WHERE cur<>'EUR' AND (eur IS NULL OR (fee<>0 AND fee_eur=0)) GROUP BY cur").all()).results;
  const bal = ((await read(db, 'wise'))?.balances || []).map((b) => b.cur).filter((c) => c !== 'EUR' && !need.some((n) => n.cur === c)), start = [...need.map((n) => n.d), day(now())].sort()[0], curs = [...new Set([...need.map((n) => n.cur), ...bal])].filter((c) => /^[A-Z]{3}$/.test(c));
  if (!curs.length) return;
  try {
    const from = day(Date.parse(start) / 1000 - 10 * 86400), r = await fetch(`${env.ECB_URL || 'https://data-api.ecb.europa.eu'}/service/data/EXR/D.${curs.join('+')}.EUR.SP00.A?startPeriod=${from}&format=csvdata`, { signal: AbortSignal.timeout(20000) });
    if (r.ok) {
      const [h, ...l] = csv(await r.text()), c = h.indexOf('CURRENCY'), d = h.indexOf('TIME_PERIOD'), v = h.indexOf('OBS_VALUE'), q = l.filter((x) => Number(x[v]) > 0).map((x) => db.prepare('INSERT INTO rates (cur,date,rate) VALUES (?,?,?) ON CONFLICT DO NOTHING').bind(x[c], x[d], Number(x[v])));
      for (let i = 0; i < q.length; i += 500) await db.batch(q.slice(i, i + 500));
    }
  } catch (e) { console.error('books: no rates', e?.message); }
  const rate = "(SELECT rate FROM rates r WHERE r.cur=money.cur AND r.date<=money.date AND r.date>=date(money.date,'-10 days') ORDER BY r.date DESC LIMIT 1)";
  await db.batch([db.prepare(`UPDATE money SET eur=CAST(round(amount/${rate}) AS INTEGER) WHERE eur IS NULL AND cur<>'EUR' AND ${rate} IS NOT NULL`), db.prepare(`UPDATE money SET fee_eur=CAST(round(fee/${rate}) AS INTEGER) WHERE fee<>0 AND fee_eur=0 AND cur<>'EUR' AND ${rate} IS NOT NULL`)]);
}
export async function syncBooks(env) {
  const db = env.PORTAL; let n = 0;
  for (const [name, account, secret] of STRIPE) if (env[secret]) { await syncStripe(env, db, name, account, secret); n += 1; }
  if (env.WISE_TOKEN) { await syncWise(env, db, env.WISE_TOKEN.trim()); n += 1; }
  await value(env, db); return n;
}

// ---------- admin ----------
const SET = { vat: 'unknown', fy: '12-31', since: '' };
export async function booksState(db, env) {
  const [rows, kv, settled, rates] = (await db.batch([
    db.prepare('SELECT * FROM money ORDER BY date DESC, at DESC, seq DESC LIMIT 20000'), db.prepare('SELECT key,value FROM books'), db.prepare('SELECT * FROM settled ORDER BY at DESC'), db.prepare('SELECT cur,rate,max(date) date FROM rates GROUP BY cur'),
  ])).map((r) => r.results);
  const K = Object.fromEntries(kv.map((x) => [x.key, JSON.parse(x.value)])), set = { ...SET, ...K.settings }, today = day(now());
  const show = (s) => ({ at: s?.at || 0, good: s?.good || 0, error: s?.error || '', more: !!s?.cursor, balances: s?.balances || null });
  const accounts = [...STRIPE.map(([name, account, secret]) => ({ name, kind: 'stripe', account, secret, on: !!env[secret], ...show(K[`stripe:${name}`]) })), { name: 'Wise', kind: 'wise', on: !!env.WISE_TOKEN, ...show(K.wise) }];
  const flags = check({ rows, set, sync: { accounts, wise: env.WISE_TOKEN ? K.wise : null }, today, settled });
  // Without a key for Wise, its money is what the last statement says.
  if (!K.wise?.balances || !env.WISE_TOKEN) { const w = accounts.at(-1), last = {}; for (const r of rows) if (r.source === 'wise' && r.bal != null && (!last[r.cur] || r.at > last[r.cur].at || (r.at === last[r.cur].at && r.seq > last[r.cur].seq))) last[r.cur] = r; w.balances = Object.values(last).map((r) => ({ cur: r.cur, type: 'STANDARD', name: `statement of ${r.date}`, value: r.bal })); }
  const per = Object.fromEntries(rates.map((r) => [r.cur, r.rate])), owned = accounts.flatMap((a) => (a.balances || []).map((b) => ({ account: a.name, ...b, eur: b.cur === 'EUR' ? b.value : per[b.cur] ? Math.round(b.value / per[b.cur]) : null })));
  return { books: { rows: rows.map(({ seq, at, ref, ...r }) => ({ ...r, project: project(r) })), set, accounts, flags, settled, owned, limits: limits(rows, today.slice(0, 4)) } };
}
// Statement upload. Bigger than other requests, so it has its own address; portal.js has already checked that this is the admin.
export async function importWise(env, body) {
  const db = env.PORTAL, l = fromWise(text(body.text, 3e6, true)), before = (await db.prepare("SELECT count(*) n FROM money WHERE source='wise'").first()).n;
  // The same company as before gets the same category as before.
  const known = Object.fromEntries((await db.prepare("SELECT who, amount>0 inn, cat FROM money WHERE source='wise' AND who<>'' AND cat<>'' ORDER BY at").all()).results.map((r) => [`${r.who}|${r.inn}`, r.cat]));
  for (const r of l) r.cat ||= known[`${r.who}|${r.amount > 0 ? 1 : 0}`] || '';
  const part = Object.fromEntries((await db.prepare("SELECT who, amount>0 inn, project FROM money WHERE source='wise' AND who<>'' AND project<>'' ORDER BY at").all()).results.map((r) => [`${shop(r.who)}|${r.inn}`, r.project]));
  for (const r of l) r.project = (r.who && part[`${shop(r.who)}|${r.amount > 0 ? 1 : 0}`]) || '';
  // Statements can overlap. The order within a day comes from this file, so rows of the same days line up again.
  for (let i = 0; i < l.length; i += 500) await db.batch(l.slice(i, i + 500).map((r) => put(db, r)));
  await value(env, db);
  return { added: (await db.prepare("SELECT count(*) n FROM money WHERE source='wise'").first()).n - before, read: l.length, cur: l[0].cur, from: l[0].date, to: l.at(-1).date };
}
const signed = (v) => { const c = cents(v); if (c == null || Math.abs(c) > 1e11) throw new Refuse('bad_amount'); return c; };
export const BOOKS = {
  async 'books.sync'(db, u, b, x) { const last = await read(db, 'last'); if (last && now() - last < 20) throw new Refuse('slow_down', 429); await write(db, 'last', now()).run(); if (!(await syncBooks(x.env))) throw new Refuse('no_keys'); return 'Stripe and Wise read'; },
  async 'books.set'(db, u, b) { const v = { vat: one(b.vat, ['unknown', 'none', 'limited', 'full']), fy: one(b.fy, ['12-31', '03-31', '06-30', '09-30']), since: b.since ? date(b.since) : '' }; await write(db, 'settings', v).run(); return `VAT: ${v.vat}`; },
  async 'money.save'(db, u, b, x) {
    const cat = b.cat ? one(b.cat, CATS) : '', land = line(b.country, 2).toUpperCase(); if (land && !/^[A-Z]{2}$/.test(land)) throw new Refuse('bad_country');
    const own = { cat, project: b.project ? one(b.project, PROJECTS) : '', country: land, doc: link(b.doc), nodoc: b.doc ? 0 : Number(one(String(Number(b.nodoc) || 0), ['0', '1', '2'])), note: text(b.note, 2000) }, k = Object.keys(own);
    if (b.id && !String(b.id).startsWith('hand:')) { // what Stripe and Wise say about a movement cannot be changed here
      const old = must(await db.prepare('SELECT id,who,cur,eur,amount,source FROM money WHERE id=?').bind(text(b.id, 200, true)).first());
      await db.prepare(`UPDATE money SET ${k.map((c) => `${c}=?`).join(',')} WHERE id=?`).bind(...Object.values(own), old.id).run();
      if (old.cur !== 'EUR' && b.eur !== undefined && b.eur !== '') { const e = Math.abs(signed(b.eur)); await db.prepare('UPDATE money SET eur=? WHERE id=?').bind(old.amount < 0 ? -e : e, old.id).run(); }
      if (cat && old.who && old.source === 'wise') await db.prepare("UPDATE money SET cat=? WHERE source='wise' AND who=? AND cat='' AND (amount>0)=?").bind(cat, old.who, old.amount > 0 ? 1 : 0).run();
      return `${old.who || old.id}: ${cat || 'no category'}`;
    }
    const cur = text(b.cur, 3, true).toUpperCase(); if (!/^[A-Z]{3}$/.test(cur)) throw new Refuse('invalid');
    const a = Math.abs(signed(b.amount)) * (one(b.way, ['in', 'out']) === 'out' ? -1 : 1); if (!a) throw new Refuse('bad_amount');
    const e = cur === 'EUR' ? a : b.eur ? Math.abs(signed(b.eur)) * Math.sign(a) : null, d = date(b.date);
    const v = { account: 'Added by hand', at: Date.parse(d) / 1000, date: d, what: line(b.what, 300, true), who: line(b.who, 160), cur, amount: a, eur: e, ...own }, n = Object.keys(v);
    if (b.id) must(await db.prepare(`UPDATE money SET ${n.map((c) => `${c}=?`).join(',')} WHERE id=? AND source='hand' RETURNING id`).bind(...Object.values(v), text(b.id, 200)).first());
    else await db.prepare(`INSERT INTO money (id,source,${n.join(',')}) VALUES (?,'hand',${n.map(() => '?').join(',')})`).bind(`hand:${uid()}`, ...Object.values(v)).run();
    await value(x.env, db); return `${v.what}: ${a / 100} ${cur}`;
  },
  async 'money.delete'(db, u, b) { return must(await db.prepare("DELETE FROM money WHERE id=? AND source='hand' RETURNING what").bind(text(b.id, 200, true)).first()).what; }, // only what was typed by hand
  async 'flag.ok'(db, u, b) { const k = text(b.id, 300, true), n = text(b.note, 1000, true); await db.prepare('INSERT INTO settled (key,at,note) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET at=excluded.at,note=excluded.note').bind(k, now(), n).run(); return `${k}: ${n}`.slice(0, 200); },
  async 'flag.back'(db, u, b) { return must(await db.prepare('DELETE FROM settled WHERE key=? RETURNING key').bind(text(b.id, 300, true)).first()).key; },
};
