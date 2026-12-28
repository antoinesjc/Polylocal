// Writes the dotted maps of the brand kit as text: one letter for each dot. Run with: node scripts/build-brand-maps.mjs <file>
// Greater China is one letter on purpose, so that it can only be lit up as a whole. No borders are drawn.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import * as topo from 'topojson-client';
import { geoNaturalEarth1, geoAzimuthalEqualArea, geoPath, geoContains } from 'd3-geo';
const world = createRequire(import.meta.url)('world-atlas/countries-50m.json'), countries = topo.feature(world, world.objects.countries).features.filter((c) => c.id !== '010');
const ISO = { AL: 8, AT: 40, BE: 56, BA: 70, BG: 100, HR: 191, CY: 196, CZ: 203, DK: 208, EE: 233, FI: 246, FR: 250, DE: 276, GR: 300, HU: 348, IS: 352, IE: 372, IT: 380, LV: 428, LT: 440, LU: 442, MT: 470, ME: 499, NL: 528, NO: 578, PL: 616, PT: 620, RO: 642, RS: 688, SK: 703, SI: 705, ES: 724, SE: 752, CH: 756, MK: 807, GB: 826, UA: 804, JP: 392, KR: 410, VN: 704, TH: 764, MY: 458, ID: 360, PH: 608, IN: 356, SG: 702 };
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz', letter = Object.fromEntries(Object.keys(ISO).map((k, i) => [k, ABC[i]])), byId = Object.fromEntries(Object.entries(ISO).map(([k, n]) => [n, letter[k]])); for (const n of [156, 344, 446, 158]) byId[n] = '#';
function grid(proj, W, H, step, extra) {
  const boxes = countries.map((c) => ({ c, bb: geoPath(proj).bounds(c) })), rows = [];
  for (let r = 0, y = 4; y < H; y += step * 0.87, r += 1) { let s = ''; for (let x = (r % 2 ? step / 2 : 0) + 4; x < W; x += step) { const ll = proj.invert([x, y]), hit = boxes.find(({ c, bb }) => x >= bb[0][0] && x <= bb[1][0] && y >= bb[0][1] && y <= bb[1][1] && geoContains(c, ll)); s += hit ? byId[+hit.c.id] || '.' : ' '; } rows.push(s); }
  for (const [k, ll] of extra) { const [x, y] = proj(ll), r = Math.round((y - 4) / (step * 0.87)), c = Math.round((x - 4 - (r % 2 ? step / 2 : 0)) / step); if (rows[r]) rows[r] = rows[r].slice(0, c) + letter[k] + rows[r].slice(c + 1); } // smaller than one dot
  const cities = Object.fromEntries(Object.entries({ Taipei: [121.56, 25.03], Singapore: [103.82, 1.35], Brussels: [4.35, 50.85], Berlin: [13.4, 52.52], Paris: [2.35, 48.86], Amsterdam: [4.9, 52.37], Munich: [11.58, 48.14], Milan: [9.19, 45.46], Madrid: [-3.7, 40.42], Stockholm: [18.07, 59.33], Tallinn: [24.75, 59.44], Prague: [14.42, 50.09], Warsaw: [21.01, 52.23], Vienna: [16.37, 48.21], London: [-0.13, 51.51] }).map(([k, ll]) => [k, proj(ll).map((v) => +v.toFixed(1))]).filter(([, [x, y]]) => x > 0 && x < W && y > 0 && y < H));
  return { width: W, height: H, step, cities, rows: rows.map((r) => r.trimEnd()) };
}
const f1 = { type: 'MultiPoint', coordinates: [[-11, 36], [-10, 60], [30, 71], [142, 45], [142, 30], [122, 14], [104, -3]] }, p1 = geoNaturalEarth1().rotate([-62, 0]).fitExtent([[24, 0], [1176, 688]], f1); p1.translate([p1.translate()[0], p1.translate()[1] - geoPath(p1).bounds(f1)[0][1] + 14]);
const p2 = geoAzimuthalEqualArea().rotate([-13, -52]).fitExtent([[10, 10], [630, 590]], { type: 'MultiPoint', coordinates: [[-10.5, 51], [-9, 36.5], [34.5, 34.6], [31, 62], [26, 70.5], [12, 69]] });
const out = { letters: { ...letter, 'Greater China': '#', 'other land': '.' }, 'asia-europe': grid(p1, 1200, 688, 8.4, [['SG', [103.82, 1.35]], ['LU', [6.1, 49.7]], ['MT', [14.4, 35.9]]]), europe: grid(p2, 640, 600, 8, [['MT', [14.4, 35.9]]]) };
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1)); console.log(fs.statSync(process.argv[2]).size);
