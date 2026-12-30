// Pages How we work and Events, the training form, and the dashboard section of the homepage.
// The list of events comes from /api/events (added in the admin portal, tab Events). Behaviour: agency-client.js.
import { NEW, PORTAL } from './agency-new-text.js';
import { PAST, PAST_IMG, PAST_TEXT } from './agency-events-text.js';
import { TOPICS, SPEAK } from '../../../worker/events.js';

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
for (const [l, t] of Object.entries(NEW)) if (Object.keys(t.form.training.topics).join() !== Object.keys(TOPICS).join() || Object.keys(t.form.training.speaks).join() !== Object.keys(SPEAK).join()) throw new Error(`training form ${l} does not match worker/events.js`);
const shot = (view, lang) => `/assets/agency/dash-${view}-${PORTAL[lang]}.webp`;

export const homeDash = (lang, href) => { const t = NEW[lang].home; return `<section class="x-portal x-portal-home" id="dashboard"><div class="wrap"><div><h2>${esc(t.title)}</h2><p>${esc(t.body)}</p><a class="b b-ink" href="${href('/how-we-work', lang)}">${esc(t.link)}</a></div><img src="${shot('overview', lang)}" alt="${esc(t.alt)}" loading="lazy" width="1200" height="760"></div></section>`; };

export function field(t, name, label, { need, tag = 'input', attrs = '', body = '', full } = {}) {
  return `<label${full ? ' class="full"' : ''}${need ? ' data-need' : ''}><span>${esc(label)}${need ? '' : ` <small>(${esc(t.opt)})</small>`}</span><${tag} name="${name}"${need ? ' required' : ''} ${attrs}>${tag === 'input' ? '' : `${body}</${tag}>`}<em hidden></em></label>`;
}
const options = (o, first) => (first ? '<option value=""></option>' : '') + Object.entries(o).map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('');
export function form(kind, lang, policy) {
  const t = NEW[lang].form, k = t[kind];
  const who = field(t, 'name', t.name, { need: true, attrs: 'autocomplete="name" maxlength="120"' }) + field(t, 'company', t.company, { need: kind === 'training', attrs: 'autocomplete="organization" maxlength="160"' }) + field(t, 'email', kind !== 'training' ? (lang === 'zh-CN' ? '邮箱' : 'Email') : t.email, { need: true, full: kind !== 'training', attrs: 'type="email" autocomplete="email" maxlength="200"' });
  const more = kind === 'training' ? field(t, 'topic', k.topic, { need: true, tag: 'select', body: options(k.topics, true), full: true }) + field(t, 'people', k.people, { attrs: 'maxlength="60"' }) + field(t, 'place', k.place, { attrs: 'maxlength="160"' }) : '';
  const end = kind === 'training' ? field(t, 'speak', k.speak, { tag: 'select', body: options(k.speaks, true) }) + field(t, 'extra', k.extra, { tag: 'textarea', attrs: 'rows="4" maxlength="2000"', full: true }) : '';
  return `<form class="x-form" data-enq="${kind}" novalidate data-msg="${esc(JSON.stringify({ need: t.need, bad: t.bad, full: t.full, slow: t.slow, fail: t.fail, done: k.done }))}">${more}${who}${end}<input class="trap" name="trap" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="full"><button class="b b-ink" type="submit">${esc(k.send)}</button><p class="x-note" role="alert"></p><p class="fine">${esc(k.privacy || t.privacy)} <a href="${policy}">${esc(t.policy)}</a></p></div></form>`;
}

export function trainingExtra(lang, to) {
  const t = NEW[lang], f = t.form.training;
  return `<section class="x-sec"><div class="wrap"><h2>${esc(t.topicsT)}</h2><div class="x-how">${t.topics.map(([a, b]) => `<div><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join('')}</div><p class="x-after">${esc(t.topicsN)}</p></div></section>
