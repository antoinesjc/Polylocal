// Builds "static" versions of the page widgets for pasting straight into Odoo:
// - dist/polylocal-site.css : one shared stylesheet, scoped to .pl-page, loaded once
//   in Odoo (Website > Settings > Custom Code, head).
// - static/<page>.html      : the page's HTML (English), to paste into the Odoo page.
//   The text is real HTML in the page, so search engines read it and Odoo's
//   translation mode can translate it.
// Run with: node scripts/build-static.mjs   (after npm run build; needs Playwright)
import { writeFile, mkdir } from 'node:fs/promises';
import postcss from 'postcss';
import prefixer from 'postcss-prefix-selector';
import BASE_CSS from '../src/shared/styles.js';

const ROOT = new URL('..', import.meta.url).pathname;
const ASSETS = 'https://antoinesjc.github.io/Polylocal/widgets/assets/';
const PAGES = [{ name: 'home', tag: 'polylocal-home', demo: 'demo/home.html' }];

// 1. Stylesheet: the widgets' CSS, scoped to .pl-page, plus a reset against Odoo's own styles.
const FONTS = "@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Open+Sans:wght@400;500;600&family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@700&display=swap');\n";
const pageCss = [BASE_CSS];
for (const p of PAGES) {
  const mod = await import(`../src/${p.name}/styles.js`).catch(() => null);
  if (mod) pageCss.push(mod.default);
}
const scoped = postcss([prefixer({
  prefix: '.pl-page',
  transform(prefix, selector) {
    if (selector.startsWith(':host([data-lang="zh-TW"])')) return selector.replace(':host([data-lang="zh-TW"])', 'html[lang^="zh"] .pl-page');
    if (selector.startsWith(':host')) return selector.replace(':host', prefix);
    if (selector === '.page' || selector.startsWith('.page ') || selector.startsWith('.page.')) return selector.replace(/^\.page/, prefix);
    return `${prefix} ${selector}`;
  },
})]).process(pageCss.join('\n'), { from: undefined }).css.replaceAll('.pl-page .page', '.pl-page');
const RESET = `
/* Keep Odoo's theme styles out of Polylocal sections */
.pl-page{display:block;width:100%;background:var(--ivory)}
.pl-page h1,.pl-page h2,.pl-page h3,.pl-page h4,.pl-page p,.pl-page ul,.pl-page ol,.pl-page figure,.pl-page dl,.pl-page dd{margin:0}
.pl-page ul,.pl-page ol{padding:0}
.pl-page h1,.pl-page h2,.pl-page h3,.pl-page h4{font-family:var(--display);color:inherit;text-transform:none}
.pl-page a{text-decoration:none}
.pl-page a:hover{text-decoration:none}
.pl-page img{max-width:100%;height:auto}
.pl-page svg{overflow:visible}
`;
await writeFile(`${ROOT}dist/polylocal-site.css`, `/*! Polylocal site styles | polylocal.eu */\n${FONTS}${scoped}\n${RESET}`);
console.log('Built dist/polylocal-site.css');

// 2. Page HTML, rendered from the widget in English.
const { chromium } = await import("playwright-core");
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
await mkdir(`${ROOT}static`, { recursive: true });
for (const p of PAGES) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`http://localhost:8765/${p.demo}`);
  await page.waitForTimeout(1500);
  let html = await page.evaluate((tag) => {
    const host = document.querySelector(tag);
    const root = host.shadowRoot.querySelector('.page');
    const clone = root.cloneNode(true);
    // Keep embedded widgets (e.g. the map) as plain tags; they load their own script.
    clone.querySelectorAll('*').forEach((el) => { if (el.tagName.includes('-')) el.innerHTML = ''; });
    return clone.innerHTML;
  }, p.tag);
  html = html.replace(/(src|href)="[^"]*?\/assets\//g, `$1="${ASSETS}`);
  const out = `<!-- Polylocal ${p.name} page. Paste into the page's HTML editor in Odoo. Styles: polylocal-site.css (Custom Code). -->
<div class="pl-page">
${html.trim()}
</div>
<script src="https://antoinesjc.github.io/Polylocal/widgets/dist/polylocal-map.js" defer></script>
`;
  await writeFile(`${ROOT}static/${p.name}.html`, out);
  console.log(`Built static/${p.name}.html (${out.length} bytes)`);
  await page.close();
}
await browser.close();
