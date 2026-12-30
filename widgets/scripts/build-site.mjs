// Builds the static polylocal.eu website (served by Cloudflare) into ../../site.
//
// Every page is rendered from its widget in a headless browser, in English and
// in Traditional Chinese, and saved as plain HTML: the text is in the page, so
// search engines read it. Each page gets the site header, footer, page title,
// description and language links. Styles come from the widgets' own CSS,
// scoped to .pl-page. The map stays a live widget (js/polylocal-map.js).
// The contact and newsletter forms post to the Worker (worker/index.js).
//
// Run with: npm run site   (builds the widgets first)
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import postcss from 'postcss';
import prefixer from 'postcss-prefix-selector';
import { ARTICLES } from '../src/articles/index.js';
import BASE_CSS from '../src/shared/styles.js';
import { SITE, NAV, SEO, FORMS, PRIVACY } from '../src/site/config.js';
import CONTACT from '../src/contact/i18n.js';
import FOOTER from '../src/footer/i18n.js';
import { AGENCY } from '../src/site/agency-text.js';
import { agencyHome, agencyHeader, agencyFooter, newsPop } from '../src/site/agency-home.js';
import { ONLY_EN } from '../src/site/agency-guides.js';
import { agencyPages, notFound } from '../src/site/agency-pages.js';
import { OG } from '../src/site/og-cards.js';
import { LINKS, LINKS_CSS, linksBody } from '../src/site/links.js';

const ROOT = new URL('..', import.meta.url).pathname; // widgets/
const OUT = join(ROOT, '../site');
const PORT = 8766;
const LANGS = ['en', 'zh-TW'];
const HTML_LANG = { en: 'en', 'zh-TW': 'zh-TW', 'zh-CN': 'zh-CN' };
// Every page is in three languages, except the older articles.
const AGENCY_LANGS = ['en', 'zh-TW', 'zh-CN'];
const langsOf = (path) => (ONLY_EN.some((g) => path === `/insight/${g}`) ? ['en'] : Object.values(ARTICLES).some((a) => a.id !== 'mandarin-zest' && a.url === path) ? LANGS : AGENCY_LANGS);

// Older articles (still widgets): Formosa Network and Taiwan Expo stay online for search engines, but nothing links to them.
// The three event recaps were replaced by /events/<slug>; their old addresses redirect there (worker/index.js).
const PAGES = [
  ...Object.values(ARTICLES).filter((a) => !['redai', 'mandarin-zest', 'first-event', 'europe-market', 'founduz-networking'].includes(a.id)).map((a) => ({ path: a.url, widget: 'polylocal-article', attrs: `article="${a.id}"`, article: a })),
];

