// Services: a row of squares. A click opens the matching panel (one at a time).
// The drawings play one after the other, twice, once the row is on screen; then on hover or click.
// Inner pages: drawings marked data-art play when they come into view, up to three times, and on hover.
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return;
  function run(el) { el.classList.remove('play'); void el.offsetWidth; el.classList.add('play'); }
  document.querySelectorAll('[data-art]').forEach(function (el) {
    var n = 0, t, o = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) { clearInterval(t); return; }
      if (n < 3) { run(el); n += 1; clearInterval(t); t = setInterval(function () { if (n >= 3) { clearInterval(t); return; } run(el); n += 1; }, 4200); }
    }, { threshold: 0.4 });
    o.observe(el);
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') run(el); });
  });
  document.querySelectorAll('[data-seen]').forEach(function (el) {
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { el.classList.add('seen'); o.disconnect(); } }, { threshold: 0.4 });
    o.observe(el);
  });
})();
(function () {
  var box = document.querySelector('.services');
  if (!box) return;
  var tiles = Array.prototype.slice.call(box.querySelectorAll('.s-tile'));
  var panels = Array.prototype.slice.call(box.querySelectorAll('.s-panel'));
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var timer;

  function show(n) { // n = -1 closes everything
    tiles.forEach(function (t, i) {
      t.setAttribute('aria-expanded', String(i === n));
      panels[i].inert = i !== n;
    });
  }
  function play(i) {
    if (still) return;
    tiles.forEach(function (t) { t.classList.remove('play'); });
    void tiles[i].offsetWidth;
    tiles[i].classList.add('play');
  }
  show(-1);
  requestAnimationFrame(function () { box.classList.add('ready'); });

  tiles.forEach(function (t, i) {
    t.addEventListener('click', function () {
      clearInterval(timer);
      var open = t.getAttribute('aria-expanded') === 'true';
      show(open ? -1 : i);
      if (!open) {
        play(i);
        var line = t.closest('.s-line');
        if (line.scrollWidth > line.clientWidth) line.scrollTo({ left: t.offsetLeft - line.offsetLeft - (line.clientWidth - t.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
      }
    });
    t.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse') { clearInterval(timer); play(i); }
    });
  });

  if (still || !window.IntersectionObserver) return;
  var seen = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return;
    seen.disconnect();
    var n = 0;
    play(0);
    timer = setInterval(function () { n += 1; if (n >= tiles.length * 2) clearInterval(timer); else play(n % tiles.length); }, 2400);
  }, { threshold: 0.5 });
  seen.observe(box.querySelector('.s-line'));
})();

