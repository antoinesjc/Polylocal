// Inner pages of the agency site. Each entry: path, and for each language title, description, image and body.
// Text: agency-pages-text.js. Styles: agency-pages.css.
import { AGENCY } from './agency-text.js';
import { PAGES, SLUGS } from './agency-pages-text.js';
import { mzCase, mzShow } from './agency-case.js';
import { GUIDES as ALL, LISTED as SHOWN, ONLY_EN, guide } from './agency-guides.js';
import { examples } from './agency-examples.js';
import { auditForm } from './agency-audit.js';
import { NEW } from './agency-new-text.js';
import { field, newPages, partners, trainingExtra } from './agency-new.js';
import { joinPages } from './agency-join.js';
import { mapSvg, flowMap, lower } from './agency-home.js';

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = (n) => `/assets/agency/${n}.jpg`;
export const MZ_PATH = '/blog/case-studies-11/case-study-building-a-digital-education-brand-from-scratch-mandarin-zest-29';

export function agencyPages(lang, href) {
  const T = PAGES[lang]; const U = T.ui; const items = AGENCY[lang].services.items;
  const ex = examples(lang);
  const to = (p) => href(p, lang);
  const li = (xs) => xs.map((x) => `<li>${esc(x)}</li>`).join('');
  const faq = (xs) => `<div class="x-faq">${xs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
  const band = `<section class="x-band"><div class="wrap"><div><h2>${esc(U.band[0])}</h2><p>${esc(U.band[1])}</p></div><a class="b b-ink" href="${to('/contactus')}">${esc(U.cta)}</a></div></section>`;
  const link = (i) => `<li><a class="c${i + 1}" href="${to(`/services/${SLUGS[i]}`)}">${esc(items[i][0])}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg></a></li>`;
  const out = [];
  const add = (path, seo, image, body) => out.push({ path, title: seo[0], description: seo[1], image, body });

  // ---- services overview
  {
    const t = T.services; const [wT, rows, start] = t.which;
    add('/services', t.seo, 'lyon', `<section class="x-hero ink x-fig"><div class="wrap"><div><h1>${esc(t.h1)}</h1><p class="x-lead">${esc(t.lead)}</p></div><canvas class="x-dots" data-dots="services" width="1120" height="640" aria-hidden="true"></canvas></div>
  <div class="wrap"><ol class="x-path" data-seen><span class="x-line" aria-hidden="true"><i></i></span>${t.path.map(([a, b]) => `<li><b>${esc(a)}</b><p>${esc(b)}</p></li>`).join('')}</ol></div></section>
<section class="x-sec"><div class="wrap"><h2 class="sr">${esc(t.list)}</h2>${items.map(([n, text, gets], i) => `<article class="x-row"><div class="x-ex c${i + 1}">${ex[i]}</div><div><h3>${esc(n)}</h3><p>${esc(text)}</p><ul class="ticks">${li(gets)}</ul><a class="x-more" href="${to(`/services/${SLUGS[i]}`)}">${esc(U.more.replace('{x}', /^[A-Z]/.test(n) && lang !== 'en' ? ` ${n}` : lower(n)))}</a></div></article>`).join('')}</div></section>
<section class="x-which"><div class="wrap"><h2>${esc(wT)}</h2><ul>${rows.map(([q, i]) => `<li><a href="${to(`/services/${SLUGS[i]}`)}"><span>${esc(q)}</span><b class="c${i + 1}"><small>${esc(start)}</small>${esc(items[i][0])}</b></a></li>`).join('')}</ul></div></section>${band}`);
  }

  // ---- one page per service
  T.svc.forEach((t, i) => {
    const photo = ['lyon', 'munich', 'paris', 'stockholm', 'valencia', 'flipchart'][i];
    add(`/services/${SLUGS[i]}`, t.seo, photo, `<section class="x-hero x-svc c${i + 1}"><div class="wrap"><div><p class="x-crumb"><a href="${to('/services')}">${esc(U.all)}</a> <span aria-current="page">${esc(items[i][0])}</span></p><h1>${esc(t.h1)}</h1><p class="x-lead">${esc(t.lead)}</p><a class="b b-hero" href="${i === 5 ? '#ask' : to('/contactus')}">${esc(i === 5 ? NEW[lang].form.training.title : U.cta)}</a></div>${ex[i]}</div></section>
<section class="x-sec"><div class="wrap"><h2>${esc(U.steps)}</h2><ol class="x-steps">${t.steps.map(([a, b]) => `<li><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join('')}</ol></div></section>
${i === 5 ? trainingExtra(lang, to) : ''}<section class="x-split"><img src="${img(photo)}" alt="" loading="lazy"><div><h2>${esc(U.gets)}</h2><ul class="ticks">${li(items[i][2])}</ul><h2>${esc(U.needs)}</h2><ul class="ticks">${li(t.needs)}</ul></div></section>
<section class="x-sec"><div class="wrap x-two"><div class="x-fit"><h2>${esc(U.fit)}</h2><ul class="ticks">${li(t.fit)}</ul><p><b>${esc(U.not)}</b>${lang === 'en' ? ' ' : '：'}${esc(t.not)}</p></div><div><h2>${esc(U.faq)}</h2>${faq(t.faq)}</div></div></section>
<section class="x-next"><div class="wrap"><h2>${esc(U.next)}</h2><ul class="x-links">${[0, 1, 2, 3, 4, 5].filter((k) => k !== i).map(link).join('')}</ul></div></section>${band}`);
  });

  // ---- about
  {
    const t = T.about;
    add('/about-us', t.seo, 'taipei', `<section class="x-hero ink x-plain x-about"><div class="wrap"><div><h1>${esc(t.h1)}</h1><p class="x-lead">${esc(t.lead)}</p></div>${flowMap()}</div></section>
<section class="x-sec"><div class="wrap x-exp"><div><h2>${esc(NEW[lang].aboutT)}</h2><a class="x-more" href="${to('/how-we-work')}">${esc(NEW[lang].aboutL)}</a></div><div>${t.how.map(([a, b]) => `<div><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join('')}</div></div></section>
<section class="x-case x-proof"><div class="wrap"><div><h2>${esc(t.ownT)}</h2><p>${esc(t.own)}</p><a class="b" href="${to(MZ_PATH)}">${esc(t.ownL)}</a></div>${mzShow(lang, true)}</div></section>
${partners(lang)}
<section class="x-pressbar"><div class="wrap x-press"><p>${esc(t.press)}</p><img src="/assets/logos/the-diplomat.png" alt="The Diplomat" style="height:24px"><img src="/assets/logos/meet-startups.png" alt="Meet Startups 創業小聚" style="height:46px"></div></section>${band}`);
  }

  newPages(lang, to, band, faq, add);
  joinPages(lang, to, band, add, field);

  // ---- contact
  {
    const t = T.contact;
    add('/contactus', t.seo, 'amsterdam', `<section class="audit x-contact"><div class="wrap a-grid"><div><h1>${esc(t.h1)}</h1><p>${esc(t.lead)}</p><h2>${esc(t.nextT)}</h2><ol class="x-nextsteps">${t.next.map(([a, b]) => `<li><b>${esc(a)}</b><p>${esc(b)}</p></li>`).join('')}</ol></div><div>${auditForm(lang, to('/privacy-policy'))}<p class="x-direct">${esc(t.direct)} <a href="mailto:contact@polylocal.eu">contact@polylocal.eu</a></p></div></div></section>
<section class="x-split"><img src="${img('amsterdam')}" alt="" loading="lazy"><div><h2>${esc(t.faqT)}</h2>${faq(t.faq)}</div></section>`);
  }

  // ---- insights and guides
  const here = (g) => lang === 'en' || !ONLY_EN.includes(g), GUIDES = ALL.filter(here), LISTED = SHOWN.filter(here);
  const guides = GUIDES.map((slug) => guide(slug, lang, to)); // the first one is shown large on Insights
  const card = (g, i) => `<a class="x-guide" href="${to(`/insight/${GUIDES[i]}`)}"><img src="${img(g.img)}" alt="" loading="lazy"><span><b>${esc(g.t)}</b><span>${esc(g.d)}</span><small>${g.min} ${esc(U.minutes)}</small></span></a>`;
  {
    const t = T.insight; const m = T.mz;
    add('/insight', t.seo, 'amsterdam', `<section class="x-hero ink x-plain x-fig"><div class="wrap"><div><h1>${esc(t.h1)}</h1><p class="x-lead">${esc(t.lead)}</p></div><canvas class="x-dots" data-dots="insights" width="1120" height="640" aria-hidden="true"></canvas></div></section>
<section class="x-sec"><div class="wrap"><h2>${esc(t.guides)}</h2><div class="x-guides${lang === 'en' ? ' lead1' : ''}">${LISTED.map((g) => card(guides[GUIDES.indexOf(g)], GUIDES.indexOf(g))).join('')}</div></div></section>
<section class="x-case"><div class="wrap"><div><h2>${esc(t.caseT)}</h2><h3>${esc(m.h1)}</h3><p>${esc(m.lead)}</p><a class="b b-ink" href="${to(MZ_PATH)}">${esc(U.read)}</a></div>${mzShow(lang, true)}</div></section>${band}`);
  }
  const F = AGENCY[lang].footer.news, A = T.insight.side; // the two boxes next to an article
  guides.forEach((g, i) => {
    add(`/insight/${GUIDES[i]}`, [`${g.seo || g.t} | Polylocal`, g.d], g.img, `${g.date ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: g.t, description: g.d, inLanguage: lang, datePublished: g.date, image: `https://polylocal.eu${img(g.img)}`, mainEntityOfPage: `https://polylocal.eu${to(`/insight/${GUIDES[i]}`)}`, author: { '@type': 'Organization', name: 'Polylocal', url: 'https://polylocal.eu' }, publisher: { '@type': 'Organization', name: 'Polylocal', logo: { '@type': 'ImageObject', url: 'https://polylocal.eu/assets/logos/polylocal.png' } } }).replace(/</g, '\\u003c')}</script>` : ''}<article class="x-article x-guided"><header class="wrap"><p class="x-crumb"><a href="${to('/insight')}">${esc(U.back)}</a></p><h1>${esc(g.t)}</h1><p class="x-lead">${esc(g.d)}</p><p class="x-meta">${esc(U.updated)}, ${g.min} ${esc(U.minutes)}</p></header><img class="x-cover" src="${img(g.img)}" alt=""><div class="x-read"><div class="x-prose x-long">${g.html}</div><aside class="x-side"><div class="x-cta"><h2>${esc(g.act ? g.act[0] : A.t)}</h2><p>${esc(g.act ? g.act[1] : A.d)}</p><a class="b b-ink" href="${to('/contactus')}">${esc(U.cta)}</a></div><form class="x-sub" data-form="subscribe" novalidate><h2>${esc(F.title)}</h2><p>${esc(F.text)}</p><input type="email" name="email" placeholder="${esc(F.email)}" aria-label="${esc(F.email)}" autocomplete="email" maxlength="200" required><button class="b" type="submit">${esc(F.send)}</button><div class="trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><p class="pl-note" role="status"></p><p class="x-fine">${esc(F.note)}</p></form></aside></div></article>
<section class="x-sec x-tint"><div class="wrap"><div class="x-guides two">${[...LISTED, ...LISTED].map((g) => GUIDES.indexOf(g)).slice(LISTED.indexOf(GUIDES[i]) + 1).filter((k) => k !== i).slice(0, 2).map((k) => card(guides[k], k)).join('')}</div></div></section>${band}`);
  });

  // ---- case study: Mandarin Zest. Never call it Polylocal's own brand (Antoine, 27 Dec 2026)
  {
    const t = T.mz;
    add(MZ_PATH, t.seo, 'amsterdam', mzCase(lang, t, { crumb: `<p class="x-crumb"><a href="${to('/insight')}">${esc(U.back)}</a></p>`, band }));
  }
  return out;
}

export const notFound = (href) => `<section class="x-hero ink x-404"><div class="wrap">${['en', 'zh-TW', 'zh-CN'].map((l) => { const [a, b, c] = PAGES[l].nf; return `<div lang="${l}"><${l === 'en' ? 'h1' : 'h2'}>${esc(a)}</${l === 'en' ? 'h1' : 'h2'}><p>${esc(b)}</p><a class="b b-line" href="${href('/', l)}">${esc(c)}</a></div>`; }).join('')}</div></section>`;