<section class="x-ask" id="ask"><div class="wrap"><div><h2>${esc(f.title)}</h2><p>${esc(f.intro)}</p><a class="x-more" href="${to('/events')}">${esc(t.dates)}</a></div>${form('training', lang, to('/privacy-policy'))}</div></section>`;
}

// Partners: name, website, logo file and its size. One quiet row like "Featured in", so every logo is one colour (#182129) on transparent.
// To add one, add a line here and its logo in widgets/assets/logos; its height is set in agency-pages.css under "partners".
const PARTNERS = [['Founduz', 'https://www.founduz.com/', 'partner-founduz.png', 815, 120, 'fz'], ['Bubble Tea Island', 'https://www.bubbleteaisland.com/', 'partner-bubble-tea-island.png', 710, 300, 'bti'], ['Círculo Empresarial', 'https://circulo-empresarial.com/', 'partner-circulo-empresarial.png', 534, 606, 'ce']]; // without an address the logo is not a link
export const partners = (lang) => `<section class="x-pressbar x-partners"><div class="wrap x-press"><p>${esc(NEW[lang].partT)}</p>${PARTNERS.map(([n, url, img, w, h, c]) => { const i = `<img class="${c}" src="/assets/logos/${img}" alt="${n}" width="${w}" height="${h}" loading="lazy">`; return url ? `<a href="${url}" target="_blank" rel="noopener">${i}</a>` : i; }).join('')}</div></section>`;

export function newPages(lang, to, band, faq, add) {
  const N = NEW[lang];
  {
    const t = N.how;
    add('/how-we-work', t.seo, 'amsterdam', `<section class="x-hero ink x-plain x-fig"><div class="wrap"><div><h1>${esc(t.h1)}</h1><p class="x-lead">${esc(t.lead)}</p></div><canvas class="x-dots" data-dots="how" width="1120" height="640" aria-hidden="true"></canvas></div></section>
