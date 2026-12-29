// Homepage of the marketing-agency version of the site: plain HTML for the static build.
// Text: agency-text.js. Styles: agency.css. Behaviour of the service squares: agency-client.js.
import { mzShow } from './agency-case.js';
import { auditForm } from './agency-audit.js';
import { homeDash } from './agency-new.js';
import { AGENCY } from './agency-text.js';
import MAP from './dot-map.js';
import { serviceArt } from './agency-art.js';
import { PAGES, SLUGS } from './agency-pages-text.js';

// Photos used on the homepage. Swap them here.
// Service names inside a sentence: "More about email marketing", but LinkedIn and SEO keep their capitals.
export const lower = (n) => (/^(LinkedIn|SEO)/.test(n) ? n : n[0].toLowerCase() + n.slice(1));

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const logo = (file, alt, h) => `<img src="/assets/logos/${file}" alt="${esc(alt)}" style="height:${h}px" loading="lazy">`;

export function mapSvg(H) {
  // Map: Taipei to Brussels, over Europe and Greater China in colour, plus Singapore.
  const [tx, ty] = MAP.cities.taipei; const [bx, by] = MAP.cities.brussels;
  const [sx, sy] = MAP.cities.singapore;
  const route = `M${tx} ${ty}Q${((tx + bx) / 2).toFixed(0)} ${((ty + by) / 2 - Math.hypot(tx - bx, ty - by) * 0.3).toFixed(0)} ${bx} ${by}`;
  const pin = (x, y, dx, dy, name, cls) => `<g class="pin ${cls}"><circle cx="${x}" cy="${y}" r="9"/><text x="${x + dx}" y="${y + dy}"${dx ? '' : ' text-anchor="middle"'}>${esc(name)}</text></g>`;
  return `<svg class="map" viewBox="0 0 ${MAP.width} ${MAP.height}" role="img" aria-label="${esc(H.map)}">
    <defs><radialGradient id="fade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(700 300) scale(640 400)"><stop offset=".35" stop-color="#465D68"/><stop offset="1" stop-color="#465D68" stop-opacity="0"/></radialGradient></defs>
    <path class="dots" stroke="url(#fade)" d="${MAP.dots.land}"/><path class="dots eu" d="${MAP.dots.europe}"/><path class="dots asia" d="${MAP.dots.asia}"/>
    <g class="sg"><circle cx="${sx}" cy="${sy}" r="6"/><text x="${sx + 14}" y="${sy + 6}">${esc(H.cities.singapore)}</text></g>
    <path class="route-base" d="${route}"/><path class="route" d="${route}"/>
    ${pin(bx, by, 0, 50, H.cities.brussels, 'below')}${pin(tx, ty, 20, 8, H.cities.taipei, 'beside')}
  </svg>`;
}

// The same land without cities, for the About page. The path between the two sides is drawn on the canvas (agency-dots.js).
export const flowMap = () => `<div class="x-world" aria-hidden="true"><svg viewBox="0 0 ${MAP.width} ${MAP.height}">
    <defs><radialGradient id="fade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(700 300) scale(640 400)"><stop offset=".35" stop-color="#465D68"/><stop offset="1" stop-color="#465D68" stop-opacity="0"/></radialGradient></defs>
    <path class="dots" stroke="url(#fade)" d="${MAP.dots.land}"/><path class="dots eu" d="${MAP.dots.europe}"/><path class="dots asia" d="${MAP.dots.asia}"/><circle class="x-sgp" cx="${MAP.cities.singapore[0]}" cy="${MAP.cities.singapore[1]}" r="5"/>
  </svg><canvas data-flow width="1800" height="${MAP.height * 1.5}"></canvas></div>`;

