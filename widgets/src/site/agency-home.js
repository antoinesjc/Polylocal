// Homepage of the marketing-agency version of the site: plain HTML for the static build.
// Text: agency-text.js. Styles: agency.css. Behaviour of the service squares: agency-client.js.
import { AGENCY } from './agency-text.js';
import MAP from './dot-map.js';
import { serviceArt } from './agency-art.js';

// Photos used on the homepage. Swap them here.
const PHOTOS = {
  results: '/assets/photos/europe-globe.jpg',
  asia: '/assets/photos/taipei-101-street.jpg',
  europe: '/assets/photos/brussels-grand-place.jpg',
};

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const logo = (file, alt, h) => `<img src="/assets/logos/${file}" alt="${esc(alt)}" style="height:${h}px" loading="lazy">`;

export function agencyHome(lang, href) {
  const t = AGENCY[lang];
  const H = t.hero;
  // Map: Taipei to Brussels, over Europe and Greater China in colour, plus Singapore.
  const [tx, ty] = MAP.cities.taipei; const [bx, by] = MAP.cities.brussels;
  const [sx, sy] = MAP.cities.singapore;
  const route = `M${tx} ${ty}Q${((tx + bx) / 2).toFixed(0)} ${((ty + by) / 2 - Math.hypot(tx - bx, ty - by) * 0.3).toFixed(0)} ${bx} ${by}`;
  const pin = (x, y, dx, dy, name, cls) => `<g class="pin ${cls}"><circle cx="${x}" cy="${y}" r="9"/><text x="${x + dx}" y="${y + dy}"${dx ? '' : ' text-anchor="middle"'}>${esc(name)}</text></g>`;
  const map = `<svg class="map" viewBox="0 0 ${MAP.width} ${MAP.height}" role="img" aria-label="${esc(H.map)}">
    <defs><radialGradient id="fade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(700 300) scale(640 400)"><stop offset=".35" stop-color="#465D68"/><stop offset="1" stop-color="#465D68" stop-opacity="0"/></radialGradient></defs>
    <path class="dots" stroke="url(#fade)" d="${MAP.dots.land}"/><path class="dots eu" d="${MAP.dots.europe}"/><path class="dots asia" d="${MAP.dots.asia}"/>
    <g class="sg"><circle cx="${sx}" cy="${sy}" r="6"/><text x="${sx + 14}" y="${sy + 6}">${esc(H.cities.singapore)}</text></g>
    <path class="route-base" d="${route}"/><path class="route" d="${route}"/>
    ${pin(bx, by, 0, 38, H.cities.brussels, 'below')}${pin(tx, ty, 20, 8, H.cities.taipei, 'beside')}
  </svg>`;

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
  <div class="s-panels">${S.items.map(([, text, gets, note], i) => `<div class="s-panel c${i + 1}" id="s-panel-${i + 1}" role="region" aria-labelledby="s-tile-${i + 1}"><div class="s-in"><div class="s-pad"><div><p class="s-text">${esc(text)}</p>${note ? `<p class="s-note">${esc(note)}</p>` : ''}</div><ul aria-label="${esc(S.gets)}">${gets.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></div></div></div>`).join('')}</div>
</div></section>`;

  const P = t.plan;
  const plan = `<section class="plan" id="plan"><div class="wrap">
  <div class="plan-head"><h2>${esc(P.title)}</h2><p>${esc(P.body)}</p></div>
  <div class="chart">
    <div class="months" aria-hidden="true"><span></span>${P.months.map((m) => `<span>${esc(m)}</span>`).join('')}</div>
    ${P.rows.map(([name, segs]) => `<div class="p-row"><h3>${esc(name)}</h3><ol>${segs.map(([a, b, text, run]) => `<li class="${run ? 'run' : 'prep'}" style="grid-column:${a}/${b + 1}"><span class="wk">${esc(P.week.replace('{a}', a).replace('{b}', b))}</span>${esc(text)}</li>`).join('')}</ol></div>`).join('')}
  </div>
  <div class="plan-foot"><span class="key"><i class="prep"></i>${esc(P.prep)}</span><span class="key"><i class="run"></i>${esc(P.run)}</span><p>${esc(P.note)}</p></div>
</div></section>`;

  const R = t.results;
  const results = `<section class="results" id="results"><div class="wrap r-grid">
  <figure><img src="${PHOTOS.results}" alt="${esc(R.alt)}" loading="lazy"></figure>
  <div class="r-copy"><h2>${esc(R.title)}</h2>${R.body.map((p) => `<p>${esc(p)}</p>`).join('')}<a class="more" href="${esc(R.link[1].startsWith('/zh_') ? R.link[1] : href(R.link[1], lang))}">${esc(R.link[0])}</a><p class="own">${esc(R.own)}</p></div>
</div></section>`;

  const T = t.team;
  const photos = [PHOTOS.asia, PHOTOS.europe];
  const team = `<section class="team" id="team"><div class="wrap">
  <div class="team-head"><h2>${esc(T.title)}</h2><p>${esc(T.body)}</p></div>
  <ul class="cities">${T.cities.map(([c, x], i) => `<li><img src="${photos[i]}" alt="" loading="lazy"><h3>${esc(c)}</h3><p>${esc(x)}</p></li>`).join('')}</ul>
  <div class="logos-row"><div><p>${esc(T.clients)}</p><div class="lg">${logo('redai.png', 'Redai', 26)}${logo('acroparts.png', 'Acroparts Technology', 34)}${logo('teema.png', 'TEEMA', 30)}</div></div>
  <div><p>${esc(T.press)}</p><div class="lg">${logo('the-diplomat.png', 'The Diplomat', 21)}${logo('meet-startups.png', 'Meet Startups 創業小聚', 40)}</div></div></div>
</div></section>`;

  const A = t.audit; const f = A.f;
  const audit = `<section class="audit" id="audit"><div class="wrap a-grid">
  <div><h2>${esc(A.title)}</h2><p>${esc(A.body)}</p><ul>${A.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
  <form class="a-form" data-form="contact" novalidate>
    <input type="hidden" name="subject" value="${esc(f.subject)}">
    <label>${esc(f.name)}<input name="name" autocomplete="name" required></label>
    <label>${esc(f.company)}<input name="company" autocomplete="organization"></label>
    <label class="full">${esc(f.email)}<input type="email" name="email" autocomplete="email" required></label>
    <label class="full">${esc(f.message)}<textarea name="message" rows="4" minlength="5" required></textarea></label>
    <div class="trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>
    <div class="full send"><button class="b b-main" type="submit">${esc(f.send)}</button><p class="pl-note" role="status"></p></div>
    <p class="full fine">${esc(A.privacy)}</p>
  </form>
</div></section>`;

  return `${hero}${services}${plan}${results}${team}${audit}`;
}

const LANG_LINKS = [['en', 'EN', 'English'], ['zh-TW', '繁', '繁體中文'], ['zh-CN', '简', '简体中文']];

export function agencyHeader(lang, path, href) {
  const n = AGENCY[lang].nav;
  const at = (a) => (path === '/' ? a : `${href('/', lang)}${a}`);
  const links = n.links.map(([l, a]) => `<a href="${at(a)}">${esc(l)}</a>`).join('');
  const langs = LANG_LINKS.map(([l, s, full]) => `<a href="${href(path, l)}" hreflang="${l}" lang="${l}" title="${full}"${l === lang ? ' aria-current="true"' : ''}>${s}</a>`).join('');
  return `<a class="skip" href="#main">${esc(n.skip)}</a>
<header class="pl-page pl-head ag-head"><div class="wrap">
  <a class="pl-logo" href="${href('/', lang)}" aria-label="${esc(n.home)}"><img src="/assets/logos/polylocal.png" alt="Polylocal" width="136" height="34"></a>
  <nav class="pl-nav" aria-label="${esc(n.label)}">${links}</nav>
  <div class="pl-tools"><div class="ag-langs" role="group" aria-label="${esc(n.langs)}">${langs}</div><a class="pl-cta" href="${at('#audit')}">${esc(n.cta)}</a></div>
  <details class="pl-menu"><summary><span class="bars" aria-hidden="true"></span>${esc(n.menu)}</summary><div class="pl-menu-panel">${links}<a class="pl-cta" href="${at('#audit')}">${esc(n.cta)}</a></div></details>
</div></header>`;
}

export function agencyFooter(lang, href) {
  const t = AGENCY[lang].footer;
  return `<footer class="ag-foot"><div class="ag-foot-in">
  <img src="/assets/logos/polylocal.png" alt="Polylocal" width="136" height="34"><p>${esc(t.line)}</p>
  <nav><a href="mailto:contact@polylocal.eu">contact@polylocal.eu</a><a href="https://www.linkedin.com/company/polylocal" rel="noopener">LinkedIn</a><a href="${href('/privacy-policy', lang)}">${esc(t.privacy)}</a></nav>
  <p class="legal">© 2026 Polylocal OÜ</p>
</div></footer>`;
}