// Same as src/shared/lang.js (which needs a browser to load).
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const localHref = (path, lang) => (!path || /^(https?:|mailto:|tel:|#)/.test(path) ? path : lang.startsWith('zh') ? `/${lang.replace('-', '_')}${path === '/' ? '' : path}` : path);

// ---------- tiny static server for the widgets folder ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.css': 'text/css' };
const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  try {
    const body = await readFile(join(ROOT, p));
    res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((r) => server.listen(PORT, r));

// ---------- CSS: scope the widgets' shadow-DOM CSS to .pl-page ----------
function scope(css, prefix) {
  const out = postcss([prefixer({
    prefix,
    transform(_, selector) {
      const m = selector.match(/^:host\(([^)]*\)?)\)(.*)$/);
      if (m) {
        const [, inner, rest] = m;
        const lang = inner.match(/^\[data-lang="([^"]+)"\]$/);
        if (lang) return `html[lang^="${lang[1] === 'en' ? 'en' : 'zh'}"] ${prefix}${rest}`;
        return `${prefix}${inner}${rest}`;
      }
      if (selector.startsWith(':host')) return selector.replace(':host', prefix);
      if (selector === '.page' || /^\.page[ .:[]/.test(selector)) return selector.replace(/^\.page/, prefix);
      return `${prefix} ${selector}`;
    },
  })]).process(css, { from: undefined }).css;
  return out.replaceAll(`${prefix} .page`, prefix);
}

// Site chrome: header, own forms, prose pages, small resets.
const SITE_CSS = `
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:#F6F3EF;color:#1E2A30}
img{max-width:100%;height:auto}
.skip{position:absolute;left:-9999px;top:8px;z-index:100;background:#17222A;color:#fff;padding:10px 16px;font:700 14px/1 'Manrope',sans-serif}
.skip:focus{left:8px}
/* header */
.pl-head{overflow:visible;position:sticky;top:0;z-index:50;background:rgba(246,243,239,.94);backdrop-filter:saturate(1.4) blur(10px);-webkit-backdrop-filter:saturate(1.4) blur(10px);border-bottom:1px solid #E2DBD3}
.pl-head .wrap{display:flex;align-items:center;gap:28px;height:72px}
.pl-logo{display:flex;align-items:center;flex:0 0 auto}
.pl-logo img{height:34px;width:auto;display:block}
.pl-nav{display:flex;align-items:center;gap:26px;margin-left:auto}
.pl-head .pl-nav a{font-family:var(--display);font-weight:700;font-size:15px;color:var(--ink);text-decoration:none;white-space:nowrap;padding:6px 0;border-bottom:2px solid transparent}
.pl-nav a:hover,.pl-nav a[aria-current="page"]{border-bottom-color:var(--clay)}
.pl-tools{display:flex;align-items:center;gap:14px}
.pl-head .pl-lang{font-family:var(--display);font-weight:800;font-size:14px;color:var(--ink);text-decoration:none;border:1px solid var(--line);padding:7px 12px;border-radius:999px;white-space:nowrap}
.pl-lang:hover{border-color:var(--ink)}
.pl-head .pl-cta{font-family:var(--display);font-weight:800;font-size:14px;color:#fff;background:var(--ink);text-decoration:none;padding:11px 18px;white-space:nowrap}
.pl-head .pl-cta:hover{background:var(--clay-dk)}
.pl-menu{display:none;margin-left:auto}
.pl-menu summary{list-style:none;cursor:pointer;font-family:var(--display);font-weight:800;font-size:14px;color:var(--ink);border:1px solid var(--line);padding:8px 14px;border-radius:999px;display:flex;align-items:center;gap:8px}
.pl-menu summary::-webkit-details-marker{display:none}
.pl-menu .bars{width:16px;height:10px;border-top:2px solid currentColor;border-bottom:2px solid currentColor;position:relative}
.pl-menu .bars::after{content:"";position:absolute;left:0;right:0;top:2px;border-top:2px solid currentColor}
.pl-menu-panel{position:absolute;left:0;right:0;top:72px;background:var(--ivory);border-bottom:1px solid var(--line);padding:12px 24px 28px;display:flex;flex-direction:column;box-shadow:0 24px 40px rgba(23,34,42,.12)}
.pl-head .pl-menu-panel a{font-family:var(--display);font-weight:800;font-size:20px;color:var(--ink);text-decoration:none;padding:14px 0;border-bottom:1px solid var(--line-2)}
.pl-head .pl-menu-panel .pl-cta{margin-top:20px;text-align:center;border:0;font-size:16px;padding:16px}
html[lang^="zh"] .pl-nav a{font-size:15px;letter-spacing:.02em}
@media (max-width:1180px){ .pl-nav{gap:18px} .pl-nav a{font-size:14px} }
@media (max-width:1060px){ .pl-head .pl-nav,.pl-head .pl-tools .pl-cta{display:none} .pl-menu{display:block} .pl-tools{margin-left:0} }
@media (max-width:640px){ .pl-head .wrap{height:64px;gap:14px} .pl-logo img{height:28px} .pl-menu-panel{top:64px} }
/* own forms */
.pl-form{display:grid;grid-template-columns:1fr 1fr;gap:18px 20px;margin-top:8px}
.pl-form .f-full{grid-column:1/-1}
.pl-form label{display:flex;flex-direction:column;gap:7px;font-family:var(--display);font-weight:700;font-size:14px;color:var(--ink)}
.pl-form input,.pl-form textarea{font:16px/1.5 var(--sans);color:var(--text);background:var(--ivory);border:1px solid var(--line);border-radius:0;padding:13px 14px;width:100%;transition:border-color .2s,background .2s}
.pl-form textarea{min-height:150px;resize:vertical}
.pl-form input:focus,.pl-form textarea:focus{outline:none;border-color:var(--sky-dk);background:#fff}
.pl-form .req{color:var(--clay-dk)}
.pl-form .hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.pl-form .f-send{grid-column:1/-1;display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-top:6px}
.pl-btn{font-family:var(--display);font-weight:800;font-size:15px;color:#fff;background:var(--clay-dk);border:0;padding:15px 26px;cursor:pointer}
.pl-btn:hover{background:var(--ink)}
.pl-btn[disabled]{opacity:.6;cursor:wait}
.pl-note{font-size:15px;color:var(--muted)}
.pl-note.ok{color:#2F6B4F;font-weight:600}
.pl-note.err{color:#A23B32;font-weight:600}
.pl-news{display:flex;gap:0;margin-top:4px}
.pl-news input{flex:1 1 auto;min-width:0;font:16px/1.5 var(--sans);border:1px solid var(--line);border-right:0;background:#fff;padding:13px 14px;border-radius:0}
.pl-news input:focus{outline:none;border-color:var(--sky-dk)}
.pl-news button{font-family:var(--display);font-weight:800;font-size:15px;background:var(--ink);color:#fff;border:0;padding:0 22px;cursor:pointer}
.pl-news button:hover{background:var(--clay-dk)}
@media (max-width:640px){ .pl-form{grid-template-columns:1fr} }
/* simple text pages */
.pl-doc{max-width:760px;margin:0 auto;padding:88px 32px 112px}
.pl-doc h1{font-size:clamp(40px,5vw,64px);margin-top:16px;color:var(--ink)}
.pl-doc .upd{margin-top:16px;color:var(--muted);font-size:15px}
.pl-doc h2{font-size:24px;margin-top:44px;letter-spacing:-.01em}
.pl-doc p{margin-top:12px;font-size:17px;line-height:1.75;color:var(--text-2)}
.pl-404{padding:120px 0 140px}
.pl-404 h1{color:#fff;font-size:clamp(44px,6vw,84px);max-width:900px}
.pl-404 .lead{margin-top:24px;max-width:560px}
.pl-404 .btns{margin-top:36px}
`;

// ---------- small HTML helpers ----------
const href = (p, lang) => localHref(p, lang);
const file = (p, lang) => {
  const full = href(p, lang);
  if (full === '/') return 'index.html';
  if (/^\/zh_(TW|CN)$/.test(full)) return `${full.slice(1)}/index.html`;
  return `${full.slice(1)}.html`;
};
const titleOf = (a, lang) => a[lang].title.filter(Boolean).join(lang === 'zh-TW' ? '' : ' ');

// Agency pages host the Latin fonts themselves; only the Taiwan pages also load Noto Sans TC.
const AGENCY_FONTS = (lang) => `<link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin>${lang === 'zh-TW' ? '\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;800&display=swap">' : ''}`;

function head({ lang, path, title, description, css, image, agency }) {
  const url = (l) => SITE + href(path, l);
  const card = OG[path]; // main pages have their own preview picture, made by scripts/build-og.mjs
  const img = card ? `${SITE}/assets/og/${card.file}.${lang}.png` : image || `${SITE}/assets/og/home.${lang}.png`;
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url(lang)}">
${langsOf(path).map((l) => `<link rel="alternate" hreflang="${l}" href="${url(l)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${url('en')}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Polylocal">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url(lang)}">
<meta property="og:image" content="${esc(img)}">${img.includes('/assets/og/') ? `
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(card ? card[lang].join(' ') : 'Polylocal')}">` : ''}
<meta property="og:locale" content="${lang === 'en' ? 'en_GB' : lang.replace('-', '_')}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/assets/favicon.png">
${agency ? AGENCY_FONTS(lang) : `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Open+Sans:wght@400;500;600&family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@700&display=swap">`}
<link rel="stylesheet" href="/css/site.css">
${css && css !== 'agency' ? `<link rel="stylesheet" href="/css/${css}.css">` : ''}<link rel="stylesheet" href="/css/agency.css">`;
}

function header(lang, path) {
  const t = NAV[lang];
  const other = lang === 'en' ? 'zh-TW' : 'en';
  const current = (p) => (p === path ? ' aria-current="page"' : '');
  const links = t.links.map(([label, p]) => `<a href="${esc(href(p, lang))}"${current(p)}>${esc(label)}</a>`).join('');
  return `<a class="skip" href="#main">${lang === 'en' ? 'Skip to content' : '跳到主要內容'}</a>
<header class="pl-page pl-head">
  <div class="wrap">
    <a class="pl-logo" href="${href('/', lang)}" aria-label="${esc(t.home)}"><img src="/assets/logos/polylocal.png" alt="Polylocal" width="136" height="34"></a>
    <nav class="pl-nav" aria-label="${lang === 'en' ? 'Main' : '主選單'}">${links}</nav>
    <div class="pl-tools">
      <a class="pl-lang" href="${esc(href(path, other))}" hreflang="${other}" lang="${other}" title="${esc(t.other[1])}">${esc(t.other[0])}</a>
      <a class="pl-cta" href="${href('/contactus', lang)}">${esc(t.contact)}</a>
    </div>
    <details class="pl-menu">
      <summary><span class="bars" aria-hidden="true"></span>${esc(t.menu)}</summary>
      <div class="pl-menu-panel">${links}<a class="pl-cta" href="${href('/contactus', lang)}">${esc(t.contact)}</a></div>
    </details>
  </div>
</header>`;
}

function contactForm(lang) {
  const f = CONTACT[lang].form;
  const field = (name, key, { type = 'text', req = false, full = false, area = false, auto = '' } = {}) => {
    const [label, ph] = f.fields[key];
    const input = area
      ? `<textarea name="${name}" placeholder="${esc(ph)}"${req ? ' required' : ''}></textarea>`
      : `<input type="${type}" name="${name}" placeholder="${esc(ph)}"${auto ? ` autocomplete="${auto}"` : ''}${req ? ' required' : ''}>`;
    return `<label class="${full ? 'f-full' : ''}"><span>${esc(label)}${req ? ' <span class="req">*</span>' : ''}</span>${input}</label>`;
  };
  return `<form class="pl-form" data-form="contact" novalidate>
  ${field('name', 'contact_name', { req: true, auto: 'name' })}
  ${field('company', 'partner_name', { auto: 'organization' })}
  ${field('email', 'email_from', { type: 'email', req: true, auto: 'email' })}
  ${field('phone', 'phone', { type: 'tel', auto: 'tel' })}
  ${field('subject', 'name', { req: true, full: true })}
  ${field('message', 'description', { req: true, full: true, area: true })}
  <label class="hp" aria-hidden="true">Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
  <div class="f-send"><button class="pl-btn" type="submit">${esc(f.send)}</button><p class="pl-note" role="status"></p></div>
</form>`;
}

function newsletterForm(lang) {
  const n = FOOTER[lang].news;
  return `<form class="pl-news" data-form="subscribe" novalidate>
  <input type="email" name="email" placeholder="${esc(n.placeholder)}" aria-label="${esc(n.placeholder)}" autocomplete="email" required>
  <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px">
  <button type="submit">${esc(n.button)}</button>
</form>
<p class="pl-note" role="status"></p>`;
}

function doc({ lang, path, title, description, css, image, body, footerHtml, agency }) {
  return `<!doctype html>
<html lang="${HTML_LANG[lang]}">
<head>
${head({ lang, path, title, description, css, image, agency })}
</head>
<body>
${agencyHeader(lang, path, href, langsOf(path))}
<main id="main" class="pl-page${css ? ` pl-${css}` : ''}">
${body}
</main>
${footerHtml}
${['/contactus', '/contact', '/work-with-us', '/privacy-policy', '/404'].includes(path) ? '' : newsPop(lang)}
<script>window.PL_FORMS=${JSON.stringify(FORMS[lang])};</script>
<script src="/js/site.js" defer></script>
${agency ? '<script src="/js/agency.js" defer></script>' : ''}${body.includes('<polylocal-map') ? '<script src="/js/polylocal-map.js" defer></script>' : ''}
</body>
</html>
`;
}

// ---------- render widgets in a browser ----------
const { chromium } = await import('playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' });
await rm(join(ROOT, '.harness'), { recursive: true, force: true });
await mkdir(join(ROOT, '.harness'), { recursive: true });

async function render(widget, lang, attrs = '') {
  const name = `${widget}-${lang}-${Math.random().toString(36).slice(2, 8)}.html`;
  await writeFile(join(ROOT, '.harness', name), `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"></head><body><${widget} lang="${lang}" ${attrs}></${widget}><script src="../dist/${widget}.js"></script></body></html>`);
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`http://localhost:${PORT}/.harness/${name}`);
  await page.waitForTimeout(widget === 'polylocal-insights' ? 1500 : 600);
  const out = await page.evaluate((tag) => {
    const host = document.querySelector(tag);
    const css = host.shadowRoot.querySelector('style').textContent;
    const clone = host.shadowRoot.querySelector('.page').cloneNode(true);
    clone.querySelectorAll('*').forEach((el) => { if (el.tagName.includes('-')) el.innerHTML = ''; });
    // Former clients (Dec 2026) no longer appear on the new site. In the older articles only links to them
    // are left to remove. The widgets themselves keep everything until Odoo is switched off.
    [...clone.querySelectorAll('a')].filter((el) => /redai|acroparts|teema/i.test(el.outerHTML)).forEach((el) => el.remove());
    return { css, html: clone.innerHTML };
  }, widget);
  await page.close();
  out.html = out.html
    .replaceAll(`http://localhost:${PORT}/assets/`, '/assets/')
    .replace(/<slot name="form">[\s\S]*?<\/slot>/, contactForm(lang))
    .replace(/<slot name="newsletter">[\s\S]*?<\/slot>/, newsletterForm(lang))
    .trim();
  out.pageCss = out.css.startsWith(BASE_CSS) ? out.css.slice(BASE_CSS.length) : out.css;
  return out;
}

await rm(OUT, { recursive: true, force: true });
await mkdir(join(OUT, 'css'), { recursive: true });
await mkdir(join(OUT, 'js'), { recursive: true });

const cssDone = new Set();
const sitemap = [];
let count = 0;
for (const p of PAGES) {
  const css = p.widget.replace('polylocal-', '');
  for (const lang of LANGS) {
    const r = await render(p.widget, lang, p.attrs);
    if (!cssDone.has(css)) {
      await writeFile(join(OUT, 'css', `${css}.css`), `/* ${p.widget} | generated by scripts/build-site.mjs */\n${scope(r.pageCss, `.pl-${css}`)}`);
      cssDone.add(css);
    }
    let title; let description; let image;
    if (p.article) {
      const t = p.article[lang];
      title = `${titleOf(p.article, lang)} | Polylocal`;
      description = t.dek;
      const g = t.body.find((b) => b.type === 'gallery');
      if (g) image = `${SITE}/assets/photos/${g.photos[0]}`;
    } else {
      [title, description] = SEO[p.path][lang];
    }
    const out = join(OUT, file(p.path, lang));
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, doc({ lang, path: p.path, title, description, css, image, body: r.html, footerHtml: agencyFooter(lang, href) }));
    sitemap.push(p.path);
    count += 1;
  }
}

