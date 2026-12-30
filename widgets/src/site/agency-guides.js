// The articles on Insights. Each one is a text file in guides/<slug>.<language>.md, close to what Antoine published on the old
// blog in 2026: same structure and length, light edits only (Asian companies, Europe in general, no em dashes, sources added).
// Antoine wants no articles that are not based on something he wrote (27 Dec 2026).
// Format: "# " heading, "- " list, "> " quote, "| a | b |" table (first row is the header), "[text](address)" alone on a line, **bold**,
// "1. " numbered list, "!cta title | text | button | address" a box with a button, [text](address) inside a sentence,
// "!fig name" an animated infographic (agency-figures.js), "!img file | description" a photo.
import { readFileSync } from 'node:fs';
import { figure } from './agency-figures.js';

// Shown on Insights and under the articles. The other two are about selling to companies: they stay online for search engines only (30 Dec 2026).
export const LISTED = ['chinese-learners-in-europe', 'education-marketing-taiwan', 'education-marketing-calendar', 'sell-educational-books-in-europe', 'marketing-learning-apps-europe', 'why-local-languages-matter', 'business-culture-across-europe'];
// Written with Antoine's approval on 30 Dec 2026, from sources named in the text. The guide to Taiwan is for European companies, in English only.
export const ONLY_EN = ['education-marketing-taiwan'];
export const GUIDES = ['chinese-learners-in-europe', 'education-marketing-taiwan', 'education-marketing-calendar', 'sell-educational-books-in-europe', 'marketing-learning-apps-europe', 'linkedin-or-trade-fairs', 'business-culture-across-europe', 'why-local-languages-matter', 'find-b2b-customers-in-europe'];
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inline = (x, to = (p) => p) => esc(x).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, u) => `<a href="${u[0] === '/' ? to(u) : u}"${u[0] === '/' ? '' : ' rel="noopener"'}>${a}</a>`);

export function guide(slug, lang, to) {
  const lines = readFileSync(new URL(`./guides/${slug}.${lang}.md`, import.meta.url), 'utf8').split('\n').map((x) => x.trim());
  const meta = {}; let i = 0;
  for (; lines[i]; i += 1) { const [, k, v] = lines[i].match(/^(\w+): (.+)$/); meta[k] = v; }
  const out = []; let words = '';
  const group = (mark) => { const g = []; while (lines[i]?.startsWith(mark)) { g.push(lines[i].slice(mark.length).trim()); i += 1; } i -= 1; return g; };
  for (; i < lines.length; i += 1) {
    const x = lines[i]; if (!x) continue;
    if (x.startsWith('!fig ')) { out.push(figure(x.slice(5), lang)); continue; }
    if (x.startsWith('!img ')) { const [f, alt] = x.slice(5).split('|').map((v) => v.trim()); out.push(`<img class="x-pic" src="/assets/agency/${f}.jpg" alt="${esc(alt)}" loading="lazy">`); continue; }
    if (x.startsWith('!cta ')) { const [h, p, b, u] = x.slice(5).split('|').map((v) => v.trim()); out.push(`<div class="x-act"><h3>${esc(h)}</h3><p>${esc(p)}</p><a class="b b-ink" href="${to(u)}">${esc(b)}</a></div>`); continue; }
    if (!x.startsWith('[')) words += ` ${x}`;
    const link = x.match(/^\[(.+)\]\((.+)\)$/);
    if (x.startsWith('# ')) out.push(`<h2>${esc(x.slice(2))}</h2>`);
    else if (x.startsWith('- ')) { const g = group('- '); words += g.slice(1).join(' '); out.push(`<ul class="ticks">${g.map((a) => `<li>${inline(a, to)}</li>`).join('')}</ul>`); }
    else if (/^\d+\. /.test(x)) { const g = []; while (/^\d+\. /.test(lines[i] || '')) { g.push(lines[i].replace(/^\d+\. /, '')); i += 1; } i -= 1; words += g.slice(1).join(' '); out.push(`<ol class="x-ol">${g.map((a) => `<li>${inline(a, to)}</li>`).join('')}</ol>`); }
    else if (x.startsWith('> ')) out.push(`<blockquote><p>${group('> ').map(inline).join('<br>')}</p></blockquote>`);
    else if (x.startsWith('| ')) {
      const rows = group('|').map((r) => r.replace(/\|$/, '').split('|').map((c) => c.trim())); words += rows.slice(1).flat().join(' ');
      out.push(`<div class="x-table"><table><thead><tr>${rows[0].map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((c, k) => (k ? `<td data-l="${esc(rows[0][k])}">${inline(c, to)}</td>` : `<th scope="row">${esc(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else if (link) out.push(`<p class="x-src"><a href="${esc(link[2][0] === '/' ? to(link[2]) : link[2])}"${link[2][0] === '/' ? '' : ' rel="noopener"'}>${esc(link[1])}</a></p>`);
    else out.push(`<p>${inline(x, to)}</p>`);
  }
  const min = Math.max(1, Math.round(lang === 'en' ? words.split(/\s+/).length / 220 : words.replace(/\s/g, '').length / 420));
  return { seo: meta.seo, date: meta.date, act: meta.act && meta.act.split('|').map((v) => v.trim()), t: meta.title, d: meta.desc, img: meta.img, min, html: out.join('') };
}
