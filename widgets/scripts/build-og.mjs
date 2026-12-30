// Draws the preview pictures (1200 x 630) of the main pages into assets/og/. Texts and choice of picture: src/site/og-cards.js.
import { readFile, mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { OG } from '../src/site/og-cards.js';
import { flowMap } from '../src/site/agency-home.js';
const root = new URL('../', import.meta.url); const read = (p, e) => readFile(new URL(p, root), e);
const font = (await read('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2')).toString('base64');
const logo = `<img src="data:image/png;base64,${(await read('assets/logos/polylocal.png')).toString('base64')}" style="width:208px;display:block;filter:brightness(0) invert(1)">`;
const scenes = (await read('src/site/agency-dots.js', 'utf8')).split('  all.forEach')[0].replace("if (!all.length) return;", '') + '  window.SCENE = SCENE; window.SIGN = SIGN;\n})();';
const map = flowMap().match(/<svg[\s\S]*?<\/svg>/)[0].replace('<svg ', '<svg class="map" ');
await mkdir(new URL('assets/og/', root), { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const c of Object.values(OG)) for (const lang of ['en', 'zh-TW', 'zh-CN']) {
  const zh = lang !== 'en'; const size = zh ? 66 : 60;
  await p.setContent(`<html lang="${lang}"><style>@font-face{font-family:M;src:url(data:font/woff2;base64,${font});font-weight:200 800}*{margin:0;box-sizing:border-box}
  body{width:1200px;height:630px;background:#17222A;position:relative;overflow:hidden}.logo{position:absolute;left:72px;top:64px;width:208px}.logo svg{display:block}
  h1{position:absolute;left:72px;bottom:72px;font:${zh ? 700 : 750} ${size}px/${zh ? 1.35 : 1.12} M,'Noto Sans CJK ${lang === 'zh-CN' ? 'SC' : 'TC'}';letter-spacing:${zh ? 0 : '-.035em'};color:#fff;white-space:nowrap}
  canvas{position:absolute;right:20px;top:${zh ? 130 : 110}px;width:600px}.map{position:absolute;right:-40px;top:40px;width:820px;height:auto}.dots{fill:none;stroke-width:5;stroke-linecap:round}.eu{stroke:#81AEC4}.asia{stroke:#D9A097}.x-sgp{fill:#D9A097}</style>
  <div class="logo">${logo}</div>${c.art[0] === 'map' ? map : '<canvas width="1200" height="686"></canvas>'}<h1>${c[lang].join('<br>')}</h1>`);
  if (c.art[0] !== 'map') {
    await p.addScriptTag({ content: scenes });
    await p.evaluate(([kind, n]) => {
      const S = window.SCENE, sky = [129, 174, 196], clay = [217, 160, 151], white = [255, 255, 255], base = [70, 93, 104];
      const seg = (u, v, a, b, c, d) => { const x = c - a, y = d - b, k = Math.max(0, Math.min(1, ((u - a) * x + (v - b) * y) / (x * x + y * y))); return Math.hypot(u - a - x * k, v - b - y * k); };
      const draw = kind === 'sign' ? (u, v) => { // one service block, three times as wide
        const a = (u - 9.1) / 2.7, b = (v - 1) / 2.5; if (a < 0 || a > 14 || b < 0 || b > 12) return null; return window.SIGN[n](a, b) ? [white, 1] : [n === 3 || n === 0 || n === 4 ? sky : clay, .5]; }
        : kind === 'book' ? (u, v) => {
          const x = Math.abs(u - 28), top = 4 + 2.6 * Math.exp(-x / 4), bot = 26 + 2.6 * Math.exp(-x / 4); if (x > 23 || v < top || v > bot) return null;
          if (x < .7 || x > 21.8 || v < top + 1.2 || v > bot - 1.2) return [sky, 1];
          if (u < 28 && u > 9.5 && ((Math.abs(v - 11.3) < .45 && u < 24) || (Math.abs(v - 14.8) < .45 && u < 24) || (Math.abs(v - 18.2) < .45 && u < 18))) return [white, 1];
          return u > 34.5 && u < 44.500 && v > 10.5 && v < 18.6 ? [clay, 1] : [sky, .3]; }
          : (u, v) => S[kind](u, v, n);
      const cv = document.querySelector('canvas'), g = cv.getContext('2d'), k = cv.width / 560;
      for (let r = 0; r * 8.66 < 320; r += 1) for (let c = 0; c <= 56; c += 1) {
        const x = c * 10 + (r % 2 ? 5 : 0) + 2, y = r * 8.66 + 4; if (x > 557) continue;
        const s = draw(x / 10, y / 10); let a = Math.max(0, 1 - Math.hypot((x / 10 - 28) / 28, (y / 10 - 16) / 16) ** 2.4) * .62, col = base, R = 2.5;
        if (s && s[1] > 0) { const m = s[1]; col = base.map((q, i) => q + (s[0][i] - q) * m); a = Math.max(a, .35 + .65 * m); R = 2.5 + .7 * m; }
        if (a < .02) continue; g.fillStyle = `rgba(${col.map(Math.round)},${a})`; g.beginPath(); g.arc(x * k, y * k, R * k, 0, 7); g.fill();
      }
    }, c.art);
  }
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: new URL(`assets/og/${c.file}.${lang}.png`, root).pathname });
}
await b.close(); console.log('preview pictures: ' + Object.keys(OG).length * 3);