// Homepage (agency version, three languages).
const read = (f) => readFile(join(ROOT, f), 'utf8');
await writeFile(join(OUT, 'css', 'agency.css'), `/* generated by scripts/build-site.mjs from src/site/agency*.css */\n${await read('src/site/agency-chrome.css')}\n${scope(await read('src/site/agency.css'), '.pl-agency')}\n${scope(await read('src/site/agency-pages.css'), '.pl-agency')}`);
// Client portal (login, real data through worker/portal.js) and the public demo with sample data: plain files.
for (const [from, to] of [['portal.html', 'portal.html'], ['portal.css', 'css/portal.css'], ['portal.js', 'js/portal.js'], ['demo.html', 'portal-demo.html'], ['demo.js', 'js/portal-demo.js'], ['demo-data.js', 'js/portal-demo-data.js']]) await cp(join(ROOT, 'src/portal', from), join(OUT, to));
{ // the leads page and the client workspace are files of their own, put into portal.js
  const js = await read('src/portal/portal.js'), at = js.match(/^ {2}\/\/ @leads.*$/m); if (!at) throw new Error('portal.js has no place for leads.js');
  await writeFile(join(OUT, 'js/portal.js'), js.slice(0, at.index) + (await Promise.all(['leads', 'projects', 'maps', 'reports', 'client'].map((n) => read(`src/portal/${n}.js`)))).join('') + js.slice(at.index + at[0].length));
}
await writeFile(join(OUT, 'js', 'agency.js'), `${await read('src/site/agency-client.js')}\n${await read('src/site/agency-dots.js')}\n${await read('src/site/agency-figures-client.js')}\n${await read('src/site/agency-case-client.js')}\n${await read('src/site/agency-trail.js')}`);
await mkdir(join(OUT, 'fonts'), { recursive: true });
for (const f of ['manrope', 'open-sans']) for (const sub of ['latin', 'latin-ext']) {
  await cp(join(ROOT, `node_modules/@fontsource-variable/${f}/files/${f}-${sub}-wght-normal.woff2`), join(OUT, `fonts/${f}-${sub}.woff2`));
}
for (const lang of AGENCY_LANGS) {
  const [title, description] = AGENCY[lang].seo;
  const out = join(OUT, file('/', lang));
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, doc({ lang, path: '/', title, description, css: 'agency', image: `${SITE}/assets/photos/brussels-grand-place.jpg`, body: agencyHome(lang, href), footerHtml: agencyFooter(lang, href), agency: true }));
  sitemap.push('/');
  count += 1;
  for (const p of agencyPages(lang, href)) {
    const f = join(OUT, file(p.path, lang));
    await mkdir(dirname(f), { recursive: true });
    if (p.path === '/events/_page') { // frame for worker/eventpage.js, not a page of its own
      await writeFile(f, doc({ lang, path: '/events/__SLUG__', title: p.title, description: p.description, css: 'agency', image: `${SITE}__IMG__`, body: p.body, footerHtml: agencyFooter(lang, href), agency: true })); continue;
    }
    await writeFile(f, doc({ lang, path: p.path, title: p.title, description: p.description, css: 'agency', image: `${SITE}/assets/agency/${p.image}.jpg`, body: p.body, footerHtml: agencyFooter(lang, href), agency: true }));
    sitemap.push(p.path);
    count += 1;
  }
}

