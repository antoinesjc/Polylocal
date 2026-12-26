// Homepage of the marketing-agency version of the site: plain HTML for the static build.
// Text: agency-text.js. Styles: agency.css. Behaviour (market switcher): agency-client.js.
import { AGENCY, EXAMPLES, MARKETS, PRODUCTS } from './agency-text.js';
import MAP from './dot-map.js';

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
  const first = MARKETS[0];
  const ex = EXAMPLES[first];
  const pick = (name, label, keys, text) => `<div class="pick" role="group" aria-label="${esc(label)}"><span class="pick-label">${esc(label)}</span><span class="opts">${keys.map((k, i) => `<button type="button" data-${name}="${k}" aria-pressed="${i === 0}">${esc(text[k])}</button>`).join('')}</span></div>`;
  const title = esc(H.title).replace('{lang}', `<span data-out="lang">${esc(H.langs[first])}</span>`);

  // Map: every Asian city is linked to every market; the chosen market's lines light up.
  const C = MAP.cities;
  const ORIGINS = ['taipei', 'shanghai', 'shenzhen'];
  const arc = (a, b, lift) => {
    const [x1, y1] = C[a]; const [x2, y2] = C[b];
    return `M${x1} ${y1}Q${((x1 + x2) / 2).toFixed(0)} ${((y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) * lift).toFixed(0)} ${x2} ${y2}`;
  };
  const pin = (k, cls, dx, dy, anchor) => `<g class="pin ${cls}"${MARKETS.includes(k) ? ` data-for="${k}"` : ''}><circle cx="${C[k][0]}" cy="${C[k][1]}" r="7"/><text x="${C[k][0] + dx}" y="${C[k][1] + dy}" text-anchor="${anchor}">${esc(H.cities[k])}</text></g>`;
  const on = (k) => (k === first ? ' on' : '');
  const map = `<svg class="map" viewBox="0 0 ${MAP.width} ${MAP.height}" role="img" aria-label="${esc(H.map)}">
    <path class="dots" d="${MAP.dots.land}"/><path class="dots eu" d="${MAP.dots.europe}"/>
    ${MARKETS.map((k) => `<path class="dots eu country${on(k)}" data-for="${k}" d="${MAP.dots[k]}"/>`).join('')}
    ${MARKETS.map((k) => `<g class="arcs${on(k)}" data-for="${k}">${ORIGINS.map((o, i) => `<path d="${arc(o, k, [0.3, 0.22, 0.15][i])}"/>`).join('')}</g>`).join('')}
    ${MARKETS.map((k) => pin(k, `market${on(k)}`, 0, -18, 'middle')).join('')}
    ${pin('taipei', 'origin', 16, 6, 'start')}${pin('shanghai', 'origin minor', 16, 2, 'start')}${pin('shenzhen', 'origin minor', -8, 28, 'middle')}
  </svg>`;

  const hero = `<section class="hero"><div class="wrap">
  <div class="hero-top"><h1>${title}</h1>
    <div class="hero-copy"><p class="hero-lead">${esc(H.lead)}</p>
      <div class="actions"><a class="b b-main" href="#audit">${esc(H.primary)}</a><a class="b b-line" href="#services">${esc(H.secondary)}</a></div></div></div>
  ${map}
  <div class="demo">
    <div class="picks">${pick('market', H.buyer, MARKETS, H.markets)}${pick('product', H.sell, PRODUCTS, H.products)}</div>
    <dl class="found" aria-live="polite">
      <div class="f-search"><dt>${esc(H.types)}</dt><dd><span class="field"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg><span class="q" data-out="query" lang="${first}">${esc(ex.tools[0])}</span></span><span class="gloss" data-out="gloss">${esc(H.gloss.tools)}</span></dd></div>
      <div><dt>${esc(H.meets)}</dt><dd><b data-out="job" lang="${first}">${esc(ex.job)}</b><span class="gloss">${esc(H.job)}</span></dd></div>
      <div><dt>${esc(H.ad)}</dt><dd><b data-out="ad" lang="${first}">${esc(ex.tools[1])}</b><span class="gloss" data-out="adGloss">${esc(H.adGloss.tools)}</span></dd></div>
    </dl>
  </div>
</div></section>`;

  const S = t.services;
  const services = `<section class="services" id="services"><div class="wrap">
  <h2>${esc(S.title)}</h2>
  <div class="s-list">${S.items.map(([name, text, gets, note]) => `<article class="s-row"><h3>${esc(name)}</h3><div class="s-text"><p>${esc(text)}</p>${note ? `<p class="s-note">${esc(note)}</p>` : ''}</div><ul aria-label="${esc(S.gets)}">${gets.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></article>`).join('')}</div>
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

  const data = { first, H: { langs: H.langs, gloss: H.gloss, adGloss: H.adGloss }, E: EXAMPLES };
  return `${hero}${services}${plan}${results}${team}${audit}
<script type="application/json" id="ag-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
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
