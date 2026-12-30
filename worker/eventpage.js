// A page of its own for every event in the portal: /events/<slug>, /zh_TW/events/<slug> and /zh_CN/events/<slug>.
// The frame (header, footer, pop-up, styles) is built with the site, as events/_page.html (agency-new.js). Here the event goes into it,
// on the server, so Google, LinkedIn and LINE read the text and show the poster.
import { esc } from './lib.js';
import { forPublic, today } from './events.js';
import { money } from './tickets.js';

const SITE = 'https://polylocal.eu', LANG = { en: 'en', zh_TW: 'zh-TW', zh_CN: 'zh-CN' };
const W = {
  en: { back: 'All events', workshop: 'Workshop', event: 'Event', when: 'When', where: 'Where', lang: 'Language', price: 'Price', zh: 'Mandarin', en: 'English', both: 'Mandarin and English', es: 'Spanish', free: 'Free', until: '{a} until {d}, then {b}', buy: 'Buy a ticket', go: 'Reserve a place', out: 'Register', outN: 'Registration is on {h}.', full: 'Fully booked', past: 'This event has already taken place.', pastL: 'See the next events', alt: 'Poster of the event: ', notice: ['Please note: this event will be held mainly in Spanish.', '請注意：本活動主要以西班牙語進行。'], sep: ', ' },
  'zh-TW': { back: '所有活動', workshop: '工作坊', event: '活動', when: '時間', where: '地點', lang: '語言', price: '票價', zh: '中文', en: '英文', both: '中文與英文', es: '西班牙語', free: '免費', until: '{d}（含）前 {a}，之後 {b}', buy: '購買票券', go: '我要報名', out: '前往報名', outN: '報名在 {h} 進行。', full: '已額滿', past: '本活動已結束。', pastL: '查看近期活動', alt: '活動海報：', notice: ['請注意：本活動主要以西班牙語進行。', 'Please note: this event will be held mainly in Spanish.'], sep: '，' },
  'zh-CN': { back: '所有活动', workshop: '工作坊', event: '活动', when: '时间', where: '地点', lang: '语言', price: '票价', zh: '中文', en: '英语', both: '中文和英语', es: '西班牙语', free: '免费', until: '{d}（含）前 {a}，之后 {b}', buy: '购买票券', go: '我要报名', out: '前往报名', outN: '报名在 {h} 进行。', full: '已满员', past: '本活动已结束。', pastL: '查看近期活动', alt: '活动海报：', notice: ['请注意：本活动主要以西班牙语进行。', 'Please note: this event will be held mainly in Spanish.'], sep: '，' },
};

// Plain text from the portal as HTML. A block whose first line is a short heading becomes a heading with a list ("Programa" and its times).
export function prose(text) {
  return text.split(/\n\s*\n/).map((b) => b.split('\n').map((l) => l.trim()).filter(Boolean)).filter((b) => b.length).map((b) => {
    const row = (l) => { const m = /^(\d{1,2}[:.]\d{2}(?:\s*[-–]\s*\d{1,2}[:.]\d{2})?)\s*(?:[·•|:–-]\s*)?(.+)$/.exec(l); return m ? `<li class="t"><b>${esc(m[1])}</b><span>${esc(m[2])}</span></li>` : `<li>${esc(l.replace(/^[•*·–-]\s*/, ''))}</li>`; };
    if (b.length > 2 && b[0].length < 70 && !/[.!?。！？]$/.test(b[0])) return `<h2>${esc(b[0].replace(/[:：]$/, ''))}</h2><ul class="x-rows">${b.slice(1).map(row).join('')}</ul>`;
    return `<p>${b.map(esc).join('<br>')}</p>`;
  }).join('');
}
const day = (d, l, o) => new Date(`${d}T12:00:00Z`).toLocaleDateString(l === 'en' ? 'en-GB' : l, { timeZone: 'UTC', ...o });
const put = (html, values) => html.replace(/__(SLUG|TITLE|DESC|IMG|BODY|LD|SIGN)__/g, (_, k) => values[k]);