// The page for the link in the bio: /links. Not in the sitemap and not for search engines, it only leads to other pages.
await writeFile(join(OUT, 'css', 'links.css'), LINKS_CSS);
for (const lang of AGENCY_LANGS) {
  const [title, description] = LINKS[lang].seo;
  await writeFile(join(OUT, file('/links', lang)), `<!doctype html>
<html lang="${HTML_LANG[lang]}">
<head>
${head({ lang, path: '/links', title, description, agency: true }).replace(/<link rel="stylesheet" href="\/css\/[^>]*>\n?/g, '')}
<meta name="robots" content="noindex, follow">
<style>@font-face{font-family:Manrope;src:url(/fonts/manrope-latin.woff2) format("woff2");font-weight:200 800;font-display:swap}@font-face{font-family:"Open Sans";src:url(/fonts/open-sans-latin.woff2) format("woff2");font-weight:300 800;font-display:swap}</style>
<link rel="stylesheet" href="/css/links.css">
</head>
<body class="lkb">
${linksBody(lang, href)}
<script>window.PL_FORMS=${JSON.stringify(FORMS[lang])};</script>
<script src="/js/site.js" defer></script>
</body>
</html>
`);
  count += 1;
}

// Privacy policy and 404.
for (const lang of AGENCY_LANGS) {
  const t = PRIVACY[lang];
  const [title, description] = SEO['/privacy-policy'][lang];
  const body = `<article class="pl-doc"><p class="eyebrow">Polylocal</p><h1>${esc(t.title)}</h1><p class="upd">${esc(t.updated)}</p>${t.sections.map(([h, x]) => `<h2>${esc(h)}</h2><p>${esc(x)}</p>`).join('')}</article>`;
  await mkdir(join(OUT, 'zh_TW'), { recursive: true });
  await writeFile(join(OUT, file('/privacy-policy', lang)), doc({ lang, path: '/privacy-policy', title, description, css: 'agency', body, footerHtml: agencyFooter(lang, href), agency: true }));
  count += 1;
}
{
  const body = notFound(href);
  const html = doc({ lang: 'en', path: '/404', title: 'Page not found | Polylocal', description: 'This page has moved.', css: 'agency', body, footerHtml: agencyFooter('en', href), agency: true })
    .replace(/<link rel="(canonical|alternate)"[^>]*>\n/g, '').replace('<head>', '<head>\n<meta name="robots" content="noindex">');
  await writeFile(join(OUT, '404.html'), html);
}

// Shared CSS: brand base (scoped), footer, site chrome.
await writeFile(join(OUT, 'css', 'site.css'), `/*! Polylocal site styles | generated by scripts/build-site.mjs */\n${scope(BASE_CSS, '.pl-page')}\n${SITE_CSS}`);
// The CSS custom properties live on .pl-page; the header and forms use them too.

// Scripts and files.
await writeFile(join(OUT, 'js', 'site.js'), await readFile(join(ROOT, 'src/site/site-client.js'), 'utf8'));
await cp(join(ROOT, 'dist/polylocal-map.js'), join(OUT, 'js/polylocal-map.js'));
await cp(join(ROOT, 'assets'), join(OUT, 'assets'), { recursive: true });
await cp(join(ROOT, 'assets/favicon.png'), join(OUT, 'assets/favicon.png')).catch(() => {});

// Sitemap (used once the site runs on polylocal.eu).
const urls = [...new Set(['/', ...sitemap, '/privacy-policy'])].flatMap((p) => langsOf(p).map((l) => `${SITE}${href(p, l)}`));
await writeFile(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);

await browser.close();
server.close();
await rm(join(ROOT, '.harness'), { recursive: true, force: true });
console.log(`Built ${count} pages into site/`);
