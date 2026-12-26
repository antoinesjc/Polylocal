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
// A profile the buyer checks, then the conversation.
const chat = () => svg(`${box(24, 40, 168, 200)}<path d="M24 50a10 10 0 0 1 10-10h148a10 10 0 0 1 10 10v46H24z" fill="${SKY}"/><rect x="42" y="72" width="48" height="48" rx="10" fill="${INK}" stroke="#fff" stroke-width="4"/>
    ${bar(42, 136, 100, INK, 11)}${bar(42, 158, 128)}${bar(42, 176, 110)}${box(42, 200, 84, 24, DEEP, 12)}
    <g class="m-say1">${box(262, 34, 194, 62, SKY, 16)}${bar(282, 52, 142, INK)}${bar(282, 70, 96, INK)}</g>
    <g class="m-say2">${buyer(228, 142)}${box(254, 112, 150, 60, '#fff', 16)}${bar(274, 130, 108, DEEP)}${bar(274, 148, 72, DEEP)}</g>
    <g class="m-say3">${box(262, 188, 194, 62, SKY, 16)}<rect x="282" y="204" width="30" height="30" rx="6" fill="#fff"/><path d="M282 212h30" stroke="${CLAY}" stroke-width="5"/>${tick(297, 224, INK, 3)}${bar(326, 206, 104, INK)}${bar(326, 223, 70, INK)}</g>`);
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

export const serviceArt = (label) => [list(), chat(), mail(), search(label), ads()];
