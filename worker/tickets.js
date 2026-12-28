// Tickets for our own events, paid in a pop-up on /events. The payment form comes from Stripe: card numbers never reach this server.
//
// Rules this file keeps:
// - The price comes from the database, never from the browser.
// - A place is kept for about half an hour while someone pays, so the last place is never sold twice.
// - A ticket counts as paid only after Stripe itself says so, for this order, this amount and this currency.
// - Stripe may tell us the same thing several times. Every step works once.
// Secrets: STRIPE_TICKETS_KEY (rk_…, Checkout Sessions and Charges and Refunds on Write), STRIPE_TICKETS_PUBLIC (pk_…), STRIPE_TICKETS_WEBHOOK (whsec_…).
import { now, uid, hex, reply, Refuse, text, id, mail } from './lib.js';
import { TAG, open, tell, safely } from './events.js';

const VERSION = '2025-03-31.basil', HOLD = 31 * 60, PER_HOUR = 12; // the page loads the same version of Stripe.js (agency-client.js)
const line = (v, max, need) => text(v, max, need).replace(/\s+/g, ' ');
export const CURS = ['TWD', 'EUR', 'USD'], REFUNDS = ['48h', '7d', 'none'];
export const money = (a, cur) => ({ TWD: 'NT$', EUR: '€', USD: 'US$' }[cur] || `${cur} `) + (a / 100).toLocaleString('en-US', { minimumFractionDigits: a % 100 ? 2 : 0, maximumFractionDigits: 2 });
export function price(v, cur) { // "1,500" or "12.50" as cents; empty is free
  const s = text(v == null ? '' : String(v), 20).replace(/[,\s]/g, ''); if (!s || /^0+(\.0+)?$/.test(s)) return 0;
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(s) || (cur === 'TWD' && !/^\d+(\.0+)?$/.test(s))) throw new Refuse('bad_amount');
  const a = Math.round(Number(s) * 100); if (a < (cur === 'TWD' ? 3000 : 100)) throw new Refuse('too_cheap'); return a; // Stripe refuses very small payments
}
// Says in words what is wrong with the three secrets, without any part of them. Empty when all is well.
export function problem(env) {
  const kind = (v) => ({ sk: 'a full secret key', rk: 'a key with limited permissions', pk: 'the publishable key', whsec: 'a signing secret', mk: 'the ID of a key, not the key itself', we: 'the ID of the webhook, not its signing secret' }[/^(sk|rk|pk|whsec|mk|we)_/.exec(v)?.[1]] || 'something else'), out = [];
  const v = Object.fromEntries(['KEY', 'PUBLIC', 'WEBHOOK'].map((k) => [k, (env[`STRIPE_TICKETS_${k}`] || '').trim()]));
  for (const [k, start, name] of [['KEY', 'rk_', 'the key “Polylocal tickets”'], ['PUBLIC', 'pk_', 'the publishable key'], ['WEBHOOK', 'whsec_', 'the signing secret of the webhook']]) if (!v[k]) out.push(`STRIPE_TICKETS_${k} is empty.`); else if (!v[k].startsWith(start)) out.push(`STRIPE_TICKETS_${k} contains ${kind(v[k])}. It should be ${name}, which starts with ${start}`); else if (/\*|…|\.\.\.|\s/.test(v[k])) out.push(`STRIPE_TICKETS_${k} is not complete. Copy it again in full.`);
  if (!out.length && !keys(env)) out.push('One key is for tests and the other for real payments. Both must be live keys.');
  return out.join(' ');
}
// What a ticket costs today. The early bird price counts up to and including its last day, in Taipei.
export const costs = (e) => (e.early > 0 && new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10) <= e.early_to ? e.early : e.amount);
const keys = (env) => { const k = (env.STRIPE_TICKETS_KEY || '').trim(), p = (env.STRIPE_TICKETS_PUBLIC || '').trim(), m = /^rk_(live|test)_/.exec(k)?.[1]; return m && p.startsWith(`pk_${m}_`) ? { k, p } : null; };
export const ready = (env) => !!keys(env) && /^whsec_/.test((env.STRIPE_TICKETS_WEBHOOK || '').trim());

