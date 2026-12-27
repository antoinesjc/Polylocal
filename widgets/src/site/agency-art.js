// Illustrations of the five services (homepage). Plain SVG, no text except the "you" label.
// The clay dot is the buyer in every picture.
const INK = '#17222A'; const CLAY = '#B57A72'; const SKY = '#81AEC4'; const DEEP = '#3E6C82'; const PALE = '#DCE9F0'; const GREY = '#C3D0D7';
const bar = (x, y, w, fill = GREY, h = 9) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}"/>`;
const box = (x, y, w, h, fill = '#fff', r = 10) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const buyer = (x, y, r = 15) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${CLAY}"/>`;
const tick = (x, y, c = '#fff', w = 3.5) => `<path d="M${x - 6} ${y}l4.5 5 8-9.5" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const svg = (body) => `<svg viewBox="0 0 480 280" aria-hidden="true">${body}</svg>`;

// A list of companies; the right buyer stands out.
const list = () => {
  const row = (y, a, b, c) => `<circle cx="112" cy="${y}" r="11" fill="${GREY}"/>${bar(138, y - 4, a)}${bar(258, y - 4, b, PALE)}${bar(342, y - 4, c, PALE)}`;
  return svg(`${box(80, 26, 320, 254)}${row(56, 84, 56, 34)}${row(96, 64, 62, 34)}${row(196, 92, 48, 34)}${row(236, 70, 60, 34)}
    <g class="m-pick">${box(52, 118, 376, 56, INK, 12)}${buyer(86, 146)}${bar(116, 141, 104, '#fff', 11)}${bar(244, 141, 76, SKY, 11)}<g class="m-pop"><circle cx="394" cy="146" r="15" fill="${SKY}"/>${tick(394, 146, INK)}</g></g>`);
};
// A profile the buyer looks up: line by line it becomes complete.
const profile = () => svg(`${box(96, 24, 288, 236)}<path d="M96 34a10 10 0 0 1 10-10h268a10 10 0 0 1 10 10v54H96z" fill="${SKY}"/><rect x="118" y="60" width="62" height="62" rx="12" fill="${INK}" stroke="#fff" stroke-width="5"/>${bar(196, 104, 118, INK, 12)}
    ${[[150, 150], [184, 118], [218, 134]].map(([y, w], i) => `<g class="m-say${i + 1}"><circle cx="134" cy="${y}" r="12" fill="${DEEP}"/>${tick(134, y, '#fff', 3)}${bar(158, y - 5, w, DEEP, 10)}</g>`).join('')}
    <g class="m-pop"><circle cx="392" cy="196" r="34" fill="#fff" stroke="${INK}" stroke-width="7"/><path d="M417 221l24 24" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>${buyer(392, 196, 17)}</g>`);
// Three emails in a row; the third one gets an answer.
const mail = () => {
  const env = (x, y, w, h, o) => `<g opacity="${o}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#fff"/><path d="M${x + 6} ${y + 8}l${w / 2 - 6} ${h * 0.46} ${w / 2 - 6} ${-h * 0.46}" fill="none" stroke="${CLAY}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  return svg(`<path d="M20 190H460" stroke="${CLAY}" stroke-width="3" stroke-dasharray="2 11" stroke-linecap="round"/>
    <g class="m-in1">${env(28, 156, 96, 66, 0.7)}</g><g class="m-in2">${env(150, 148, 112, 78, 0.85)}</g>
    <path d="M292 146l80-54 80 54v86a10 10 0 0 1-10 10H302a10 10 0 0 1-10-10z" fill="${INK}"/><g class="m-rise">${box(308, 44, 128, 150, '#fff', 8)}${bar(326, 66, 60, INK, 10)}${bar(326, 90, 92)}${bar(326, 108, 80)}${bar(326, 126, 88)}</g>
    <path d="M292 146l80 58 80-58v86a10 10 0 0 1-10 10H302a10 10 0 0 1-10-10z" fill="${DEEP}"/><g class="m-pop late">${buyer(436, 44, 22)}<path d="M446 44h-19m7-8l-8 8 8 8" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g>`);
};
// Search results; the client moves to the top.
const search = (label) => {
  const res = (y, w) => `${bar(96, y, w, '#6C838E', 10)}${bar(96, y + 19, 230, '#3A4F59')}`;
  return svg(`<rect x="72" y="22" width="336" height="44" rx="22" fill="#fff"/><circle cx="98" cy="43" r="7.5" fill="none" stroke="${DEEP}" stroke-width="3.5"/><path d="M104 49l7 7" stroke="${DEEP}" stroke-width="3.5" stroke-linecap="round"/>${bar(126, 39, 128, INK, 10)}${buyer(384, 44, 13)}
    <g class="m-down">${res(172, 130)}${res(216, 160)}</g>
    <g class="m-climb">${box(72, 84, 336, 64, SKY, 10)}<text x="96" y="124" font-size="24" font-weight="800" fill="${INK}">${label}</text>${bar(166, 102, 150, INK, 11)}${bar(166, 123, 210, DEEP)}</g>
    <path class="m-draw" pathLength="1" d="M438 246V100" fill="none" stroke="${SKY}" stroke-width="4.5" stroke-linecap="round"/><path class="m-pop" d="M425 114l13-15 13 15" fill="none" stroke="${SKY}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`);
};
// An ad on a page, a click, and the page it leads to.
const ads = () => svg(`${box(28, 30, 220, 214)}<circle cx="46" cy="46" r="4" fill="${GREY}"/><circle cx="60" cy="46" r="4" fill="${GREY}"/>${bar(46, 70, 150)}${bar(46, 88, 176, PALE)}${bar(46, 105, 160, PALE)}
    <g class="m-press">${box(46, 128, 184, 76, CLAY, 8)}${bar(62, 146, 96, '#fff', 11)}${bar(62, 168, 66, '#F1DDD9')}</g>${bar(46, 220, 130, PALE)}
    <g class="m-open"><path d="M250 166C274 166 268 138 290 138" fill="none" stroke="${INK}" stroke-width="3.5" stroke-dasharray="2 9" stroke-linecap="round"/>
    ${box(296, 58, 156, 186, INK)}${box(312, 76, 124, 56, SKY, 6)}${bar(312, 148, 100, '#fff', 10)}${bar(312, 168, 124, '#6C838E')}${bar(312, 184, 90, '#6C838E')}${box(312, 206, 72, 22, CLAY, 11)}</g>
    <path class="m-cursor" d="M196 172l34 13-14 6 9 14-8 5-9-14-9 11z" fill="${INK}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`);

// A flipchart, the trainer (clay) and the group.
const train = () => svg(`<path d="M176 196l-26 62M304 196l26 62" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>${box(132, 22, 216, 176)}<rect x="132" y="22" width="216" height="16" rx="6" fill="${INK}"/>
    <g class="m-say1">${bar(156, 62, 118, INK, 11)}</g><g class="m-say2">${bar(156, 92, 160, DEEP, 10)}${bar(156, 112, 132, SKY, 10)}</g><g class="m-say3"><path d="M158 172l44-24 40 14 62-32" fill="none" stroke="${CLAY}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>
    ${buyer(392, 92, 24)}<path d="M350 196a42 42 0 0 1 84 0v14h-84z" fill="${CLAY}"/>
    ${[64, 148, 232, 316].map((x, i) => `<circle cx="${x}" cy="226" r="19" fill="${[DEEP, INK, DEEP, INK][i]}"/><path d="M${x - 32} 280a32 32 0 0 1 64 0z" fill="${[DEEP, INK, DEEP, INK][i]}"/>`).join('')}`);
export const serviceArt = (label) => [list(), profile(), mail(), search(label), ads(), train()];
