// Builds every portal email in every language and checks the text. Run: node tests/portal-emails.mjs [folder for previews]
import { MAIL, layout } from '../worker/portal.js'; import { writeFileSync } from 'node:fs';
let bad = 0, n = 0; const out = process.argv[2];
const fill = (s) => s.replace('{x}', 'Report 1').replace('{n}', 'Wang');
for (const [lang, m] of Object.entries(MAIL)) for (const [kind, lines, button] of [['code', [m.code[1], { code: '050606' }, m.code[2]]], ['invite', [fill(m.invite[1]), m.invite[2]], [m.invite[3], 'https://new.polylocal.eu/portal']], ['report', [fill(m.report[1]), fill(m.report[2])], [m.report[3], 'https://new.polylocal.eu/portal']]]) {
  const r = layout(lines, button), want = [...lines.map((l) => l.code || l), ...(button || [])];
  for (const [f, v] of Object.entries(r)) { n += 1; if (/function|native|undefined|\[object|\{[xn]\}/.test(v) || !want.every((w) => v.includes(w.replace(/&/g, '&amp;')))) { bad += 1; console.log('FAIL', lang, kind, f, v); } }
  if (out) writeFileSync(`${out}/${kind}-${lang}.html`, `<meta charset="utf-8">${r.html}`);
}
console.log(`${n - bad} of ${n} email checks passed`); process.exit(bad ? 1 : 0);