export function agencyHome(lang, href) {
  const t = AGENCY[lang];
  const H = t.hero;
  const U = PAGES[lang].ui;
  const map = mapSvg(H);

  const hero = `<section class="hero"><div class="wrap">
  <div class="hero-copy"><h1>${esc(H.title)}</h1><p class="hero-lead">${esc(H.lead)}</p>
    <div class="actions"><a class="b b-main" href="#audit">${esc(H.primary)}</a><a class="b b-line" href="#services">${esc(H.secondary)}</a></div></div>
  ${map}
</div></section>`;

  const S = t.services;
  const art = serviceArt(esc(S.you));
  const services = `<section class="services" id="services"><div class="wrap">
  <h2>${esc(S.title)}</h2>
  <div class="s-line">${S.items.map(([name], i) => `<h3><button type="button" class="s-tile c${i + 1}" id="s-tile-${i + 1}" aria-expanded="true" aria-controls="s-panel-${i + 1}"><span class="art">${art[i]}</span><span class="s-name">${esc(name)}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12"/><path class="v" d="M8 2v12"/></svg></span></button></h3>`).join('')}</div>
  <div class="s-panels">${S.items.map(([, text, gets, note], i) => `<div class="s-panel c${i + 1}" id="s-panel-${i + 1}" role="region" aria-labelledby="s-tile-${i + 1}"><div class="s-in"><div class="s-pad"><div><p class="s-text">${esc(text)}</p>${note ? `<p class="s-note">${esc(note)}</p>` : ''}<a class="s-more" href="${href(`/services/${SLUGS[i]}`, lang)}">${esc(U.more.replace('{x}', /^[A-Z]/.test(S.items[i][0]) && lang !== 'en' ? ` ${S.items[i][0]}` : lower(S.items[i][0])))}</a></div><ul aria-label="${esc(S.gets)}">${gets.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></div></div></div>`).join('')}</div>
</div></section>`;

  const P = t.plan;
  const plan = `<section class="plan" id="plan"><div class="wrap">
  <h2>${esc(P.title)}</h2>
  <ol class="m3">${P.months.map(([m, h, xs]) => `<li><p class="m3-when">${esc(m)}</p><h3>${esc(h)}</h3><ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></li>`).join('')}</ol>
  <p class="m3-note">${esc(P.note)}</p>
</div></section>`;

  const R = t.results;
  const results = `<section class="results" id="results"><div class="wrap r-grid">
  ${mzShow(lang, true)}
  <div class="r-copy"><h2>${esc(R.title)}</h2>${R.body.map((p) => `<p>${esc(p)}</p>`).join('')}<a class="more" href="${esc(R.link[1].startsWith('/zh_') ? R.link[1] : href(R.link[1], lang))}">${esc(R.link[0])}</a></div>
</div></section>`;

  const logo = (f, name, h) => `<img src="/assets/logos/${f}" alt="${esc(name)}" style="height:${h}px" loading="lazy">`;
  const press = `<section class="press"><div class="wrap"><p>${esc(t.press)}</p><div class="lg">${logo('the-diplomat.png', 'The Diplomat', 21)}${logo('meet-startups.png', 'Meet Startups 創業小聚', 40)}</div></div></section>`;

  const A = t.audit;
  const audit = `<section class="audit" id="audit"><div class="wrap a-grid">
  <div><h2>${esc(A.title)}</h2><p>${esc(A.body)}</p><ul>${A.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
  ${auditForm(lang, href('/privacy-policy', lang))}
</div></section>`;

  return `${hero}${services}${plan}${results}${homeDash(lang, href)}${press}${audit}`;
}

const LANG_LINKS = [['en', 'EN', 'English'], ['zh-TW', '繁', '繁體中文'], ['zh-CN', '简', '简体中文']];

const PORTAL_LANG = { en: 'en', 'zh-TW': 'tw', 'zh-CN': 'cn' };
export function agencyHeader(lang, path, href, langsHere = ['en', 'zh-TW', 'zh-CN']) {
  const n = AGENCY[lang].nav; const P = PAGES[lang];
  const on = (p) => (path === p || path.startsWith(`${p}/`) ? ' aria-current="page"' : '');
  const plain = ([l, p]) => `<a href="${href(p, lang)}"${on(p)}>${esc(l)}</a>`;
  const subs = `<a href="${href('/services', lang)}"${path === '/services' ? ' aria-current="page"' : ''}>${esc(P.ui.all)}</a>${AGENCY[lang].services.items.map(([name], i) => `<a href="${href(`/services/${SLUGS[i]}`, lang)}"${path === `/services/${SLUGS[i]}` ? ' aria-current="page"' : ''}>${esc(name)}</a>`).join('')}`;
  // Services opens a list; on small screens the list is part of the menu.
  const links = P.nav.map((x) => (x[1] === '/services' ? `<details class="ag-sub" data-drop><summary${path.startsWith('/services') ? ' class="on"' : ''}>${esc(x[0])}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg></summary><div>${subs}</div></details>` : plain(x))).join('');
  const here = LANG_LINKS.find(([l]) => l === lang);
  const langs = LANG_LINKS.filter(([l]) => langsHere.includes(l)).map(([l, , full]) => `<a href="${href(path, l)}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${full}</a>`).join('');
  const cta = `<a class="pl-cta" href="${href('/contactus', lang)}">${esc(n.cta)}</a>`;
  return `<a class="skip" href="#main">${esc(n.skip)}</a>
<header class="pl-page pl-head ag-head"><div class="wrap">
  <a class="pl-logo" href="${href('/', lang)}" aria-label="${esc(n.home)}"><img src="/assets/logos/polylocal.png" alt="Polylocal" width="136" height="34"></a>
  <nav class="pl-nav" aria-label="${esc(n.label)}">${links}</nav>
  <div class="pl-tools"><details class="ag-langs" data-drop><summary aria-label="${esc(n.langs)}: ${here[2]}"><span class="full">${here[2]}</span><span class="short">${here[1]}</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg></summary><div>${langs}</div></details><a class="ag-login" href="/portal#${PORTAL_LANG[lang]}">${esc(P.login)}</a>${cta}</div>
  <details class="pl-menu"><summary><span class="bars" aria-hidden="true"></span>${esc(n.menu)}</summary><div class="pl-menu-panel">${links}<a href="/portal#${PORTAL_LANG[lang]}">${esc(P.login)}</a>${cta}</div></details>
</div></header>`;
}

// Social links as icons. Instagram is in Traditional Chinese, so only that version of the site links to it.
const social = (lang) => [
  ['LinkedIn', 'https://www.linkedin.com/company/polylocal', '<path fill="currentColor" fill-rule="evenodd" d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm1.3 7.6v9h3v-9zM6.8 5.1a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5zM10.200 9.600v9h3v-4.700c0-1.300.6-2 1.700-2s1.600.8 1.600 2.100v4.600h3v-5.200c0-2.600-1.400-4-3.400-4-1.400 0-2.400.6-3 1.500V9.600z"/>'],
  ...(lang === 'zh-TW' ? [['Instagram', 'https://www.instagram.com/polylocal.tw/', '<g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.200"/></g><circle cx="17.200" cy="6.800" r="1.300" fill="currentColor"/>']] : []),
].map(([n, u, i]) => `<a href="${u}" rel="noopener" aria-label="${n}" title="${n}"><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg></a>`).join('');

// The newsletter window that opens after 30 seconds on the site (site-client.js). Same form, note and lists as the footer.
export function newsPop(lang) {
  const n = AGENCY[lang].footer.news; const [h, p, no, shut] = n.pop;
  return `<dialog class="x-pop${lang === 'en' ? '' : ' zh'}" id="news-pop" aria-labelledby="news-pop-t"><div class="map"><img src="/assets/agency/europe-dots.svg" alt="" loading="lazy"></div><button class="x" type="button" data-shut aria-label="${esc(shut)}">×</button><div class="in"><h2 id="news-pop-t" tabindex="-1" autofocus>${esc(h)}</h2><p>${esc(p)}</p>
  <form data-form="subscribe" novalidate><input type="email" name="email" placeholder="${esc(n.email)}" aria-label="${esc(n.email)}" autocomplete="email" maxlength="200" required><div class="trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><button class="go" type="submit">${esc(n.send)}</button><p class="pl-note" role="status"></p><p class="fine">${esc(n.note)}</p></form><button class="no" type="button" data-shut data-done="${esc(shut)}">${esc(no)}</button></div></dialog>`;
}

export function agencyFooter(lang, href) {
  const t = AGENCY[lang].footer; const P = PAGES[lang]; const S = AGENCY[lang].services.items;
  const a = (p, l) => `<li><a href="${href(p, lang)}">${esc(l)}</a></li>`;
  return `<footer class="ag-foot"><div class="ag-foot-in">
  <div class="ag-foot-a"><img src="/assets/logos/polylocal.png" alt="Polylocal" width="136" height="34"><p>${esc(t.line)}</p><p><a href="mailto:contact@polylocal.eu">contact@polylocal.eu</a></p><p class="ag-social">${social(lang)}</p></div>
  <nav aria-label="${esc(P.nav[1][0])}"><ul>${S.map(([n], i) => a(`/services/${SLUGS[i]}`, n)).join('')}</ul></nav>
  <nav aria-label="Polylocal"><ul>${P.nav.map(([l, p]) => a(p, l)).join('')}${a('/contactus', AGENCY[lang].nav.cta)}<li><a href="/portal#${PORTAL_LANG[lang]}">${esc(P.login)}</a></li></ul></nav>
  <form class="ag-news" id="news" data-form="subscribe" novalidate><h2>${esc(t.news.title)}</h2><p>${esc(t.news.text)}</p>
    <div class="ag-news-row"><input type="email" name="email" placeholder="${esc(t.news.email)}" aria-label="${esc(t.news.email)}" autocomplete="email" maxlength="200" required><button type="submit">${esc(t.news.send)}</button></div>
    <div class="trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><p class="pl-note" role="status"></p><p class="ag-news-fine">${esc(t.news.note)}</p></form>
  <p class="legal">© 2026 Polylocal OÜ, Tallinn, Estonia <a href="${href('/privacy-policy', lang)}">${esc(t.privacy)}</a></p>
</div></footer>`;
}