// Gives back the page, a redirect, or null when there is no such event.
export async function eventPage(request, env, url) {
  const m = /^(?:\/(zh_TW|zh_CN))?\/events\/([a-z0-9-]{1,90})\/?$/.exec(url.pathname); if (!m || !['GET', 'HEAD'].includes(request.method)) return null;
  const e = await env.PORTAL.prepare('SELECT * FROM events WHERE (slug=?1 OR id=?1) AND shown>0').bind(m[2]).first(); if (!e) return null;
  const pre = m[1] ? `/${m[1]}` : '', slug = e.slug || e.id; if (m[2] !== slug || url.pathname.endsWith('/')) return Response.redirect(`${url.origin}${pre}/events/${slug}${url.search}`, 301);
  const frame = await env.ASSETS.fetch(new Request(`${url.origin}${pre}/events/_page`)); if (!frame.ok) return null;
  const lang = LANG[m[1] || 'en'], w = W[lang], v = await forPublic(env, e, { en: 'en', 'zh-TW': 'tw', 'zh-CN': 'cn' }[lang]), past = e.date < today(), T = v.ticket, home = `${pre}/events`;
  const price = T ? (T.later && !past ? w.until.replace('{a}', money(T.amount, T.cur)).replace('{b}', money(T.later.amount, T.cur)).replace('{d}', day(T.later.to, lang, { day: 'numeric', month: 'long' })) : money(T.amount, T.cur)) : v.price || w.free;
  const hours = v.starts + (v.starts && v.ends ? `–${v.ends}` : ''), date = day(v.date, lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const facts = [[w.when, [date, hours].filter(Boolean).join(w.sep)], [w.where, v.place], [w.lang, w[v.speak]], [w.price, price]];
  const act = past ? `<p class="x-full">${w.past}</p><p><a class="x-back" href="${home}">${w.pastL}</a></p>` : v.full ? `<p class="x-full">${w.full}</p>` : v.link ? `<a class="b b-ink" href="${esc(v.link)}" target="_blank" rel="noopener">${w.out}</a><p class="x-note2">${w.outN.replace('{h}', esc(new URL(v.link).hostname.replace(/^www\./, '')))}</p>` : `<button class="b b-ink" type="button" data-go>${T ? w.buy : w.go}</button>`;
  const img = v.poster ? `/api/poster/${v.id}?v=${v.poster}` : '', first = v.text.split(/\n\s*\n/)[0].replace(/\s+/g, ' ') || `${date}${w.sep}${v.place}`, desc = first.length > 158 ? `${first.slice(0, 155).replace(/\s+\S*$/, '')}…` : first;
  const body = `<article class="x-article x-event" data-one="${esc(JSON.stringify({ ...v, text: '' }))}"><header class="wrap${img ? ' two' : ''}"><div><p class="x-crumb"><a href="${home}">${w.back}</a></p><span class="x-kind">${w[v.kind]}</span><h1>${esc(v.title)}</h1><dl>${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>${v.speak === 'es' ? `<p class="x-lang">${w.notice.map((n) => `<span>${n}</span>`).join('')}</p>` : ''}<div class="x-act">${act}</div></div>${img ? `<img class="x-poster" src="${img}" alt="${esc(w.alt + v.title)}">` : ''}</header>${v.text ? `<div class="x-prose">${prose(v.text)}</div>` : ''}</article>`;
  const ld = { '@context': 'https://schema.org', '@type': 'Event', name: v.title, startDate: v.starts ? `${v.date}T${v.starts}` : v.date, ...(v.ends ? { endDate: `${v.date}T${v.ends}` } : {}), eventStatus: 'https://schema.org/EventScheduled', location: { '@type': 'Place', name: v.place, address: v.place }, description: v.text || desc, ...(img ? { image: [SITE + img] } : {}), url: `${SITE}${pre}/events/${slug}`, ...(T ? { offers: { '@type': 'Offer', price: String(T.amount / 100), priceCurrency: T.cur, url: `${SITE}${pre}/events/${slug}`, availability: `https://schema.org/${v.full ? 'SoldOut' : 'InStock'}` } } : {}) };
  const html = put(await frame.text(), { SLUG: slug, TITLE: esc(v.title), DESC: esc(desc), IMG: img ? esc(img) : '/assets/agency/event-talks.jpg', BODY: body, LD: JSON.stringify(ld).replace(/</g, '\\u003c') });
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', ...(e.shown === 2 ? { 'x-robots-tag': 'noindex' } : {}) } });
}
// The page with our links (/links, for the link in the bio) shows the next event that is on the website. No event, or an error: the page without it.
const NEXT = { en: ['Next event', 'in {l}'], 'zh-TW': ['下一場活動', '{l}進行'], 'zh-CN': ['下一场活动', '{l}进行'] };
export async function linksPage(env, url, asset) {
  const lang = LANG[(/^\/(zh_TW|zh_CN)\//.exec(url.pathname) || [])[1] || 'en'], w = W[lang]; let card = '';
  try {
    const e = await env.PORTAL.prepare('SELECT * FROM events WHERE shown=1 AND date>=? ORDER BY date,starts LIMIT 1').bind(today()).first();
    if (e) {
      const v = await forPublic(env, e, { en: 'en', 'zh-TW': 'tw', 'zh-CN': 'cn' }[lang]), date = day(v.date, lang, { weekday: 'long', day: 'numeric', month: 'long' });
      card = `<a class="card" href="${esc(v.url)}"><img src="${v.poster ? `/api/poster/${v.id}?v=${v.poster}` : '/assets/agency/event-talks.jpg'}" alt=""><span><small>${NEXT[lang][0]}</small><b>${esc(v.title)}</b><i>${esc([date, v.starts].filter(Boolean).join(w.sep))}${w.sep}${esc(NEXT[lang][1].replace('{l}', w[v.speak] || ''))}${v.full ? `${w.sep}${w.full}` : ''}</i></span></a>`;
    }
  } catch (x) { console.error('links: no event', x?.message); }
  return new Response((await asset.text()).replace('<!--EVENT-->', () => card), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' } });
}
// The list for search engines, with the events that are on the website.
export async function sitemap(env, asset) {
  const rows = (await env.PORTAL.prepare("SELECT slug,id FROM events WHERE shown=1 ORDER BY date DESC LIMIT 300").all()).results, add = rows.flatMap((r) => ['', '/zh_TW', '/zh_CN'].map((p) => `  <url><loc>${SITE}${p}/events/${r.slug || r.id}</loc></url>\n`)).join('');
  return new Response((await asset.text()).replace('</urlset>', `${add}</urlset>`), { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'no-cache' } });
}