<section class="x-sec"><div class="wrap"><h2>${esc(t.stepsT)}</h2><ol class="x-steps">${t.steps.map(([a, b]) => `<li><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join('')}</ol></div></section>
<section class="x-dash"><div class="wrap"><h2>${esc(t.dashT)}</h2><div class="x-tabs" data-tabs><div class="x-tablist" role="tablist" aria-label="${esc(t.dashT)}">${t.views.map(([v, l, d], i) => `<button type="button" role="tab" id="tab-${v}" aria-controls="view-${v}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}><b>${esc(l)}</b><span>${esc(d)}</span></button>`).join('')}</div><div class="x-views">${t.views.map(([v, l], i) => `<div role="tabpanel" id="view-${v}" aria-labelledby="tab-${v}"${i ? ' hidden' : ''}><img src="${shot(v, lang)}" alt="${esc(l)}" width="1200" height="760" loading="lazy"></div>`).join('')}</div></div><p class="x-demo"><a class="b b-ink" target="_blank" rel="noopener" href="/portal-demo#${{ en: 'en', 'zh-TW': 'tw', 'zh-CN': 'cn' }[lang]}">${esc(t.demo)}</a><span>${esc(t.shot)}</span></p></div></section>
<section class="x-sec"><div class="wrap"><h2>${esc(t.whoT)}</h2><div class="x-how three">${t.who.map(([a, b]) => `<div><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join('')}</div></div></section>
<section class="x-sec x-tint"><div class="wrap x-two"><div><h2>${esc(t.faqT)}</h2></div>${faq(t.faq)}</div></section>${band}`);
  }
  {
    const t = N.events, P = PAST_TEXT[lang];
    const card = ([p, a, d, b], i) => `<a class="x-guide" href="${to(`/events/${PAST[i]}`)}"><img src="/assets/agency/${p}.jpg" alt="" loading="lazy"><span><b>${esc(a)}</b><span>${esc(b)}</span><small>${esc(d)}</small></span></a>`;
    PAST.forEach((slug, i) => {
      const e = P.pages[i], title = t.past[i][1], [cover, one, two] = PAST_IMG[i], pic = (n, k) => `<img src="/assets/agency/${n}.jpg" alt="${esc(e.alts[k])}"${k ? ' loading="lazy"' : ''}>`;
      const ps = (a) => a.map((x) => `<p>${esc(x)}</p>`).join('');
      add(`/events/${slug}`, [`${title} | Polylocal`, e.seo], cover, `<article class="x-article x-past"><header class="wrap"><p class="x-crumb"><a href="${to('/events')}">${esc(P.back)}</a></p><h1>${esc(title)}</h1><p class="x-lead">${esc(e.lead)}</p><dl class="x-when4">${[P.when, P.where, P.who, P.withL].map((l, k) => (e.facts[k] ? `<div><dt>${esc(l)}</dt><dd>${esc(e.facts[k])}</dd></div>` : '')).join('')}</dl></header>${pic(cover, 0).replace('<img', '<img class="x-cover"')}
<div class="x-prose">${ps(e.intro)}${e.talks ? `<h2>${esc(P.talks)}</h2><ol class="x-talks">${e.talks.map(([a, b, c]) => `<li><h3>${esc(a)}</h3><p>${esc(b)}</p><p class="x-by">${esc(c)}</p></li>`).join('')}</ol>` : ''}<h2>${esc(e.afterT)}</h2>${ps(e.after)}<div class="x-duo">${pic(one, 1)}${pic(two, 2)}</div><h2>${esc(P.took)}</h2><ul class="ticks">${e.took.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></article>
<section class="x-office"><div class="wrap"><div><h2>${esc(P.next)}</h2><p>${esc(P.nextP)}</p></div><a class="b b-ink" href="${to('/events')}">${esc(P.nextL)}</a></div></section>
<section class="x-sec"><div class="wrap"><h2>${esc(P.more)}</h2><div class="x-guides two">${t.past.map((x, k) => (k === i ? '' : card(x, k))).join('')}</div></div></section>${band}`);
    });
    const sign = `<template>${form('reserve', lang, to('/privacy-policy'))}</template><dialog class="x-pay" aria-labelledby="pay-t" data-p="${esc(JSON.stringify(t.pay))}"><button type="button" class="x-shut" aria-label="${esc(t.pay.close)}">×</button><h2 id="pay-t"></h2><p class="x-facts"></p><p class="x-sum"></p><div class="x-step">${form('ticket', lang, to('/privacy-policy'))}</div><div class="x-stripe"></div><div class="x-end" tabindex="-1" aria-live="polite"></div><p class="fine x-rule"></p></dialog>`; // the free sign-up form and the window for tickets, on the list and on every event page
    // Frame for the page of one event. worker/eventpage.js puts the event in; the words with __ are filled in there.
    add('/events/_page', ['__TITLE__ | Polylocal', '__DESC__'], '__IMG__', `__BODY__
<div class="x-hold" data-hold data-t="${esc(JSON.stringify(t.t))}">${sign}</div>
<section class="x-office"><div class="wrap"><div><h2>${esc(P.next)}</h2><p>${esc(P.nextP)}</p></div><a class="b b-ink" href="${to('/events')}">${esc(P.nextL)}</a></div></section>${band}
<script type="application/ld+json">__LD__</script>`);
    add('/events', t.seo, 'event-talks', `<section class="x-hero ink x-plain x-fig"><div class="wrap"><div><h1>${esc(t.h1)}</h1><p class="x-lead">${esc(t.lead)}</p></div><canvas class="x-dots" data-dots="events" width="1120" height="640" aria-hidden="true"></canvas></div></section>
<section class="x-sec"><div class="wrap"><h2>${esc(t.nextT)}</h2><div class="x-events" data-events data-t="${esc(JSON.stringify(t.t))}" data-fail="${esc(t.fail)}"><p class="x-wait" aria-live="polite">…</p></div><div class="x-none" hidden><p>${esc(t.none)}</p><a class="b b-ink" href="#news">${esc(t.noneL)}</a></div>${sign}</div></section>
<section class="x-office"><div class="wrap"><div><h2>${esc(t.officeT)}</h2><p>${esc(t.office)}</p></div><a class="b b-ink" href="${to('/services/training')}">${esc(t.officeL)}</a></div></section>
<section class="x-sec"><div class="wrap"><h2>${esc(t.pastT)}</h2><div class="x-guides">${t.past.map(card).join('')}</div></div></section>${partners(lang)}${band}`);
  }
}
