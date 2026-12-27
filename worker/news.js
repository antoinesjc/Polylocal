// Newsletter: sign-ups from the website footer, the unsubscribe page, and what the admin does with both.
// The tag of a subscriber (en, tw, cn) comes from the language of the page where they subscribed.
import { LANGS, EMAIL, now, uid, token, reply, Refuse, text, id, one, esc } from './lib.js';

const TAG = { en: 'en', 'zh-TW': 'tw', 'zh-CN': 'cn' };
const CONSENT = 'footer note, 27 Dec 2026'; // which wording people agreed to (agency-text.js, footer.news.note). Change it when the wording changes.
const PER_BATCH = 100, BATCHES = 5; // Resend takes 100 emails at a time; one click sends up to 500, the page asks for the rest

// ---------- website ----------
export async function subscribe(request, env, url) {
  if (request.headers.get('origin') !== url.origin) return reply({ ok: false }, 403);
  const raw = await request.text(); let d; try { d = raw.length < 4000 && JSON.parse(raw); } catch { d = null; }
  if (!d || typeof d !== 'object') return reply({ ok: false }, 400);
  if (d.website) return reply({ ok: true }); // spam trap
  const email = String(d.email ?? '').trim().toLowerCase(), lang = Object.hasOwn(TAG, d.lang) ? TAG[d.lang] : 'en';
  if (email.length > 200 || !EMAIL.test(email)) return reply({ ok: false }, 400);
  const db = env.PORTAL, ip = request.headers.get('cf-connecting-ip') || 'local', t = now();
  const n = (await db.prepare('SELECT count(*) n FROM signups WHERE ip=? AND at>?').bind(ip, t - 3600).first()).n;
  if (n >= 10) return reply({ ok: false }, 429);
  const page = /^\/[\w\-/]*$/.test(d.page || '') ? d.page.slice(0, 200) : '';
  // The same answer whether or not the address was already there. Subscribing again moves someone to the language they used last.
  await db.batch([
    db.prepare("INSERT INTO subscribers (id,email,lang,page,country,consent,leave_key,created) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(email) DO UPDATE SET lang=excluded.lang,page=excluded.page,country=excluded.country,consent=excluded.consent,created=CASE WHEN state='off' THEN excluded.created ELSE created END,state='on',left_at=NULL")
      .bind(uid(), email, lang, page, request.cf?.country || '', CONSENT, token(), t),
    db.prepare('INSERT INTO signups (ip,at) VALUES (?,?)').bind(ip, t),
    db.prepare('DELETE FROM signups WHERE at<?').bind(t - 86400),
  ]);
  return reply({ ok: true });
}

const LEAVE = {
  en: ['Unsubscribe', 'Click the button and you will not receive our newsletter any more.', 'Unsubscribe', 'You are unsubscribed', 'You will not receive our newsletter any more. If you change your mind, you can subscribe again at the bottom of our website.', 'This link does not work', 'Please write to contact@polylocal.eu and we will remove you.', 'Go to the website', 'en', '/'],
  tw: ['取消訂閱', '按下按鈕後，你就不會再收到我們的電子報。', '取消訂閱', '已取消訂閱', '你不會再收到我們的電子報。如果改變心意，可以在網站頁尾重新訂閱。', '這個連結無效', '請寫信至 contact@polylocal.eu，我們會為你取消訂閱。', '前往網站', 'zh-TW', '/zh_TW'],
  cn: ['取消订阅', '点击按钮后，你就不会再收到我们的电子报。', '取消订阅', '已取消订阅', '你不会再收到我们的电子报。如果改变主意，可以在网站页脚重新订阅。', '这个链接无效', '请发邮件至 contact@polylocal.eu，我们会为你取消订阅。', '前往网站', 'zh-CN', '/zh_CN'],
};
// Opening the link only shows a button: mail scanners open links too, and must not unsubscribe anyone.
// The one-click button inside Gmail and others sends a POST to the same address.
export async function unsubscribe(request, env, url) {
  const key = url.searchParams.get('k') || '';
  const s = /^[0-9a-f]{64}$/.test(key) ? await env.PORTAL.prepare('SELECT id,lang,state FROM subscribers WHERE leave_key=?').bind(key).first() : null;
  const m = LEAVE[s?.lang || 'en'];
  let h = m[5], p = m[6], form = '';
  if (s && request.method === 'POST') await env.PORTAL.prepare("UPDATE subscribers SET state='off',left_at=? WHERE id=? AND state='on'").bind(now(), s.id).run();
  if (s && (request.method === 'POST' || s.state === 'off')) { h = m[3]; p = m[4]; } else if (s) { h = m[0]; p = m[1]; form = `<form method="post" action="/unsubscribe?k=${key}"><button class="btn">${m[2]}</button></form>`; }
  return new Response(`<!doctype html><html lang="${m[8]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>${h} | Polylocal</title><link rel="icon" type="image/png" href="/assets/favicon.png"><link rel="stylesheet" href="/css/portal.css"></head><body><main class="login"><div><img src="/assets/logos/polylocal.png" alt="Polylocal" width="144" height="36"><h1>${h}</h1><p>${p}</p>${form || `<p><a class="link" href="${m[9]}">${m[7]}</a></p>`}</div></main></body></html>`, { status: s ? 200 : 404, headers: { 'content-type': 'text/html; charset=utf-8' } });
}