async function stripe(env, path, body, once) {
  const K = keys(env); if (!K) throw new Refuse('closed', 503);
  const r = await fetch(`${env.TICKETS_URL || 'https://api.stripe.com'}/v1/${path}`, { method: body ? 'POST' : 'GET', body: body ? new URLSearchParams(body) : undefined, headers: { authorization: `Bearer ${K.k}`, 'stripe-version': VERSION, ...(once ? { 'idempotency-key': once } : {}) }, signal: AbortSignal.timeout(20000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(`Stripe ${r.status} ${j.error?.code || j.error?.type || ''}`); e.code = j.error?.code; throw e; }
  return j;
}

// ---------- emails ----------
const WORDS = {
  en: { see: 'Open the event page', es: 'Please note: this event will be held mainly in Spanish.', tick: 'You ticked:', paid: ['Your ticket: {t}', 'Hello {n},', 'Your payment arrived and your place is reserved.', 'Event: {t}', 'When: {d}', 'Where: {p}', 'Paid: {a}', 'Ticket number: {o}', 'Show this email at the entrance. If you have a question or cannot come, write to contact@polylocal.eu.'],
    back: ['Refund: {t}', 'Hello {n},', 'We refunded your ticket for {t} ({a}). It can take 5 to 10 days until your bank shows it. Your place is free again.', 'If you have a question, write to contact@polylocal.eu.'],
    rule: { '48h': 'You can cancel free of charge until 48 hours before the event.', '7d': 'You can cancel free of charge until 7 days before the event.', none: 'This ticket cannot be refunded, unless we cancel the event.' } },
  tw: { see: '查看活動頁面', es: '請注意：本活動主要以西班牙語進行。', tick: '你勾選了：', paid: ['你的票券：{t}', '{n}，你好：', '我們已收到你的付款，並為你保留了名額。', '活動：{t}', '時間：{d}', '地點：{p}', '已付金額：{a}', '票券編號：{o}', '入場時請出示這封郵件。如有問題或無法參加，請寫信至 contact@polylocal.eu。'],
    back: ['退款通知：{t}', '{n}，你好：', '我們已退還「{t}」的票款（{a}），銀行可能需要 5 到 10 天才會顯示。你的名額已取消。', '如有問題，請寫信至 contact@polylocal.eu。'],
    rule: { '48h': '活動開始 48 小時前可免費取消。', '7d': '活動開始 7 天前可免費取消。', none: '票券售出後恕不退款，活動由我們取消時除外。' } },
  cn: { see: '查看活动页面', es: '请注意：本活动主要以西班牙语进行。', tick: '你勾选了：', paid: ['你的票券：{t}', '{n}，你好：', '我们已收到你的付款，并为你保留了名额。', '活动：{t}', '时间：{d}', '地点：{p}', '已付金额：{a}', '票券编号：{o}', '入场时请出示这封邮件。如有问题或无法参加，请发邮件至 contact@polylocal.eu。'],
    back: ['退款通知：{t}', '{n}，你好：', '我们已退还“{t}”的票款（{a}），银行可能需要 5 到 10 天才会显示。你的名额已取消。', '如有问题，请发邮件至 contact@polylocal.eu。'],
    rule: { '48h': '活动开始 48 小时前可免费取消。', '7d': '活动开始 7 天前可免费取消。', none: '票券售出后恕不退款，活动由我们取消时除外。' } },
};
const titleOf = (e, l) => e[`title_${l}`] || (l === 'cn' ? e.title_tw : l === 'tw' ? e.title_cn : '') || e.title_en || e.title_tw || e.title_cn;
async function letter(env, send, o, kind) {
  const e = await env.PORTAL.prepare('SELECT * FROM events WHERE id=?').bind(o.event_id).first(); if (!e) return;
  const W = WORDS[o.lang], day = new Date(`${e.date}T12:00:00Z`).toLocaleDateString({ en: 'en-GB', tw: 'zh-TW', cn: 'zh-CN' }[o.lang], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const v = { t: titleOf(e, o.lang), n: o.name, d: `${day}${e.starts ? ` ${e.starts}${e.ends ? `–${e.ends}` : ''}` : ''}`, p: e.place, a: money(o.amount, o.cur), o: o.id.slice(0, 8).toUpperCase() }, say = (s) => s.replace(/\{(\w)\}/g, (_, k) => v[k]);
  const [subject, ...lines] = W[kind].map(say); if (kind === 'paid') lines.splice(-1, 0, ...(o.ask && e.ask ? [`${W.tick} ${e.ask}`] : []), ...(e.talk === 'es' ? [W.es] : []), W.rule[e.refund]);
  if (!(await send(env, o.email, subject, lines, kind === 'paid' ? [W.see, `https://polylocal.eu${{ en: '', tw: '/zh_TW', cn: '/zh_CN' }[o.lang]}/events/${e.slug || e.id}`] : undefined))) console.error('ticket: email not sent', o.id);
}

// ---------- the steps of an order ----------
async function expire(env, o) { // gives the place back. If the person has just paid, it stays theirs.
  if (o.session) try { await stripe(env, `checkout/sessions/${o.session}/expire`, {}); } catch (e) { if (e instanceof Refuse || !/^Stripe 4/.test(e.message)) throw e; const s = await stripe(env, `checkout/sessions/${o.session}`); if (s.status === 'complete') return false; }
  await env.PORTAL.prepare("UPDATE orders SET state='expired' WHERE id=? AND state='held'").bind(o.id).run(); return true;
}
// Asks Stripe how the payment stands and writes it down. Used by the webhook and by the page after paying: whoever comes first.
async function settle(env, ctx, origin, send, o) {
  if (!['held', 'expired'].includes(o.state) || !o.session) return o.state;
  const s = await stripe(env, `checkout/sessions/${o.session}`);
  if (s.status === 'expired') { await env.PORTAL.prepare("UPDATE orders SET state='expired' WHERE id=? AND state='held'").bind(o.id).run(); return 'expired'; }
  if (s.status !== 'complete' || s.payment_status !== 'paid') return o.state;
  if (s.metadata?.order !== o.id || s.amount_total !== o.amount || s.currency !== o.cur.toLowerCase()) { console.error('ticket: payment does not match', o.id); return o.state; }
  const db = env.PORTAL, intent = typeof s.payment_intent === 'string' ? s.payment_intent : s.payment_intent?.id || '';
  const [done] = await db.batch([db.prepare("UPDATE orders SET state='paid',intent=?,paid=? WHERE id=? AND state IN ('held','expired')").bind(intent, now(), o.id),
    db.prepare("INSERT INTO seats (id,event_id,created,lang,name,company,email,ask) SELECT id,event_id,paid,lang,name,company,email,ask FROM orders WHERE id=? AND state='paid' ON CONFLICT DO NOTHING").bind(o.id)]);
  if (done.meta.changes) {
    const e = await db.prepare('SELECT date,title_en,title_tw,title_cn FROM events WHERE id=?').bind(o.event_id).first();
    ctx.waitUntil(letter(env, send, o, 'paid').catch((x) => console.error('ticket: email', x?.message)));
    if (e) tell(env, ctx, { origin }, send, `Ticket sold: ${titleOf(e, 'en')}`, [`${o.name}${o.company ? `, ${o.company},` : ''} paid ${money(o.amount, o.cur)} for the event on ${e.date}.`, ...(o.ask ? ['They ticked the box in the form.'] : []), 'The list of names is in the portal, under Events.']);
  }
  return 'paid';
}
async function refunded(env, send, o) { // after the money has gone back
  const db = env.PORTAL, [done] = await db.batch([db.prepare("UPDATE orders SET state='refunded' WHERE id=? AND state='paid'").bind(o.id), db.prepare("DELETE FROM seats WHERE id=? AND EXISTS (SELECT 1 FROM orders WHERE id=? AND state='refunded')").bind(o.id, o.id)]);
  if (done.meta.changes) await letter(env, send, o, 'back').catch((x) => console.error('ticket: email', x?.message));
}

// ---------- website ----------
const order = (db, key) => db.prepare('SELECT * FROM orders WHERE id=?').bind(key).first();
export const buy = (request, env, ctx, url, send) => safely(async () => {
  const [d, no] = await open(request, url, 4000); if (no) return no; if (!ready(env)) throw new Refuse('closed', 503);
  const db = env.PORTAL, t = now(), r = { event: id(d.event), name: line(d.name, 120, true), company: line(d.company, 160), email: mail(d.email), lang: Object.hasOwn(TAG, d.lang) ? TAG[d.lang] : 'en' };
  const ip = `pay:${request.headers.get('cf-connecting-ip') || 'local'}`;
  if ((await db.prepare('SELECT count(*) n FROM signups WHERE ip=? AND at>?').bind(ip, t - 3600).first()).n >= PER_HOUR) throw new Refuse('slow_down', 429);
  await db.prepare('INSERT INTO signups (ip,at) VALUES (?,?)').bind(ip, t).run();
  const e = await db.prepare("SELECT * FROM events WHERE id=? AND shown>0 AND link='' AND amount>0 AND date>=?").bind(r.event, new Date().toISOString().slice(0, 10)).first();
  if (!e) throw new Refuse('not_found', 404);
  // Someone who closed the window and starts again gets a new payment; the old one can no longer be paid.
  for (const o of (await db.prepare("SELECT * FROM orders WHERE event_id=? AND email=? AND state='held'").bind(e.id, r.email).all()).results) if (!(await expire(env, o))) await settle(env, ctx, url.origin, send, o);
  if (await db.prepare('SELECT 1 FROM seats WHERE event_id=? AND email=?').bind(e.id, r.email).first()) throw new Refuse('have', 410);
  const o = { id: uid(), until: t + HOLD }, amount = costs(e);
  // Counting and keeping the place is one step.
  const got = await db.prepare("INSERT INTO orders (id,event_id,created,until,lang,name,company,email,amount,cur,ask) SELECT ?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?12 WHERE ?11=0 OR (SELECT count(*) FROM seats WHERE event_id=?2)+(SELECT count(*) FROM orders WHERE event_id=?2 AND state='held' AND until>?3-300)<?11 RETURNING id").bind(o.id, e.id, t, o.until, r.lang, r.name, r.company, r.email, amount, e.cur, e.seats, d.ask === true && e.ask ? 1 : 0).first();
  if (!got) throw new Refuse('full', 409);
  try {
    const title = titleOf(e, r.lang), s = await stripe(env, 'checkout/sessions', { mode: 'payment', ui_mode: 'embedded', redirect_on_completion: 'never', 'payment_method_types[0]': 'card', 'adaptive_pricing[enabled]': 'false', customer_email: r.email, client_reference_id: o.id, 'metadata[order]': o.id, 'payment_intent_data[metadata][order]': o.id, 'payment_intent_data[description]': `Event ticket: ${titleOf(e, 'en')}, ${e.date}`, expires_at: String(o.until), locale: { en: 'en', tw: 'zh-TW', cn: 'zh' }[r.lang], 'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': e.cur.toLowerCase(), 'line_items[0][price_data][unit_amount]': String(amount), 'line_items[0][price_data][product_data][name]': title }, `order:${o.id}`);
    await db.prepare('UPDATE orders SET session=? WHERE id=?').bind(s.id, o.id).run();
    return reply({ ok: true, order: o.id, secret: s.client_secret, key: keys(env).p });
  } catch (x) { await db.prepare("UPDATE orders SET state='expired' WHERE id=?").bind(o.id).run(); console.error('ticket: not opened', x?.message); throw new Refuse('closed', 503); }
});
// After paying, the page asks here until the ticket is there. When someone closes the window, the place is given back.
export const ticket = (request, env, ctx, url, send) => safely(async () => {
  if (request.method === 'GET') { const o = await order(env.PORTAL, id(url.searchParams.get('order'))); if (!o) throw new Refuse('not_found', 404); return reply({ state: await settle(env, ctx, url.origin, send, o) }); }
  const [d, no] = await open(request, url, 400); if (no) return no;
  const o = await order(env.PORTAL, id(d.order)); if (o?.state === 'held' && !(await expire(env, o))) await settle(env, ctx, url.origin, send, o);
  return reply({ ok: true });
});

// ---------- messages from Stripe ----------
async function signed(env, raw, head) { // t=time,v1=signature. Older than five minutes is refused, so an old message cannot be sent again.
  const parts = head.split(',').map((p) => p.split('=')), t = Number(parts.find((p) => p[0] === 't')?.[1]), given = parts.filter((p) => p[0] === 'v1').map((p) => p[1] || '');
  if (!t || Math.abs(now() - t) > 300) return false;
  const enc = new TextEncoder(), key = await crypto.subtle.importKey('raw', enc.encode(env.STRIPE_TICKETS_WEBHOOK.trim()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), want = hex(await crypto.subtle.sign('HMAC', key, enc.encode(`${t}.${raw}`)));
  return given.some((g) => { if (g.length !== want.length) return false; let d = 0; for (let i = 0; i < g.length; i += 1) d |= g.charCodeAt(i) ^ want.charCodeAt(i); return d === 0; });
}
export async function hook(request, env, ctx, url, send) {
  if (request.method !== 'POST' || !ready(env)) return reply({ ok: false }, request.method === 'POST' ? 503 : 405);
  const raw = await request.text(); if (raw.length > 262144 || !(await signed(env, raw, request.headers.get('stripe-signature') || ''))) return reply({ ok: false }, 400);
  let e; try { e = JSON.parse(raw); } catch { return reply({ ok: false }, 400); }
  const x = e?.data?.object || {}, db = env.PORTAL;
  try {
    if (/^checkout\.session\./.test(e.type) && typeof x.id === 'string') { const o = await db.prepare('SELECT * FROM orders WHERE session=?').bind(x.id).first(); if (o) await settle(env, ctx, url.origin, send, o); }
    if (e.type === 'charge.refunded' && x.refunded === true && typeof x.payment_intent === 'string') { const o = await db.prepare("SELECT * FROM orders WHERE intent=? AND state='paid'").bind(x.payment_intent).first(); if (o) await refunded(env, send, o); }
  } catch (z) { console.error('ticket: message not handled', z?.message); return reply({ ok: false }, 500); } // Stripe tries again later
  return reply({ ok: true });
}

// ---------- admin ----------
export const TICKETS = {
  async 'ticket.refund'(db, u, b, x) { // the whole amount
    const o = await order(db, id(b.id)); if (!o || o.state !== 'paid' || !o.intent) throw new Refuse('not_found', 404);
    try { await stripe(x.env, 'refunds', { payment_intent: o.intent }, `refund:${o.id}`); } catch (e) { if (e.code !== 'charge_already_refunded') { console.error('ticket: refund', e?.message); throw new Refuse('not_refunded', 502); } }
    await refunded(x.env, x.send, o); return `${o.name}, ${money(o.amount, o.cur)} back`;
  },
};
