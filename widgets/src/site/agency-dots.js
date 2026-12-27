// Small dot animations in the page headers, in the style of the map on the homepage: a field of grey dots in which a
// picture lights up. One picture per page: services, how (dashboard), events (calendar), insights (light bulb), about (bridge).
// A picture is a function of a point (u, v) and the time in seconds. It gives back [colour, strength from 0 to 1] or nothing.
// It pauses when it is off screen, and stands still for people who asked for less motion.
(function () {
  var all = document.querySelectorAll('canvas[data-dots]'); if (!all.length) return;
  var W = 56, H = 32, GAP = 10, ROW = 8.66, BASE = [70, 93, 104], SKY = [129, 174, 196], CLAY = [217, 160, 151], WHITE = [255, 255, 255];
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function seg(u, v, a, b, c, d) { var x = c - a, y = d - b, k = Math.max(0, Math.min(1, ((u - a) * x + (v - b) * y) / (x * x + y * y))); return Math.hypot(u - a - x * k, v - b - y * k); } // distance to a line
  function frame(u, v, x, y, w, h, t) { return u >= x - t && u <= x + w + t && v >= y - t && v <= y + h + t && !(u > x + t && u < x + w - t && v > y + t && v < y + h - t); }

  // Six services, one after the other. Each block carries a simple sign.
  var SIGN = [
    function (u, v) { return u > 3 && u < 11 && (Math.abs(v - 3.2) < 0.5 || Math.abs(v - 6) < 0.5 || Math.abs(v - 8.8) < 0.5); },
    function (u, v) { return Math.hypot(u - 7, v - 4.2) < 1.9 || (v < 10.2 && Math.hypot((u - 7) / 1.25, v - 10.4) < 3.1); },
    function (u, v) { return frame(u, v, 3, 3, 8, 6, 0.5) || seg(u, v, 3, 3, 7, 6.6) < 0.55 || seg(u, v, 11, 3, 7, 6.6) < 0.55; },
    function (u, v) { return Math.abs(Math.hypot(u - 6.2, v - 5) - 2.7) < 0.55 || seg(u, v, 8.3, 7.1, 11, 9.8) < 0.65; },
    function (u, v) { var a = u - 4.2, b = v - 2; return a >= 0 && a <= b * 0.72 && a + b < 8.6; },
    function (u, v) { return [3.4, 7, 10.6].some(function (x, i) { return Math.hypot(u - x, v - (i === 1 ? 4 : 5.4)) < 1.2 || (v < 10 && Math.hypot(u - x, v - (i === 1 ? 8.8 : 9.8)) < 1.9); }); },
  ];
  var SCENE = {
    services: function (u, v, t) {
      for (var i = 0; i < 6; i += 1) {
        var x = 4 + (i % 3) * 17, y = 2.2 + Math.floor(i / 3) * 14.4, a = u - x, b = v - y;
        if (a < 0 || a > 14 || b < 0 || b > 12) continue;
        var d = ((t / 1.5 - i) % 6 + 6) % 6, on = ease(d / 0.25) * (1 - ease((d - 1) / 0.5));
        return SIGN[i](a, b) ? [WHITE, 0.5 + 0.5 * on] : on > 0.02 ? [CLAY, 0.42 + 0.58 * on] : [SKY, 0.42];
      }
    },
    // The dashboard: menu on the left, a line of progress, and bars that grow.
    how: function (u, v, t) {
      if (frame(u, v, 5, 2.5, 46, 26, 0.45)) return [SKY, 0.9];
      if (u > 5 && u < 51 && v > 2.5 && v < 28.5) {
        if (Math.abs(u - 15) < 0.5) return [SKY, 0.55];
        var c = t % 7;
        for (var i = 0; i < 4; i += 1) if (u > 7 && u < 13 && Math.abs(v - 7 - i * 4) < 0.5) return [i === Math.floor(c / 1.75) ? CLAY : SKY, i === Math.floor(c / 1.75) ? 1 : 0.5];
        if (u > 18 && u < 48 && Math.abs(v - 7) < 0.9) return u - 18 < 30 * ease(c / 5) ? [CLAY, 1] : [SKY, 0.3];
        var out = 1 - ease((c - 6.3) / 0.7);
        for (var k = 0; k < 6; k += 1) if (Math.abs(u - 20.5 - k * 5) < 1.6) { var h = [4, 5.5, 7.5, 9, 11.5, 14][k] * ease((c - 0.4 - k * 0.35) / 1.1) * out; if (v > 26 - h && v < 26.2) return [k === 5 ? WHITE : SKY, 1]; }
      }
    },
    // A calendar: the days pass, then one of them is marked.
    events: function (u, v, t) {
      if (seg(u, v, 19, 1, 19, 5) < 0.7 || seg(u, v, 37, 1, 37, 5) < 0.7) return [WHITE, 1];
      if (frame(u, v, 11, 3.5, 34, 26, 0.45)) return [SKY, 0.9];
      if (u > 11 && u < 45 && v > 3.5 && v < 9) return [SKY, 0.75];
      var c = t % 7, now = c * 4.6;
      for (var i = 0; i < 24; i += 1) {
        var x = 15.5 + (i % 6) * 5, y = 12.4 + Math.floor(i / 6) * 4.6, d = Math.hypot(u - x, v - y);
        if (i === 15) { var p = ease((now - 16) / 2.5); if (d < 1.35 + 1.25 * p) return [p > 0 ? CLAY : SKY, p > 0 ? 0.4 + 0.6 * p : 0.35]; }
        else if (d < 1.35) return i < now ? [SKY, 0.95] : [SKY, 0.32];
      }
    },
    // A light bulb: light rises inside, then the rays go out.
    insights: function (u, v, t) {
      var c = t % 6, x = u - 28, y = v - 13, r = Math.hypot(x, y), lit = ease((c - 0.3) / 1.8) * (1 - ease((c - 5.2) / 0.8));
      var neck = Math.abs(x) < 4.2 && v > 20 && v < 23.2, body = r < 9.2 || (v > 13 && v < 23.2 && Math.abs(x) < 9.2 - (v - 13) * 0.62);
      if (body || neck) { if (Math.abs(x) < 4 && v > 22.4) return [SKY, 0.9]; if (r > 8.2 && v < 16) return [SKY, 0.95]; return v > 22 - 19 * lit ? [CLAY, 0.55 + 0.45 * lit] : [SKY, 0.3]; }
      if (Math.abs(x) < 3.6 && (Math.abs(v - 25) < 0.5 || Math.abs(v - 27) < 0.5)) return [SKY, 0.9];
      if (v < 21 && r > 11.2 && r < 17.5) { var a = Math.atan2(y, x) / (Math.PI / 6), off = Math.abs(a - Math.round(a)) * r * (Math.PI / 6); if (off < 0.62) { var w = lit * ease(1 - Math.abs(r - 11.5 - 5.5 * ((c * 0.7) % 1)) / 2.6); return w > 0.03 ? [WHITE, w] : null; } }
    },
    // A bridge built from both sides. Once it is closed, someone crosses it.
    about: function (u, v, t) {
      var c = t % 9, built = 28 * ease(c / 3.2) * (1 - ease((c - 8.3) / 0.7)), from = Math.min(u, 56 - u), wave = 26.5 + 0.7 * Math.sin(u * 0.55 + t * 1.6);
      if ((u < 6.5 || u > 49.5) && v > 18.6 && v < 30) return [u < 28 ? SKY : CLAY, 0.8];
      if (from <= built) {
        var tone = u < 28 ? SKY : CLAY, go = (c - 3.6) / 4.2 * 52 + 2;
        if (go > 2 && go < 54 && Math.hypot(u - go, v - 16.2) < 1.5) return [WHITE, 1];
        if (Math.abs(v - 19) < 0.95) return [tone, 1];
        var T = u < 28 ? 15 : 41; if (Math.abs(u - T) < 0.8 && v > 4.5 && v < 26) return [tone, 1];
        var top = u > 15 && u < 41 ? 5 + 11.5 * (1 - Math.pow((u - 28) / 13, 2)) : 5 + 13 * (15 - from) / 13;
        if (from > 2 && Math.abs(v - top) < 0.62) return [tone, 0.95];
        if (from > 3 && Math.round(u) % 3 === 0 && v > top && v < 18) return [tone, 0.45];
      }
      if (Math.abs(v - wave) < 0.5 || Math.abs(v - wave - 2.4) < 0.5) return [SKY, 0.4];
    },
  };

  all.forEach(function (cv) {
    var draw = SCENE[cv.getAttribute('data-dots')], g = cv.getContext('2d'), pts = [], t = 0, last = 0, raf = 0, k = cv.width / (W * GAP);
    for (var r = 0; r * ROW < H * GAP; r += 1) for (var c = 0; c <= W; c += 1) {
      var x = c * GAP + (r % 2 ? GAP / 2 : 0) + 2, y = r * ROW + 4; if (x > W * GAP - 3) continue;
      pts.push([x, y, Math.max(0, 1 - Math.pow(Math.hypot((x / GAP - W / 2) / (W / 2), (y / GAP - H / 2) / (H / 2)), 2.4)) * 0.62]);
    }
    function paint() {
      g.clearRect(0, 0, cv.width, cv.height);
      for (var i = 0; i < pts.length; i += 1) {
        var p = pts[i], s = draw(p[0] / GAP, p[1] / GAP, t), a = p[2], col = BASE, R = 2.5;
        if (s && s[1] > 0) { var m = s[1], q = s[0]; col = [BASE[0] + (q[0] - BASE[0]) * m, BASE[1] + (q[1] - BASE[1]) * m, BASE[2] + (q[2] - BASE[2]) * m]; a = Math.max(a, 0.35 + 0.65 * m); R = 2.5 + 0.7 * m; }
        if (a < 0.02) continue;
        g.fillStyle = 'rgba(' + (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + ',' + a.toFixed(2) + ')'; g.beginPath(); g.arc(p[0] * k, p[1] * k, R * k, 0, 6.2832); g.fill();
      }
    }
    function step(now) { raf = requestAnimationFrame(step); if (now - last < 32) return; t += Math.min(0.1, (now - last) / 1000); last = now; paint(); }
    if (still || !window.IntersectionObserver) { t = 5; paint(); return; }
    paint();
    new IntersectionObserver(function (es) { cancelAnimationFrame(raf); if (es[es.length - 1].isIntersecting) { last = performance.now(); raf = requestAnimationFrame(step); } }).observe(cv);
  });
})();