// ---------- the email ----------
const FOOT = {
  en: ['You receive this email because you subscribed on the Polylocal website.', 'Unsubscribe'],
  tw: ['你收到這封郵件，是因為你在 Polylocal 網站訂閱了電子報。', '取消訂閱'],
  cn: ['你收到这封邮件，是因为你在 Polylocal 网站订阅了电子报。', '取消订阅'],
};
// Blank line = new paragraph, "# " = heading, "- " = list, [words](https://address) = link. Everything else is shown as typed.
export function letter(lang, body, leave) {
  const inline = (s) => esc(s).replace(/\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" style="color:#3E6C82">$1</a>');
  const blocks = body.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean).map((b) => {
    if (b.startsWith('# ')) return `<h2 style="font:bold 21px/1.35 Arial,sans-serif;margin:28px 0 10px">${inline(b.slice(2))}</h2>`;
    const rows = b.split('\n');
    if (rows.every((r) => r.startsWith('- '))) return `<ul style="margin:0 0 16px;padding-left:22px">${rows.map((r) => `<li style="margin:4px 0">${inline(r.slice(2))}</li>`).join('')}</ul>`;
    return `<p style="margin:0 0 16px">${inline(b).replace(/\n/g, '<br>')}</p>`;
  }).join('');
  const [why, stop] = FOOT[lang], sign = 'Polylocal OÜ, Tallinn, Estonia';
  return {
    html: `<div lang="${{ en: 'en', tw: 'zh-TW', cn: 'zh-CN' }[lang]}" style="font:16px/1.65 Arial,sans-serif;color:#17222A;max-width:560px;margin:0 auto;padding:28px 24px"><p style="font:bold 20px/1.2 Arial,sans-serif;color:#3E6C82;margin:0 0 26px">Polylocal</p>${blocks}<p style="color:#56656C;font-size:13px;line-height:1.6;border-top:1px solid #DDE6EA;margin:36px 0 0;padding-top:16px">${why} <a href="${esc(leave)}" style="color:#56656C">${stop}</a><br>${sign}</p></div>`,
    text: `${body.replace(/^# /gm, '')}\n\n${why}\n${stop}: ${leave}\n${sign}`,
  };
}
async function deliver(env, emails, key) { // returns 'ok' or 'no'
  if (!env.RESEND_API_KEY) return 'no';
  const r = await fetch(`${env.PORTAL_DEV === '1' && env.RESEND_URL ? env.RESEND_URL : 'https://api.resend.com'}/emails/batch`, { method: 'POST', headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json', ...(key ? { 'idempotency-key': key } : {}) }, body: JSON.stringify(emails) });
  if (r.ok) return 'ok';
  const why = (await r.text()).slice(0, 300); console.error('newsletter: batch not sent', r.status, why);
  return key && r.status === 409 && why.includes('invalid_idempotent_request') ? 'ok' : 'no'; // 409: this batch had already gone out
}
const mailFor = (l, to, leave, test) => ({ from: 'Polylocal <news@polylocal.eu>', reply_to: 'contact@polylocal.eu', to: [to], subject: (test ? '[Test] ' : '') + l.subject, ...letter(l.lang, l.body, leave), ...(test ? {} : { headers: { 'List-Unsubscribe': `<${leave}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } }) });

// ---------- admin ----------
export async function newsState(db) {
  const [subs, letters] = (await db.batch([
    db.prepare('SELECT id,email,lang,state,page,country,created,left_at FROM subscribers ORDER BY created DESC LIMIT 5000'),
    db.prepare("SELECT l.*,(SELECT count(*) FROM letter_sends s WHERE s.letter_id=l.id AND s.state='sent') sent,(SELECT count(*) FROM letter_sends s WHERE s.letter_id=l.id AND s.state='queued') waiting FROM letters l ORDER BY l.created DESC LIMIT 200"),
  ])).map((r) => r.results);
  return { subs, letters };
}
const must = (row) => { if (!row) throw new Refuse('not_found', 404); return row; };

async function push(x, db, l) { // sends what is still waiting; safe to call again after a failure
  for (let i = 0; i < BATCHES; i += 1) {
    await db.prepare("DELETE FROM letter_sends WHERE letter_id=? AND state='queued' AND sub_id IN (SELECT id FROM subscribers WHERE state='off')").bind(l.id).run(); // left in the meantime
    const next = await db.prepare("SELECT min(batch) b FROM letter_sends WHERE letter_id=? AND state='queued'").bind(l.id).first();
    if (next.b == null) { await db.prepare("UPDATE letters SET state='sent',sent_at=? WHERE id=?").bind(now(), l.id).run(); return; }
    const to = (await db.prepare("SELECT s.email,s.leave_key FROM letter_sends q JOIN subscribers s ON s.id=q.sub_id WHERE q.letter_id=? AND q.batch=? AND q.state='queued' ORDER BY s.id").bind(l.id, next.b).all()).results;
    if ((await deliver(x.env, to.map((s) => mailFor(l, s.email, `${x.origin}/unsubscribe?k=${s.leave_key}`)), `${l.id}-${next.b}`)) !== 'ok') { x.warn = 'not_sent'; return; }
    await db.prepare("UPDATE letter_sends SET state='sent' WHERE letter_id=? AND batch=? AND state='queued'").bind(l.id, next.b).run();
  }
  const left = await db.prepare("SELECT count(*) n FROM letter_sends WHERE letter_id=? AND state='queued'").bind(l.id).first();
  if (!left.n) await db.prepare("UPDATE letters SET state='sent',sent_at=? WHERE id=?").bind(now(), l.id).run();
}

export const NEWS = {
  async 'sub.tag'(db, u, b) { const r = must(await db.prepare('UPDATE subscribers SET lang=? WHERE id=? RETURNING email').bind(one(b.lang, LANGS), id(b.id)).first()); return `${r.email}: ${b.lang}`; },
  async 'sub.delete'(db, u, b) { must(await db.prepare('DELETE FROM subscribers WHERE id=? RETURNING id').bind(id(b.id)).first()); return 'subscriber'; },
  async 'letter.save'(db, u, b) {
    const v = [one(b.lang, LANGS), text(b.subject, 200, true), text(b.body, 30000, true)];
    if (b.id) must(await db.prepare("UPDATE letters SET lang=?,subject=?,body=? WHERE id=? AND state='draft' RETURNING id").bind(...v, id(b.id)).first());
    else await db.prepare('INSERT INTO letters (lang,subject,body,id,created) VALUES (?,?,?,?,?)').bind(...v, uid(), now()).run();
    return v[1];
  },
  async 'letter.delete'(db, u, b) { return must(await db.prepare("DELETE FROM letters WHERE id=? AND state='draft' RETURNING subject").bind(id(b.id)).first()).subject; },
  async 'letter.test'(db, u, b, x) {
    const l = must(await db.prepare('SELECT * FROM letters WHERE id=?').bind(id(b.id)).first());
    if ((await deliver(x.env, [mailFor(l, u.email, `${x.origin}/unsubscribe`, true)])) !== 'ok') throw new Refuse('not_sent', 502);
    return l.subject;
  },
  async 'letter.send'(db, u, b, x) {
    const l = must(await db.prepare("SELECT * FROM letters WHERE id=? AND state='draft'").bind(id(b.id)).first());
    const n = (await db.prepare("SELECT count(*) n FROM subscribers WHERE lang=? AND state='on'").bind(l.lang).first()).n;
    if (!n) throw new Refuse('no_readers'); if (n !== b.count) throw new Refuse('count_changed', 409); // what you confirmed is what goes out
    // Only one click can start a letter, and each person can be queued only once.
    must(await db.prepare("UPDATE letters SET state='sending' WHERE id=? AND state='draft' RETURNING id").bind(l.id).first());
    await db.prepare(`INSERT INTO letter_sends (letter_id,sub_id,batch) SELECT ?,id,(row_number() OVER (ORDER BY id)-1)/${PER_BATCH} FROM subscribers WHERE lang=? AND state='on'`).bind(l.id, l.lang).run();
    await push(x, db, l); return `${l.subject}, ${n} readers`;
  },
  async 'letter.more'(db, u, b, x) { const l = must(await db.prepare("SELECT * FROM letters WHERE id=? AND state='sending'").bind(id(b.id)).first()); await push(x, db, l); return null; },
};
