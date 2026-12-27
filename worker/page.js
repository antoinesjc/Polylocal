// Reads the page of an event on another website, so the event form in the portal can be filled in from its link.
// First the data many event sites publish for Google (schema.org), then the page's title, summary and visible text.
import { Refuse } from './lib.js';

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '–', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', hellip: '…', eacute: 'é', euro: '€', pound: '£' };
const plain = (s) => String(s ?? '').replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => { if (e[0] !== '#') return NAMED[e.toLowerCase()] ?? m; const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1)); return n > 31 && n < 0x110000 ? String.fromCodePoint(n) : ' '; });
const strip = (s) => plain(String(s ?? '').replace(/<[^>]+>/g, ' ')).replace(/[ \t\u00a0]+/g, ' ').trim();
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const two = (n) => String(n).padStart(2, '0');
function toDate(y, m, d) { const t = new Date(Date.UTC(y, m - 1, d)); return y >= 2020 && y < 2100 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? `${y}-${two(m)}-${two(d)}` : ''; }
export function findDate(s) {
  let m; const mon = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?';
  if ((m = s.match(/(20\d\d)\s*[年./-]\s*(\d{1,2})\s*[月./-]\s*(\d{1,2})/))) return toDate(+m[1], +m[2], +m[3]);
  if ((m = s.match(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${mon},?\\s+(20\\d\\d)`, 'i')))) return toDate(+m[3], MONTHS.indexOf(m[2].toLowerCase()) + 1, +m[1]);
  if ((m = s.match(new RegExp(`\\b${mon}\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(20\\d\\d)`, 'i')))) return toDate(+m[3], MONTHS.indexOf(m[1].toLowerCase()) + 1, +m[2]);
  return '';
}
export function findTimes(s) {
  const T = '(\\d{1,2})(?:[:：](\\d{2}))?\\s*(am|pm)?', m = s.match(new RegExp(`(?<![\\d:])${T}\\s*(?:to|until|till|-|–|—|~|～|至|到)\\s*${T}(?![\\d:])`, 'i'));
  const at = (h, mi, ap) => { h = +h; if (ap) h = (h % 12) + (/pm/i.test(ap) ? 12 : 0); return h < 24 && +(mi || 0) < 60 ? `${two(h)}:${mi || '00'}` : ''; };
  if (m && (m[2] || m[3] || m[6]) && (m[5] || m[6])) return [at(m[1], m[2], m[3] || m[6]), at(m[4], m[5], m[6])];
  const one = s.match(/(?<![\d:])(\d{1,2}):(\d{2})\s*(am|pm)?(?![\d:])/i) || s.match(/(?<![\d:])(\d{1,2})()\s*(am|pm)\b/i);
  return one ? [at(one[1], one[2], one[3]), ''] : ['', ''];
}
const PRICE = /(?:NT\$|US\$|HK\$|S\$|€|\$|£|¥|TWD|USD|EUR)\s?\d[\d.,]*|\d[\d.,]*\s?(?:€|EUR|TWD|NTD|元)/i;

function jsonEvent(html) {
  for (const m of html.matchAll(/<script[^>]*type=["']?application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let d; try { d = JSON.parse(m[1]); } catch { continue; }
    const q = [d]; let left = 500;
    while (q.length && left--) { const x = q.shift(); if (!x || typeof x !== 'object') continue; if ([].concat(x['@type'] || []).some((t) => /Event$/.test(t)) && x.startDate) return x; q.push(...(Array.isArray(x) ? x : Object.values(x))); }
  }
  return null;
}
const stamp = (s) => { const m = String(s || '').match(/^(\d{4}-\d\d-\d\d)(?:[T ](\d\d:\d\d))?/); return m ? [m[1], m[2] || ''] : ['', '']; };

export function readEvent(html, url) {
  const meta = (n) => { for (const m of html.matchAll(/<meta\b[^>]*>/gi)) { const k = m[0].match(/(?:property|name)\s*=\s*["']([^"']+)["']/i); if (k && k[1].toLowerCase() === n) { const c = m[0].match(/content\s*=\s*(?:"([^"]*)"|'([^']*)')/i); if (c) return plain(c[1] ?? c[2]).trim(); } } return ''; };
  const h1 = strip((html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [])[1]), title = strip((html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i) || [])[1]);
  const e = { title: meta('og:title') || h1 || title, text: meta('og:description') || meta('description'), date: '', starts: '', ends: '', place: '', price: '', link: url };
  const j = jsonEvent(html);
  if (j) {
    e.title = strip(j.name) || e.title; e.text = strip(j.description) || e.text;
    [e.date, e.starts] = stamp(j.startDate); e.ends = stamp(j.endDate)[1];
    const l = [].concat(j.location || [])[0], a = l && l.address;
    if (typeof l === 'string') e.place = strip(l); else if (l) e.place = [l.name, typeof a === 'string' ? a : a && [a.streetAddress, a.addressLocality].filter(Boolean).join(', ')].filter(Boolean).map(strip).filter((x, i, all) => all.indexOf(x) === i).join(', ');
    const o = [].concat(j.offers || [])[0], p = o && (o.price ?? o.lowPrice); if (p != null && p !== '') e.price = Number(p) === 0 ? '' : `${o.priceCurrency === 'TWD' ? 'NT$' : o.priceCurrency === 'EUR' ? '€' : `${o.priceCurrency || ''} `}${p}`.trim();
  }
  // The visible text, one line per block. Links to a map are marked, because the address stands just before them.
  let lines = plain(html.replace(/<(script|style|svg|noscript|template|head)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<a\b[^>]*href=["'][^"']*(?:maps\.|\/maps|goo\.gl)[^"']*["'][^>]*>/gi, '\n@@map\n').replace(/<\/?(?:p|div|li|ul|ol|br|h\d|section|article|header|footer|small|table|tr|td|dt|dd|main|nav|button|form|label|time)\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ')).split('\n').map((x) => x.replace(/[ \t\r\u00a0]+/g, ' ').trim()).filter(Boolean);
  const top = h1 ? lines.findIndex((x) => x === h1.replace(/\s+/g, ' ')) : -1; if (top > 0 && lines.slice(top).some((x) => x.length < 160 && findDate(x))) lines = lines.slice(top); // skip menus and dates above the title
  let di = lines.findIndex((x) => x.length < 160 && findDate(x));
  if (!e.date && di >= 0) e.date = findDate(lines[di]);
  if (di < 0) di = 0;
  if (!e.starts) for (const x of lines.slice(di, di + 5)) { const r = findTimes(x.replace(/20\d\d\s*[年./-]\s*\d{1,2}\s*[月./-]\s*\d{1,2}日?/, ' ')); if (r[0]) { [e.starts, e.ends] = r; break; } }
  if (!e.place) { const mi = lines.indexOf('@@map', di); if (mi > 0) e.place = lines.slice(Math.max(di + 1, mi - 2), mi).filter((x) => x.length < 160 && !findDate(x) && !findTimes(x)[0]).join(', '); }
  if (!e.price) e.price = lines.slice(di).find((x) => x.length <= 80 && PRICE.test(x)) || '';
  for (const [k, n] of [['title', 160], ['text', 2000], ['place', 200], ['price', 80]]) e[k] = e[k].length > n ? `${e[k].slice(0, n - 1)}…` : e[k];
  const zh = /[\u4e00-\u9fff]/.test(e.title + e.text), tag = ((html.match(/<html\b[^>]*\blang=["']([^"']+)/i) || [])[1] || '').toLowerCase();
  e.lang = !zh ? 'en' : /cn|hans|sg/.test(tag) || (!/tw|hk|hant/.test(tag) && /[们这国动为时会发广业]/.test(e.title + e.text)) ? 'cn' : 'tw';
  return e;
}

export async function fetchEvent(address, own) {
  const u = new URL(address); // only public websites, never ourselves
  if (u.hostname === own || !/\.[a-z]{2,}$/i.test(u.hostname) || u.port || u.username) throw new Refuse('bad_link');
  let r; try { r = await fetch(u.href, { headers: { accept: 'text/html', 'user-agent': 'Mozilla/5.0 (compatible; PolylocalPortal/1.0; +https://polylocal.eu)' }, signal: AbortSignal.timeout(10000) }); } catch { throw new Refuse('page_unreadable', 502); }
  if (!r.ok || !/html/.test(r.headers.get('content-type') || '')) throw new Refuse('page_unreadable', 502);
  const parts = [], rd = r.body.getReader(); let size = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); size += value.length; if (size > 3e6) { await rd.cancel(); break; } }
  const all = new Uint8Array(size); let at = 0; parts.forEach((p) => { all.set(p, at); at += p.length; });
  const e = readEvent(new TextDecoder().decode(all), u.href); if (!e.title) throw new Refuse('page_unreadable', 502);
  return e;
}