// The travelling line: one line that runs down the page as the visitor scrolls, as in the Polylocal posts.
// It is drawn above the section backgrounds and behind the content. It runs in the side margins, crosses the
// page in the empty space between sections, loops, goes round the photos marked data-orbit, and ends at the
// form or button that closes the page. On narrow screens it leaves the page at one edge and comes back.
(function () {
  var main = document.querySelector('main.pl-agency');
  if (!main || !window.ResizeObserver) return;
  var secs = Array.prototype.filter.call(main.children, function (e) { return /^(SECTION|ARTICLE)$/.test(e.tagName); });
  if (secs.length < 2) return;
  var NS = 'http://www.w3.org/2000/svg';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  var svg = el('svg', { class: 'trail', 'aria-hidden': 'true' });
  var grad = el('linearGradient', { id: 'trail-ink', gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: 0 }, el('defs', {}, svg));
  var line = el('path', { stroke: 'url(#trail-ink)' }, svg);
  var tail = el('circle', { 'stroke-width': 4 }, svg);
  var head = el('circle', { 'stroke-width': 4 }, svg);
  main.insertBefore(svg, main.firstChild);

  var L = 0, reach = [], STEP = 14, zones = [], endY = 0, cur = 0, want = 0, raf = 0, last = 0;

  function dark(sec) {
    var c = getComputedStyle(sec), m = /rgba?\((\d+), (\d+), (\d+)/.exec(c.backgroundImage !== 'none' ? c.backgroundImage : c.backgroundColor);
    return !!m && (m[1] * 0.3 + m[2] * 0.59 + m[3] * 0.11) < 140;
  }
  function pad(e, side) { return e ? parseFloat(getComputedStyle(e)['padding' + side]) || 0 : 0; }

  function build() {
    var o = main.getBoundingClientRect(), W = o.width, H = o.height;
    function box(e) { var r = e.getBoundingClientRect(); return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, w: r.width, h: r.height, x: (r.left + r.right) / 2 - o.left, y: (r.top + r.bottom) / 2 - o.top }; }
    var small = W < 760, width = small ? 4 : 6, dot = small ? 7 : 10;
    var margin = Math.max(0, (W - 1296) / 2) + 32;
    var off = margin < 60; // no room beside the text: travel just outside the page
    var side = { l: off ? -16 : Math.max(26, margin - 62), r: 0 }; side.r = W - side.l;
    var P = [], x = side.r, begun = false;
    function at(px, py, dx, dy) { P.push([px, py, dx, dy]); }
    function cross(to, y, room, loop) {
      var s = to > x ? 1 : -1, d = Math.abs(to - x), c = Math.min(64, d / 3, Math.max(24, room * 0.45)), a = Math.min(22, room * 0.12);
      at(x, y - a - c, 0, 1); at(x + s * c, y - a, s, 0);
      if (loop) {
        // the line dips a little, climbs round a full circle and carries on
        var r = Math.min(small ? 24 : 44, room * 0.2), m = x + s * d * loop, b = y + r;
        at(m, b, s, 0); at(m + s * r, b - r, 0, -1); at(m, b - 2 * r, -s, 0); at(m - s * r * 0.94, b - r, 0, 1); at(m + s * r * 1.9, b + r * 0.25, s, 0);
      }
      at(to - s * c, y + a, s, 0); at(to, y + a + c, 0, 1); x = to;
    }
    var B = secs.map(box);
    var flat = function (s) { return s.matches('.x-split,.x-strip'); };
    function gap(i) { // free space between section i and the next one
      var up = flat(secs[i]) || secs[i].querySelector('.x-pair') ? 0 : pad(secs[i].lastElementChild, 'Bottom');
      if (secs[i].matches('.x-article')) up = pad(secs[i].querySelector('.x-prose'), 'Bottom');
      if (secs[i].matches('.x-portal,.x-case,.x-mz')) up = 0;
      if (secs[i].matches('.results')) up = small ? 70 : 100;
      if (secs[i].matches('.hero')) up = 40;
      var dn = flat(secs[i + 1]) ? 0 : pad(secs[i + 1].firstElementChild, 'Top');
      return { y: B[i].b + (dn - up) / 2, room: up + dn };
    }
    // start
    var pin = secs[0].querySelector('.pin.below circle');
    if (pin) {
      var p = box(pin), run = Math.min(small ? 70 : 120, W * 0.2);
      at(p.x, p.y, 1, 0); x = p.x + run; at(x, p.y + run * 0.9, 0, 1);
    } else if (secs[0].matches('.x-article')) {
      var c0 = box(secs[0].querySelector('.x-cover')); at(x, c0.b + 70, 0, 1);
    } else {
      var g0 = gap(0); x = margin + 10; // a dot on the left, then straight across under the first section
      at(x, g0.y - 8, 1, 0); at(side.r - 64, g0.y + 8, 1, 0); at(side.r, g0.y + 72, 0, 1); x = side.r; begun = true;
    }
    var n = 0, done = false;
    for (var i = 0; i < secs.length; i += 1) {
      var s = secs[i], orbits = s.querySelectorAll('[data-orbit]'), rows = s.querySelectorAll('.x-row');
      if (orbits.length === 2) {
        var a = box(orbits[0]), b = box(orbits[1]), k = small ? 16 : 26, ra = a.w / 2 + k, rb = b.w / 2 + k, t = a.y - ra;
        if (x < W / 2) cross(side.r, B[i].t + 40, 80, 0);
        at(x, t - 64, 0, 1); at(x - 64, t - 4, -1, 0); at(a.x, t, -1, 0); at(a.x - ra, a.y, 0, 1); at(a.x, a.y + ra, 1, 0);
        if (small) { // the text sits between the two photos: leave the page and come back
          at(W - 30, a.y + ra + 6, 1, 0); at(W + 16, a.y + ra + 40, 0, 1); at(W + 16, b.y - rb - 40, 0, 1); at(W - 20, b.y - rb - 6, -1, 0); at(b.x, b.y - rb, -1, 0); at(b.x - rb, b.y, 0, 1); at(b.x, b.y + rb, 1, 0); at(W + 16, b.y + rb + 40, 0, 1);
        } else { at(b.x, b.y - rb, 1, 0); at(b.x + rb, b.y, 0, 1); at(side.r, b.b + 60, 0, 1); }
        x = small ? W + 16 : side.r;
      }
      for (var j = 1; j < rows.length; j += 1) { var q = box(rows[j]), w = q.t - box(rows[j - 1]).b; cross(x > W / 2 ? side.l : side.r, q.t - w / 2, w, 0); }
      if (i === secs.length - 1) break;
      if (!i && begun) continue;
      var g = gap(i), next = secs[i + 1];
      if (next.matches('.audit') && next.querySelector('.a-form')) { // last stop: the form
        var f = box(next.querySelector('.a-form'));
        if (f.l > W * 0.35) { cross(f.l - 40, B[i + 1].t + 4, 110, 0); at(f.l - 40, f.t + 24, 0, 1); at(f.l - 4, f.t + 62, 1, 0); }
        else { if (x < W / 2) cross(side.r, g.y, g.room, 0); at(x, f.t - 80, 0, 1); at(W * 0.5, f.t - 36, -1, 0); }
        done = true; break;
      }
      if (next.matches('.x-band')) { // last stop: the button
        var z = box(next.querySelector('.b')), stop = 24, ex = z.x;
        var top = B[i + 1].t + 50;
        if (small) { if (x < W / 2) cross(side.r, g.y, g.room, 0); at(x, z.t - 74, 0, 1); at(z.x, z.t - 34, -1, 0); }
        else { var dir = ex > x ? 1 : -1; at(x, top - 60, 0, 1); at(x + dir * 40, top, dir, 0); at(ex - dir * 60, top + 4, dir, 0); at(ex, z.t - stop, 0, 1); }
        done = true; break;
      }
      if (next.querySelector('[data-orbit]') && x > W / 2) continue;
      if (g.room >= 84) { n += 1; cross(x > W / 2 ? side.l : side.r, g.y, g.room, g.room > 150 && n % 2 === 0 ? (n % 4 ? 0.36 : 0.44) : 0); }
    }
    if (!done) at(x, H - 60, 0, 1);

    // smooth curve through the points
    var d = 'M' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1);
    for (i = 1; i < P.length; i += 1) {
      var u = P[i - 1], v = P[i], ex1 = v[0] - u[0], ey1 = v[1] - u[1], same = Math.abs(u[2] * v[2] + u[3] * v[3]) > 0.9 ? 0.45 : 0.55;
      var h1 = Math.max(6, Math.abs(ex1 * u[2] + ey1 * u[3]) * same), h2 = Math.max(6, Math.abs(ex1 * v[2] + ey1 * v[3]) * same);
      d += 'C' + [u[0] + u[2] * h1, u[1] + u[3] * h1, v[0] - v[2] * h2, v[1] - v[3] * h2, v[0], v[1]].map(function (q) { return q.toFixed(1); }).join(' ');
    }
    line.setAttribute('d', d); line.setAttribute('stroke-width', width);
    var part = L ? cur / L : 0;
    L = line.getTotalLength(); cur = part * L;
    reach = []; var far = 0;
    for (var len = 0; len <= L; len += STEP) { far = Math.max(far, line.getPointAtLength(len).y); reach.push(far); }
    endY = far;
    line.style.strokeDasharray = L + ' ' + (L + 50);
    // white on dark sections, slate on light ones
    while (grad.firstChild) grad.removeChild(grad.firstChild);
    grad.setAttribute('y2', H);
    zones = secs.map(function (s, k) { return { b: B[k].b, dark: dark(s) }; });
    zones.forEach(function (z, k) {
      var c = z.dark ? '#fff' : '#6F8791';
      el('stop', { offset: k ? zones[k - 1].b / H : 0, 'stop-color': c }, grad); el('stop', { offset: z.b / H, 'stop-color': c }, grad);
    });
    [tail, head].forEach(function (c) { c.setAttribute('r', dot); });
    place(tail, line.getPointAtLength(0));
    aim(); paint();
  }
  function place(c, p) {
    c.setAttribute('cx', p.x); c.setAttribute('cy', p.y);
    var z = zones.filter(function (q) { return p.y < q.b; })[0] || zones[zones.length - 1];
    c.setAttribute('fill', z.dark ? '#A9CADB' : '#B57A72'); c.setAttribute('stroke', '#fff');
  }
  function aim() {
    if (still) { want = cur = L; return; }
    var max = document.documentElement.scrollHeight - innerHeight, y = scrollY;
    var f = y + innerHeight * 0.68 - (main.getBoundingClientRect().top + y);
    var k = max > 0 ? Math.min(1, Math.max(0, (y / max - 0.86) / 0.13)) : 1; // make sure it arrives before the page ends
    f = Math.max(f, f + (endY + 1 - f) * k);
    var lo = 0, hi = reach.length;
    while (lo < hi) { var m = (lo + hi) >> 1; if (reach[m] <= f) lo = m + 1; else hi = m; }
    want = lo >= reach.length ? L : Math.max(0, lo - 1) * STEP;
  }
  function paint() {
    line.style.strokeDashoffset = L - cur;
    if (L) place(head, line.getPointAtLength(cur));
  }
  function tick(now) {
    var dt = Math.min(50, now - last || 16); last = now;
    cur += (want - cur) * (1 - Math.exp(-dt / 260));
    if (Math.abs(want - cur) < 0.6) { cur = want; raf = 0; } else raf = requestAnimationFrame(tick);
    paint();
  }
  function go() { aim(); if (!raf && cur !== want) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  var wait;
  new ResizeObserver(function () { clearTimeout(wait); wait = setTimeout(function () { build(); go(); }, L ? 90 : 0); }).observe(main);
  addEventListener('scroll', go, { passive: true });
})();

// Homepage: the language in the title and the sentence beside the European photo change together.
(function () {
  var sets = Array.prototype.map.call(document.querySelectorAll('[data-swap]'), function (e) { return e.children; });
  if (!sets.length || matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return;
  var n = 0, t;
  new IntersectionObserver(function (es) {
    clearInterval(t);
    if (es[0].isIntersecting) t = setInterval(function () {
      sets.forEach(function (s) { s[n % s.length].className = ''; s[(n + 1) % s.length].className = 'on'; });
      n += 1;
    }, 2800);
  }, { threshold: 0.15 }).observe(document.getElementById('team'));
})();
