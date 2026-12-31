// Website statistics for the admin: visits, counted here on the server, and Google Search Console, read once a day.
//
// Counting uses no cookie, and nothing is stored on the visitor's device. A script on the page only says once that somebody is there (moved, scrolled, tapped or typed),
// because most visits are robots that pretend to be a browser. It sends no other information (sawPerson below, site-client.js).
// The IP address and browser name are turned into a code with a secret that is thrown away every day. Neither is saved, and nobody can be followed from one day to the next.
import { now, sha, token, Refuse } from './lib.js';

const DAY = 86400, day = (t) => new Date(t * 1000).toISOString().slice(0, 10), add = (d, n) => day(Date.parse(`${d}T00:00:00Z`) / 1000 + n * DAY);
const KEEP = 760; // days that visits are kept, a little over two years (the privacy policy says so)
const read = async (db, key) => { const r = await db.prepare('SELECT value FROM web WHERE key=?').bind(key).first(); return r ? JSON.parse(r.value) : null; };
const write = (db, key, v) => db.prepare('INSERT INTO web (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(key, JSON.stringify(v)).run();

// ---------- counting ----------
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|monitor|uptime|scan|fetch|curl|wget|python|java\/|go-http|axios|okhttp|facebookexternalhit|embedly|whatsapp|telegram|phantom|selenium|puppeteer|playwright/i;
// Computers in data centres, not people. Not in the list on purpose: Cloudflare, Akamai and Fastly, which carry iPhone users with Private Relay.
const HOSTING = /amazon|aws|google (?:cloud|llc)|microsoft|digitalocean|ovh|hetzner|linode|vultr|constant company|contabo|leaseweb|scaleway|alibaba|aliyun|tencent|huawei cloud|oracle/i;
const NAMES = [[/(^|\.)google\.[a-z.]+$|^com\.google\.android\.googlequicksearchbox$/, 'Google'], [/(^|\.)bing\.com$/, 'Bing'], [/(^|\.)baidu\.com$/, 'Baidu'], [/(^|\.)yahoo\.[a-z.]+$/, 'Yahoo'], [/(^|\.)duckduckgo\.com$/, 'DuckDuckGo'], [/(^|\.)naver\.com$/, 'Naver'], [/(^|\.)ecosia\.org$/, 'Ecosia'],
  [/(^|\.)(chatgpt\.com|openai\.com)$/, 'ChatGPT'], [/(^|\.)perplexity\.ai$/, 'Perplexity'], [/(^|\.)claude\.ai$/, 'Claude'], [/^copilot\.microsoft\.com$/, 'Copilot'], [/(^|\.)deepseek\.com$/, 'DeepSeek'],
  [/(^|\.)(linkedin\.com|lnkd\.in)$|^com\.linkedin\.android$|^linkedin$/, 'LinkedIn'], [/(^|\.)instagram\.com$|^instagram$/, 'Instagram'], [/(^|\.)(facebook\.com|fb\.com)$|^facebook$/, 'Facebook'], [/(^|\.)threads\.(net|com)$/, 'Threads'], [/^t\.co$|(^|\.)(x|twitter)\.com$/, 'X'], [/(^|\.)youtube\.com$/, 'YouTube'], [/(^|\.)line\.me$/, 'LINE'], [/(^|\.)(weixin|wechat)\.(qq\.)?com$|^weixin\.qq\.com$/, 'WeChat'], [/(^|\.)(xiaohongshu\.com|xhslink\.com)$|^xiaohongshu$/, 'Xiaohongshu'], [/^threads$/, 'Threads'], [/^line$/, 'LINE'], [/^wechat$/, 'WeChat'], [/^whatsapp$|(^|\.)whatsapp\.com$/, 'WhatsApp'], [/^email$/, 'Email'], [/^newsletter$/, 'Newsletter'], [/^qr code$/, 'QR code'], [/^partner$/, 'Partner']];
const MAILS = /^(mail\.google\.com|com\.google\.android\.gm|outlook\.[a-z.]+|mail\.yahoo\.com|mail\.qq\.com)$/;
export function sourceName(host) {
  const h = String(host || '').toLowerCase().replace(/^www\./, ''); if (!h) return 'Direct';
  if (h === 'gemini.google.com') return 'Gemini'; if (MAILS.test(h)) return 'Email';
  return (NAMES.find((n) => n[0].test(h)) || [0, h.slice(0, 80)])[1];
}
const OWN = /(^|\.)polylocal\.eu$/;

// What to save for this request, or null when it is not a person opening a page.
export function visit(request, url, status) {
  const h = (n) => request.headers.get(n) || '', p = url.pathname;
  if (request.method !== 'GET' || ![200, 304].includes(status) || /\.[a-z0-9]{2,5}$/i.test(p) || /^\/(api|portal|unsubscribe)(\/|$)/.test(p)) return null;
  // Browsers say when a person opens a page. Most robots leave this out.
  if (h('sec-fetch-dest') !== 'document' || h('sec-fetch-mode') !== 'navigate' || /prefetch|prerender/i.test(h('sec-purpose') + h('purpose'))) return null;
  const ua = h('user-agent'); if (ua.length < 20 || BOT.test(ua)) return null;
  if (/(?:^|;\s*)__Host-pl_session=/.test(h('cookie'))) return null; // logged in to the portal: Antoine, a freelancer or a client
  const m = p.match(/^\/zh_(TW|CN)(?=\/|$)/), path = (m ? p.slice(6) : p).replace(/\/+$/, '') || '/';
  let from = ''; try { const r = new URL(h('referer')); from = /^(https?|android-app):$/.test(r.protocol) ? r.hostname : ''; } catch {}
  const inside = h('sec-fetch-site') === 'same-origin' || OWN.test(from) || from === url.hostname;
  const utm = (url.searchParams.get('utm_source') || '').trim(), said = /^[\w .-]{1,40}$/.test(utm) ? utm : '';
  const word = (k) => { const x = (url.searchParams.get(k) || '').trim(); return /^[\p{L}\p{N} ._-]{1,60}$/u.test(x) ? x : ''; };
  let ref = ''; try { const r = new URL(h('referer')); if (!inside && r.protocol === 'https:' && r.pathname.length > 1) ref = `${r.hostname.replace(/^www\./, '')}${r.pathname}`.slice(0, 200); } catch {} // never what stands after the question mark
  return { ref, camp: inside ? '' : word('utm_campaign'), path: path.slice(0, 200), lang: m ? m[1].toLowerCase() : 'en', entry: inside ? 0 : 1, source: inside ? '' : sourceName(said || from), device: /mobi|android|iphone|ipad/i.test(ua) ? 'Phone or tablet' : 'Computer' };
}

let salt = { date: '', value: '' };
async function secret(db, date) {
  if (salt.date === date) return salt.value;
  await db.batch([db.prepare('INSERT OR IGNORE INTO web (key,value) VALUES (?,?)').bind(`salt:${date}`, JSON.stringify(token())), db.prepare("DELETE FROM web WHERE key>='salt:' AND key<?").bind(`salt:${date}`)]);
  salt = { date, value: await read(db, `salt:${date}`) }; return salt.value;
}
const who = async (request, db, date) => (await sha(`${await secret(db, date)}|${request.headers.get('cf-connecting-ip') || ''}|${request.headers.get('user-agent')}`)).slice(0, 16);
// The page says that somebody is there. Only today's visits of the same device are marked.
export async function sawPerson(request, env) {
  const ua = request.headers.get('user-agent') || ''; if (ua.length < 20 || BOT.test(ua)) return;
  const date = day(now()); await env.PORTAL.prepare('UPDATE visits SET human=1 WHERE date=? AND visitor=? AND human=0').bind(date, await who(request, env.PORTAL, date)).run();
}
export async function countVisit(request, env, url, status) {
  const v = visit(request, url, status); if (!v) return;
  const cf = request.cf || {}; if (env.PORTAL_DEV !== '1' && HOSTING.test(cf.asOrganization || '')) return;
  const db = env.PORTAL, date = day(now());
  const visitor = await who(request, db, date), city = String(cf.city || '').slice(0, 60), country = /^[A-Z]{2}$/.test(cf.country || '') ? cf.country : '';
  // Nobody reads 200 pages in a day
  await db.prepare('INSERT INTO visits (date,visitor,path,lang,entry,source,country,device,ref,camp,city,human) SELECT ?,?,?,?,?,?,?,?,?,?,?,coalesce((SELECT max(human) FROM visits WHERE date=? AND visitor=?),0) WHERE (SELECT count(*) FROM visits WHERE date=? AND visitor=?)<200').bind(date, visitor, v.path, v.lang, v.entry, v.source, country, v.device, v.ref, v.camp, city, date, visitor, date, visitor).run();
}

// ---------- Google Search Console ----------
// GOOGLE_KEY is a Worker secret: the JSON key of a Google service account that may only look at polylocal.eu in Search Console.
const b64 = (x) => btoa(typeof x === 'string' ? x : String.fromCharCode(...new Uint8Array(x))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function parseKey(raw) {
  let k; try { k = JSON.parse(raw); } catch { throw new Error('GOOGLE_KEY is not complete. Paste the whole content of the JSON file, from the first { to the last }.'); }
  if (k?.type !== 'service_account' || !k.client_email || !k.private_key) throw new Error('GOOGLE_KEY is not the key of a service account.');
  return k;
}
async function login(env, k) {
  let key; try { key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(k.private_key.replace(/-----[^-]+-----|\s/g, '')), (c) => c.charCodeAt(0)), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']); } catch { throw new Error('The private key in GOOGLE_KEY cannot be read. Paste the whole JSON file again.'); }
  const t = now(), body = `${b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64(JSON.stringify({ iss: k.client_email, scope: 'https://www.googleapis.com/auth/webmasters.readonly', aud: 'https://oauth2.googleapis.com/token', iat: t, exp: t + 600 }))}`;
  const sig = b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(body)));
  const j = await ask(`${env.GOOGLE_URL || 'https://oauth2.googleapis.com'}/token`, { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${body}.${sig}` }) });
  if (!j.access_token) throw new Error('Google did not accept the key.'); return j.access_token;
}
async function ask(url, init) {
  let r; try { r = await fetch(url, { ...init, signal: AbortSignal.timeout(20000) }); } catch { throw new Error('Google did not answer.'); }
  const j = await r.json().catch(() => ({})); if (r.ok) return j;
  const why = String(j.error_description || j.error?.message || '').replace(/ya29\.\S+/g, '').slice(0, 220);
  throw new Error(`Google answered with error ${r.status}.${why ? ` Its reason: ${why}` : ''}`);
}
export async function syncWeb(env) {
  const db = env.PORTAL; await db.prepare('DELETE FROM visits WHERE date<?').bind(day(now() - KEEP * DAY)).run();
  if (!env.GOOGLE_KEY) return false;
  const old = (await read(db, 'gsc')) || {};
  try {
    const k = parseKey(env.GOOGLE_KEY), head = { authorization: `Bearer ${await login(env, k)}`, 'content-type': 'application/json' }, api = `${env.GOOGLE_URL || 'https://www.googleapis.com'}/webmasters/v3/sites`;
    const sites = ((await ask(api, { headers: head })).siteEntry || []).filter((s) => s.permissionLevel !== 'siteUnverifiedUser').map((s) => s.siteUrl), site = ['sc-domain:polylocal.eu', 'https://polylocal.eu/'].find((s) => sites.includes(s));
    if (!site) throw new Error(`The key works, but it may not see polylocal.eu yet. In Search Console, add ${k.client_email} as a user.`);
    // The first time everything Google still has (16 months), after that the last days again, because Google corrects them.
    const last = old.site === site && (await db.prepare("SELECT max(date) d FROM gsc WHERE dim='total'").first()).d, to = day(now()), from = last ? add(last, -10) : add(to, -480);
    for (const dim of ['total', 'query', 'page', 'country']) {
      const rows = [];
      for (let start = 0; start < 100000; start += 25000) {
        const got = (await ask(`${api}/${encodeURIComponent(site)}/searchAnalytics/query`, { method: 'POST', headers: head, body: JSON.stringify({ startDate: from, endDate: to, dimensions: dim === 'total' ? ['date'] : ['date', dim], rowLimit: 25000, startRow: start, dataState: 'all' }) })).rows || [];
        rows.push(...got.map((r) => [r.keys[0], String(r.keys[1] || '').slice(0, 300), r.clicks, r.impressions, r.position * r.impressions])); if (got.length < 25000) break;
      }
      const put = [db.prepare('DELETE FROM gsc WHERE dim=? AND date>=?').bind(dim, from)];
      for (let i = 0; i < rows.length; i += 2000) put.push(db.prepare("INSERT OR REPLACE INTO gsc (dim,date,name,clicks,imps,pos) SELECT ?,json_extract(value,'$[0]'),json_extract(value,'$[1]'),json_extract(value,'$[2]'),json_extract(value,'$[3]'),json_extract(value,'$[4]') FROM json_each(?)").bind(dim, JSON.stringify(rows.slice(i, i + 2000))));
      await db.batch(put);
    }
    await write(db, 'gsc', { at: now(), good: now(), site });
  } catch (e) { await write(db, 'gsc', { ...old, at: now(), error: String(e.message).slice(0, 400) }); }
  return true;
}

// ---------- what the admin sees ----------
export async function webState(env, days) {
  if (![7, 28, 90, 365].includes(days)) throw new Refuse('invalid');
  const db = env.PORTAL, to = day(now()), from = add(to, 1 - days), before = add(from, -days), T = (d) => Date.parse(`${d}T00:00:00Z`) / 1000;
  const g = (await read(db, 'gsc')) || {}, gTo = (await db.prepare("SELECT max(date) d FROM gsc WHERE dim='total'").first()).d || to, gFrom = add(gTo, 1 - days);
  const by = (col, more = '') => db.prepare(`SELECT ${col} name,count(DISTINCT date||visitor) visitors,count(*) views FROM visits WHERE date>=? AND human=1 ${more} GROUP BY ${col} ORDER BY visitors DESC,views DESC LIMIT 15`).bind(from);
  const found = (dim) => db.prepare('SELECT name,sum(clicks) clicks,sum(imps) imps,sum(pos)/max(sum(imps),1) pos FROM gsc WHERE dim=? AND date>=? GROUP BY name ORDER BY clicks DESC,imps DESC LIMIT 15').bind(dim, gFrom);
  const did = ['audits', 'trainings', 'seats', 'subscribers'].map((t) => db.prepare(`SELECT '${t}' name,sum(created>=?) n,sum(created<?) old FROM ${t} WHERE created>=?`).bind(T(from), T(from), T(before)));
  const r = (await db.batch([db.prepare('SELECT min(date) d FROM visits'), db.prepare('SELECT date,count(DISTINCT CASE WHEN human=1 THEN visitor END) visitors,sum(human) views,count(DISTINCT CASE WHEN human=0 THEN visitor END) robots FROM visits WHERE date>=? GROUP BY date ORDER BY date').bind(before),
    by('path'), by('source', 'AND entry=1'), by('country'), by('lang'), by('device'), ...did,
    db.prepare("SELECT date,clicks,imps,pos FROM gsc WHERE dim='total' AND date>=? ORDER BY date").bind(add(gFrom, -days)), db.prepare("SELECT min(date) d FROM gsc WHERE dim='total'"), found('query'), found('page'), found('country'),
    // For each source: how much people read, and the first page, place, campaign and exact page they came from
    db.prepare("SELECT f.source name,count(DISTINCT f.date||f.visitor) visitors,count(v.id) views FROM (SELECT date,visitor,source,min(id) id FROM visits WHERE date>=? AND human=1 AND entry=1 GROUP BY date,visitor) f JOIN visits v ON v.date=f.date AND v.visitor=f.visitor GROUP BY f.source ORDER BY visitors DESC LIMIT 25").bind(from),
    ...['path', 'country', 'city', 'camp', 'ref'].map((c) => db.prepare(`SELECT source,${c} name,max(country) country,count(DISTINCT date||visitor) n FROM visits WHERE date>=? AND human=1 AND entry=1 AND ${c}<>'' GROUP BY source,${c} ORDER BY n DESC LIMIT 200`).bind(from)),
    db.prepare('SELECT date,visitor,path,lang,entry,source,ref,camp,country,city,device FROM visits WHERE human=1 AND date||visitor IN (SELECT date||visitor FROM visits WHERE date>=? AND human=1 GROUP BY date,visitor ORDER BY max(id) DESC LIMIT 40) ORDER BY id').bind(from)])).map((x) => x.results);
  const part = (i, s) => r[i].filter((x) => x.source === s).slice(0, 6).map(({ name, country, n }) => ({ name, country, n }));
  const seen = {}; for (const { visitor, ...x } of r[22]) { // one line for each visitor, the pages in the order they were opened
    const k = `${x.date}${visitor}`; (seen[k] ||= { date: x.date, source: x.source || 'Direct', ref: x.ref, camp: x.camp, country: x.country, city: x.city, device: x.device, pages: [] }).pages.push(x.path);
    if (x.entry && seen[k].source === 'Direct' && x.source !== 'Direct') Object.assign(seen[k], { source: x.source, ref: x.ref, camp: x.camp });
    const v = seen[k]; delete seen[k]; seen[k] = v; // the newest visitor last
  }
  const latest = Object.values(seen).reverse().map((x) => ({ ...x, more: Math.max(0, x.pages.length - 12), pages: x.pages.slice(0, 12) }));
  return { latest, bySource: r[16].map((s) => ({ ...s, pages: part(17, s.name), countries: part(18, s.name), cities: part(19, s.name), camps: part(20, s.name), refs: part(21, s.name) })), days, from, to, since: r[0][0].d || '', daily: r[1], pages: r[2], sources: r[3], countries: r[4], langs: r[5], devices: r[6], did: [7, 8, 9, 10].map((i) => ({ name: r[i][0].name, n: r[i][0].n || 0, old: r[i][0].old || 0 })),
    google: { on: !!env.GOOGLE_KEY, at: g.at || 0, good: g.good || 0, error: g.error || '', site: g.site || '', from: gFrom, to: gTo, since: r[12][0].d || '', daily: r[11], queries: r[13], pages: r[14], countries: r[15] } };
}
export const WEB = {
  async 'web.sync'(db, u, b, x) { const last = await read(db, 'last'); if (last && now() - last < 20) throw new Refuse('slow_down', 429); await write(db, 'last', now()); if (!(await syncWeb(x.env))) throw new Refuse('no_google'); return 'Search Console read'; },
};
