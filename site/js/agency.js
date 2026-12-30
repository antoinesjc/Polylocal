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
// Free market audit form: one step at a time, checked before going on, then sent to /api/audit.
document.querySelectorAll('form[data-audit]').forEach(function (f) {
  var $ = function (s) { return f.querySelector(s); }, all = function (s, r) { return Array.prototype.slice.call((r || f).querySelectorAll(s)); };
  var steps = all('[data-step]'), bars = all('.a-bar i'), back = $('[data-back]'), next = $('[data-next]'), send = $('[type="submit"]'), out = $('.a-note'), at = 0;
  function show(n, move) {
    at = n;
    steps.forEach(function (s, i) { s.hidden = i !== n; });
    bars.forEach(function (b, i) { b.className = i <= n ? 'on' : ''; });
    back.hidden = n === 0; next.hidden = n === steps.length - 1; send.hidden = !next.hidden; out.textContent = '';
    if (!move) return;
    steps[n].focus({ preventScroll: true });
    if (f.getBoundingClientRect().top < 80) window.scrollBy({ top: f.getBoundingClientRect().top - 96, behavior: 'auto' });
  }
  function filled(q) {
    var i = q.querySelector('input:not([type="radio"]):not([type="checkbox"]),textarea');
    return i ? !!i.value.trim() && i.checkValidity() : !!q.querySelector('input:checked');
  }
  function mark(q, good) { q.classList.toggle('bad', !good); q.querySelector('.q-err').hidden = good; all('input,textarea', q).forEach(function (i) { if (good) i.removeAttribute('aria-invalid'); else i.setAttribute('aria-invalid', 'true'); }); }
  function check() {
    var bad = all('[data-need]', steps[at]).filter(function (q) { var good = filled(q); mark(q, good); return !good; });
    if (bad[0]) bad[0].querySelector('input,textarea').focus();
    return !bad.length;
  }
  function changed(e) { // an error goes away once it is fixed; "not sure" and a real choice exclude each other
    var i = e.target, q = i.closest('.q');
    if (i.hasAttribute('data-list') && i.checked) all('input', q).forEach(function (o) { if (o !== i && (o.value === 'unsure') !== (i.value === 'unsure')) o.checked = false; });
    if (q && q.classList.contains('bad') && filled(q)) mark(q, true);
  }
  f.addEventListener('input', changed); f.addEventListener('change', changed);
  next.addEventListener('click', function () { if (check()) show(at + 1, true); });
  back.addEventListener('click', function () { show(at - 1, true); });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!check()) return;
    if (at < steps.length - 1) { show(at + 1, true); return; } // Enter in a text field
    var d = { lang: document.documentElement.lang, page: location.pathname };
    all('input,textarea').forEach(function (i) {
      if (i.hasAttribute('data-list')) { d[i.name] = d[i.name] || []; if (i.checked) d[i.name].push(i.value); }
      else if (i.type !== 'radio' || i.checked) d[i.name] = i.value;
    });
    send.disabled = true; out.textContent = '';
    fetch('/api/audit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) }).then(function (r) {
      if (!r.ok) throw r.status;
      all('.a-bar,[data-step],.a-nav,.a-note,.fine').forEach(function (x) { x.hidden = true; });
      var ok = $('.a-done'); ok.hidden = false; ok.focus();
    }).catch(function (s) { send.disabled = false; out.textContent = f.getAttribute(s === 429 ? 'data-slow' : 'data-fail'); });
  });
  f.classList.add('js'); show(0);
});
// How we work: the three screens of the dashboard.
document.querySelectorAll('[data-tabs]').forEach(function (box) {
  var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]')), views = Array.prototype.slice.call(box.querySelectorAll('[role="tabpanel"]'));
  function show(n, focus) { tabs.forEach(function (t, i) { t.setAttribute('aria-selected', String(i === n)); t.tabIndex = i === n ? 0 : -1; views[i].hidden = i !== n; }); if (focus) tabs[n].focus(); }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { show(i); });
    t.addEventListener('keydown', function (e) { var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show((i + d + tabs.length) % tabs.length, true); } });
  });
});
// Forms for a training (/api/training), a place at an event (/api/reserve), a message (/api/contact) and freelancers (/api/freelance).
document.addEventListener('submit', function (e) {
  var f = e.target; if (!f.matches || !f.matches('form[data-enq]')) return;
  e.preventDefault();
  var msg = JSON.parse(f.getAttribute('data-msg')), out = f.querySelector('.x-note'), btn = f.querySelector('[type="submit"]'), bad = [];
  f.querySelectorAll('label:not(.x-chk)').forEach(function (l) {
    var i = l.querySelector('input,select,textarea'), em = l.querySelector('em'), empty = l.hasAttribute('data-need') && !i.value.trim(), wrong = !empty && !i.checkValidity();
    em.hidden = !empty && !wrong; em.textContent = empty ? msg.need : wrong ? i.getAttribute('data-bad') || msg.bad : ''; l.classList.toggle('bad', empty || wrong);
    if (empty || wrong) { i.setAttribute('aria-invalid', 'true'); bad.push(i); } else i.removeAttribute('aria-invalid');
  });
  f.querySelectorAll('fieldset[data-list]').forEach(function (g) { // at least one box
    var none = !g.querySelector(':checked'), em = g.querySelector('em'); em.hidden = !none; em.textContent = none ? msg.one : '';
    if (none) { var a = g.querySelector('input'); bad.push(a); bad.sort(function (x, y) { return x.compareDocumentPosition(y) & 4 ? -1 : 1; }); }
  });
  out.textContent = ''; if (bad[0]) { bad[0].focus(); return; }
  var d = { lang: document.documentElement.lang, event: f.getAttribute('data-event') || undefined };
  f.querySelectorAll('input[name],select,textarea').forEach(function (i) { d[i.name] = i.type === 'checkbox' ? i.checked : i.value; });
  f.querySelectorAll('fieldset[data-list]').forEach(function (g) { d[g.getAttribute('data-list')] = Array.prototype.map.call(g.querySelectorAll(':checked'), function (i) { return i.value; }); });
  btn.disabled = true;
  if (f.getAttribute('data-enq') === 'ticket') { f.dispatchEvent(new CustomEvent('ticket', { bubbles: true, detail: { d: d, btn: btn, out: out, msg: msg } })); return; }
  fetch('/api/' + f.getAttribute('data-enq'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) }).then(function (r) {
    if (!r.ok) throw r.status;
    f.textContent = ''; f.classList.add('sent'); var p = document.createElement('p'); p.className = 'x-ok'; p.tabIndex = -1; p.textContent = msg.done; f.appendChild(p); p.focus();
  }).catch(function (s) { btn.disabled = false; out.textContent = s === 409 ? msg.full : s === 429 ? msg.slow : msg.fail; });
});
// Buying a ticket: a window with three steps (who, pay, done). The form for the card comes from Stripe and is loaded only when someone gets to it.
var cash = function (p) { return ({ TWD: 'NT$', EUR: '€', USD: 'US$' }[p.cur] || p.cur + ' ') + (p.amount / 100).toLocaleString('en-US', { minimumFractionDigits: p.amount % 100 ? 2 : 0, maximumFractionDigits: 2 }); };
// The box people can tick, when an event has one.
function addAsk(form, text) { if (!text) return; var l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span'), e = document.createElement('em'); l.className = 'full x-tick'; i.type = 'checkbox'; i.name = 'ask'; s.textContent = text; e.hidden = true; l.append(i, s, e); form.querySelector('.trap').before(l); }
var payFor = (function () {
  var box = document.querySelector('dialog.x-pay'); if (!box) return function () {};
  var P = JSON.parse(box.getAttribute('data-p')), $ = function (s) { return box.querySelector(s); }, blank = $('.x-step').innerHTML, view = null, order = '', ev = null, lib = null, turn = 0;
  function stripe() { // always from Stripe itself, as its rules ask
    lib = lib || new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'https://js.stripe.com/basil/stripe.js'; s.onload = function () { ok(window.Stripe); }; s.onerror = function () { lib = null; s.remove(); no(new Error('stripe')); }; document.head.appendChild(s); });
    return lib;
  }
  function clear() { if (view) { view.destroy(); view = null; } $('.x-stripe').textContent = ''; $('.x-stripe').hidden = true; $('.x-end').textContent = ''; }
  function end(title, text) { clear(); var e = $('.x-end'); if (title) { var h = document.createElement('h3'); h.textContent = title; e.appendChild(h); } var p = document.createElement('p'); p.textContent = text; e.appendChild(p); $('.x-sum').hidden = $('.x-rule').hidden = true; e.focus(); }
  function release() { if (!order) return; fetch('/api/ticket/state', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ order: order }) }).catch(function () {}); order = ''; }
  function paid(key, tries) { // Stripe says it is done; the ticket is there as soon as our server has checked it
    fetch('/api/ticket/state?order=' + key, { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (j) {
      if (j.state === 'paid') end(P.ok, P.okP); else if (tries) setTimeout(function () { paid(key, tries - 1); }, 1500); else end('', P.late);
    });
  }
  box.addEventListener('ticket', function (e) {
    var x = e.detail, my = turn, fail = function (t) { x.btn.disabled = false; x.out.textContent = t; };
    x.d.event = ev.id; x.out.textContent = P.wait;
    Promise.all([stripe(), fetch('/api/ticket', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(x.d) }).then(function (r) { if (!r.ok) throw r.status; return r.json(); })]).then(function (a) {
      order = a[1].order; if (my !== turn) { release(); return; } // closed in the meantime
      return a[0](a[1].key).initEmbeddedCheckout({ clientSecret: a[1].secret, onComplete: function () { var k = order; order = ''; end('', P.busy); paid(k, 12); } }).then(function (c) {
        if (my !== turn) { c.destroy(); return; }
        view = c; $('.x-step').hidden = true; $('.x-stripe').hidden = false; c.mount($('.x-stripe')); box.scrollTop = 0;
      });
    }).catch(function (s) { release(); if (my === turn) fail(s === 409 ? x.msg.full : s === 410 ? P.have : s === 429 ? x.msg.slow : s === 503 ? P.closed : x.msg.fail); });
  });
  $('.x-shut').addEventListener('click', function () { box.close(); });
  box.addEventListener('close', function () { turn += 1; clear(); release(); document.documentElement.classList.remove('x-still'); });
  return function (v, facts, bird, note) {
    clear(); ev = v; turn += 1; $('.x-step').innerHTML = blank; $('.x-step').hidden = $('.x-sum').hidden = $('.x-rule').hidden = false;
    $('h2').textContent = v.title; $('.x-facts').textContent = facts.filter(Boolean).join(document.documentElement.lang === 'en' ? ', ' : '，'); $('.x-sum').textContent = cash(v.ticket); if (bird) { var sm = document.createElement('small'); sm.textContent = bird; $('.x-sum').appendChild(sm); } addAsk($('form'), v.ask); $('.x-rule').textContent = (note ? note + ' ' : '') + P.rule[v.ticket.refund] + ' ' + P.seller;
    box.showModal(); document.documentElement.classList.add('x-still');
    if (v.ticket.open) $('input[name="name"]').focus(); else { $('.x-step').hidden = true; end('', P.closed); }
  };
})();
// Next dates on the events page.
document.querySelectorAll('[data-events]').forEach(function (box) {
  var t = JSON.parse(box.getAttribute('data-t')), lang = document.documentElement.lang, tpl = box.parentNode.querySelector('template');
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  var one = new URLSearchParams(location.search).get('event') || ''; // an event that only people with the link can see
  fetch('/api/events?lang=' + encodeURIComponent(lang) + (one ? '&event=' + encodeURIComponent(one) : '')).then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (j) {
    box.textContent = '';
    if (!j.events.length) { box.hidden = true; box.parentNode.querySelector('.x-none').hidden = false; return; }
    j.events.forEach(function (v) {
      var a = el('article', 'x-ev'), when = el('div', 'x-when'), mid = el('div'), side = el('div'), day = new Date(v.date + 'T12:00:00'), hours = v.starts + (v.starts && v.ends ? '–' + v.ends : '');
      var say = function (s) { var L = v.ticket.later; return s.replace('{a}', cash(v.ticket)).replace('{b}', cash({ amount: L.amount, cur: v.ticket.cur })).replace('{d}', new Date(L.to + 'T12:00:00').toLocaleDateString(lang === 'en' ? 'en-GB' : lang, { day: 'numeric', month: 'long' })); };
      when.appendChild(el('b', '', String(day.getDate()))); when.appendChild(el('span', '', lang === 'en' ? day.toLocaleDateString('en-GB', { weekday: 'long' }) + ', ' + day.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : day.toLocaleDateString(lang, { month: 'long', year: 'numeric', weekday: 'long' })));
      mid.appendChild(el('span', 'x-kind', t[v.kind])); var h3 = el('h3'), ha = el('a', '', v.title); ha.href = v.url; h3.appendChild(ha); mid.appendChild(h3);
      mid.appendChild(el('p', 'x-facts', [hours, v.place, t[v.speak], v.ticket ? (v.ticket.later ? say(t.until) : cash(v.ticket)) : v.price || t.free].filter(Boolean).join(lang === 'en' ? ', ' : '，')));
      if (v.speak === 'es') { var ln = el('p', 'x-lang'); t.esN.forEach(function (s) { ln.appendChild(el('span', '', s)); }); mid.appendChild(ln); }
      if (v.text) mid.appendChild(el('p', '', v.text.split('\n\n')[0])); // the rest is on the page of the event
      if (v.poster) { var im = el('img', 'x-poster'); im.alt = t.alt + v.title; im.loading = 'lazy'; im.src = '/api/poster/' + v.id + '?v=' + v.poster; a.classList.add('has-p'); var ia = el('a', 'x-pic'); ia.href = v.url; ia.tabIndex = -1; ia.setAttribute('aria-hidden', 'true'); ia.appendChild(im); a.appendChild(ia); }
      if (v.full) side.appendChild(el('p', 'x-full', t.full));
      else if (v.ticket) { var k = el('button', 'b b-ink', t.buy); k.type = 'button'; k.setAttribute('aria-haspopup', 'dialog'); k.addEventListener('click', function () { payFor(v, [day.toLocaleDateString(lang === 'en' ? 'en-GB' : lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), hours, v.place], v.ticket.later && say(t.bird), v.speak === 'es' && t.esN[0]); }); side.appendChild(k); }
      else if (v.link) { var x = el('a', 'b b-ink', t.out); x.href = v.link; x.rel = 'noopener'; x.target = '_blank'; side.appendChild(x); }
      else {
        var b = el('button', 'b b-ink', t.go); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); side.appendChild(b);
        b.addEventListener('click', function () {
          var f = a.querySelector('form'); if (f) { f.hidden = !f.hidden; b.setAttribute('aria-expanded', String(!f.hidden)); return; }
          f = tpl.content.firstElementChild.cloneNode(true); f.setAttribute('data-event', v.id); addAsk(f, v.ask); a.appendChild(f); b.setAttribute('aria-expanded', 'true'); f.querySelector('input').focus();
        });
      }
      var see = el('a', 'x-see', t.see); see.href = v.url; see.setAttribute('aria-label', t.see + ': ' + v.title); side.appendChild(see); side.className = 'x-do';
      a.appendChild(when); a.appendChild(mid); a.appendChild(side); box.appendChild(a);
    });
  }).catch(function () { box.textContent = ''; box.appendChild(el('p', '', box.getAttribute('data-fail'))); });
});
// The page of one event: the button opens the window for tickets, or the free form under the poster.
document.querySelectorAll('[data-one]').forEach(function (page) {
  var v = JSON.parse(page.getAttribute('data-one')), go = page.querySelector('[data-go]'), hold = document.querySelector('[data-hold]'), t = JSON.parse(hold.getAttribute('data-t')), lang = document.documentElement.lang;
  if (!go) return;
  function when(d, o) { return new Date(d + 'T12:00:00').toLocaleDateString(lang === 'en' ? 'en-GB' : lang, o); }
  if (v.ticket) { go.setAttribute('aria-haspopup', 'dialog'); go.addEventListener('click', function () { payFor(v, [when(v.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), v.starts + (v.starts && v.ends ? '–' + v.ends : ''), v.place], v.ticket.later && t.bird.replace('{d}', when(v.ticket.later.to, { day: 'numeric', month: 'long' })), v.speak === 'es' && t.esN[0]); }); return; }
  go.setAttribute('aria-expanded', 'false');
  go.addEventListener('click', function () { var f = hold.querySelector('template').content.firstElementChild.cloneNode(true); f.setAttribute('data-event', v.id); addAsk(f, v.ask); go.replaceWith(f); f.querySelector('input').focus(); });
});

// Small dot animations in the page headers, in the style of the map on the homepage: a field of grey dots in which a
// picture lights up. One picture per page: services, how (dashboard), events (calendar), insights (light bulb).
// The About page has a map instead: see the second part of this file.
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

// About page: a path of dots over the map joins Europe and Asia. Both sides build it at the same time and meet in the middle.
// Then it stays, and soft light walks along it in both directions. Nothing flies and nothing hits: an earlier version with
// messages shooting from Asia to Europe looked like missiles (Antoine, 27 Dec 2026). Never bring back arcs, trails or flashes here.
(function () {
  var cv = document.querySelector('canvas[data-flow]'); if (!cv) return;
  var g = cv.getContext('2d'), k = cv.width / 1200, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SKY = [129, 174, 196], CLAY = [217, 160, 151], A = [168.5, 181.4], B = [1026.8, 417.8], C1 = [430, 400], C2 = [690, 150], path = [], dots = [], len = 0, i;
  function mix(a, b, m) { return [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m, a[2] + (b[2] - a[2]) * m]; }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  for (i = 0; i <= 240; i += 1) {
    var u = i / 240, v = 1 - u, p = [0, 1].map(function (n) { return v * v * v * A[n] + 3 * v * v * u * C1[n] + 3 * v * u * u * C2[n] + u * u * u * B[n]; });
    if (i) len += Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]); path.push([p[0], p[1], len]);
  }
  // The dots of the path sit on the same grid as the map. Each keeps its place along the path (0 to 1) and its side (-1 to 1).
  for (var r = 0; r * 7.3 < 688; r += 1) for (var c = 0; c < 143; c += 1) {
    var x = 4 + c * 8.4 + (r % 2 ? 4.2 : 0), y = 4 + r * 7.3, best = 1e9, at = 0, side = 0;
    for (i = 1; i <= 240; i += 1) { var h = Math.hypot(x - path[i][0], y - path[i][1]); if (h < best) { best = h; at = path[i][2] / len; side = (path[i][0] - path[i - 1][0]) * (y - path[i][1]) - (path[i][1] - path[i - 1][1]) * (x - path[i][0]); } }
    if (best < 21) dots.push([x, y, at, side < 0 ? -1 : 1, 1 - best / 21]);
  }
  function wave(z) { z = ((z % 1) + 1) % 1; return Math.pow(0.5 + 0.5 * Math.cos((z - 0.5) * 6.2832), 1.5); }
  function paint(t) {
    g.clearRect(0, 0, cv.width, cv.height);
    var built = 0.53 * ease(t / 4.5), lit = ease((t - 4) / 2);
    dots.forEach(function (d) {
      var from = Math.min(d[2], 1 - d[2]), on = ease((built - from) / 0.03); if (on <= 0) return;
      // one half of the path carries light to the east, the other half to the west
      var w = lit * wave(d[2] * 2 - d[3] * t * 0.09), col = mix(mix(SKY, CLAY, ease((d[2] - 0.12) / 0.76)), [255, 255, 255], 0.4 + 0.3 * w);
      g.fillStyle = 'rgba(' + (col[0] | 0) + ',' + (col[1] | 0) + ',' + (col[2] | 0) + ',' + (on * (0.8 + 0.2 * w)).toFixed(2) + ')';
      g.beginPath(); g.arc(d[0] * k, d[1] * k, (2.4 + 1.5 * d[4] + 0.3 * w) * on * k, 0, 6.2832); g.fill();
    });
    [A, B].forEach(function (e) { // the two ends
      g.fillStyle = '#17222A'; g.beginPath(); g.arc(e[0] * k, e[1] * k, 15 * k, 0, 6.2832); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(e[0] * k, e[1] * k, 9 * k, 0, 6.2832); g.fill();
    });
  }
  if (still || !window.IntersectionObserver) { paint(9); return; }
  var t = 0, last = 0, raf = 0; paint(0);
  function step(now) { raf = requestAnimationFrame(step); if (now - last < 28) return; t += Math.min(0.1, (now - last) / 1000); last = now; paint(t); }
  new IntersectionObserver(function (es) { cancelAnimationFrame(raf); if (es[es.length - 1].isIntersecting) { last = performance.now(); raf = requestAnimationFrame(step); } }).observe(cv);
})();

// Starts the infographics in the articles when they come into view (agency-figures.js).
(function () {
  var figs = document.querySelectorAll('[data-fig]'); if (!figs.length || !window.IntersectionObserver) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  figs.forEach(function (f) {
    var kind = f.getAttribute('data-fig'), timer = 0, stopped = false;
    var tabs = [].slice.call(f.querySelectorAll('button[data-g]')), steps = [].slice.call(f.querySelectorAll('.fig-steps li')), n = 0;
    function region(k) {
      tabs.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-g') === k)); });
      f.querySelectorAll('path.g').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-g') === k); });
      n = tabs.findIndex(function (b) { return b.getAttribute('data-g') === k; });
    }
    function step(k) { n = k; steps.forEach(function (li, i) { li.className = i === k ? 'on' : i < k ? 'was' : ''; }); f.querySelectorAll('circle[data-o]').forEach(function (c) { c.classList.toggle('off', +c.getAttribute('data-o') <= k); }); f.classList.toggle('end', k === 5); }
    if (kind === 'groups' || kind === 'ages') {
      region(tabs[0].getAttribute('data-g'));
      tabs.forEach(function (b) { b.addEventListener('click', function () { stopped = true; clearInterval(timer); region(b.getAttribute('data-g')); }); });
    }
    if (still) return;
    if (kind === 'filter') step(0);
    f.classList.add('wait');
    new IntersectionObserver(function (es) {
      clearInterval(timer);
      if (!es[es.length - 1].isIntersecting) return;
      f.classList.add('go');
      if (stopped) return;
      if (kind === 'groups' || kind === 'ages') timer = setInterval(function () { region(tabs[(n + 1) % tabs.length].getAttribute('data-g')); }, 2200);
      if (kind === 'filter') { var hold = 0; timer = setInterval(function () { if (n === 5 && hold < 3) { hold += 1; return; } hold = 0; step((n + 1) % 6); }, 1300); }
    }, { threshold: 0.35 }).observe(f);
  });
})();

// Recordings play only while they are on screen; website pictures change by themselves until someone chooses one.
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still && window.IntersectionObserver) document.querySelectorAll('video[data-play]').forEach(function (v) {
    v.muted = true;
    new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }, { threshold: 0.2 }).observe(v);
  });
  document.querySelectorAll('[data-shots]').forEach(function (box) {
    var tabs = [].slice.call(box.querySelectorAll('[role=tab]')), views = [].slice.call(box.querySelectorAll('[role=tabpanel]')), n = 0, timer = 0, chosen = false;
    function show(k, focus) { n = k; tabs.forEach(function (t, i) { t.setAttribute('aria-selected', String(i === k)); t.tabIndex = i === k ? 0 : -1; }); views.forEach(function (p, i) { p.classList.toggle('on', i === k); }); if (focus) tabs[k].focus(); }
    function stop() { chosen = true; clearInterval(timer); }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { stop(); show(i); });
      t.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); stop(); show((i + d + tabs.length) % tabs.length, true); } });
    });
    if (still || !window.IntersectionObserver) return;
    new IntersectionObserver(function (es) { clearInterval(timer); if (es[es.length - 1].isIntersecting && !chosen) timer = setInterval(function () { show((n + 1) % tabs.length); }, 3800); }, { threshold: 0.4 }).observe(box);
  });
})();

// The travelling line: one line that flows down the page as the visitor scrolls, as in the Polylocal posts.
// It is drawn above the section backgrounds and behind the content. It comes in from the edge of the page,
// wanders down the side margins, swings across in waves and loops through the empty space between sections,
// goes round the photos marked data-orbit, and ends at the form or button that closes the page.
// On narrow screens it leaves the page at one edge and comes back.
//
// 1. route()  collects a rough route as many small points   2. soften() melts every corner into a flowing curve
// 3. the curve is drawn in short pieces, so only the piece at the tip is redrawn while scrolling
// 4. the shooting star at the tip follows the scroll position on a soft spring, so it speeds up and slows down gradually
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
  var ink = el('g', { stroke: 'url(#trail-ink)' }, svg);
  // Shooting star, matte: see-through layers of one clay colour, each shorter than the one below, so the line
  // turns gradually from its own colour into a solid clay head. No glow and no highlight (Antoine, 27 Dec 2026).
  var star = [];
  for (var n = 0; n < 9; n += 1) star.push({ e: el('path', { style: 'stroke:none;fill:rgba(181,115,103,.36)' }, svg), len: 1 - 0.8 * n / 8, wide: 1 });
  var bold = 17, tailNow = 0;
  main.insertBefore(svg, main.firstChild);

  var STEP = 8, PIECE = 50, GRID = 16; // px between points, points per piece, px between scroll samples
  var pts = [], L = 0, pieces = [], ahead = [], zones = [], endY = 0;
  var cur = 0, want = 0, speed = 0, raf = 0, last = 0, shown = -1, ready = false;

  function dark(sec) {
    var c = getComputedStyle(sec), m = /rgba?\((\d+), (\d+), (\d+)/.exec(c.backgroundImage !== 'none' ? c.backgroundImage : c.backgroundColor);
    return !!m && (m[1] * 0.3 + m[2] * 0.59 + m[3] * 0.11) < 140;
  }
  function pad(e, side) { return e ? parseFloat(getComputedStyle(e)['padding' + side]) || 0 : 0; }

  // Gaussian blur of a list of numbers; the ends are held.
  function blur(a, s) {
    var n = Math.ceil(s * 3), w = [], sum = 0, i, j, out = new Array(a.length);
    for (j = -n; j <= n; j += 1) { w.push(Math.exp(-j * j / (2 * s * s))); sum += w[j + n]; }
    for (i = 0; i < a.length; i += 1) { var t = 0; for (j = -n; j <= n; j += 1) t += a[Math.max(0, Math.min(a.length - 1, i + j))] * w[j + n]; out[i] = t / sum; }
    return out;
  }
  function even(p, step) { // same curve, points at equal distances
    var out = [p[0]], left = step;
    for (var i = 1; i < p.length; i += 1) {
      var a = p[i - 1], b = p[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), at = left;
      while (at <= d) { var u = at / d; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]); at += step; }
      left = at - d;
    }
    return out;
  }
  // Every point is averaged with its neighbours. The third value says how far: wide on the open stretches, so waves
  // and corners become one sweep without small bends; narrow in curls and round the photos, which keep their shape.
  function soften(p) {
    p = even(p, STEP);
    var s = blur(p.map(function (q) { return q[2]; }), 90 / STEP), end = p.length - 1;
    var out = p.map(function (q, i) {
      var sd = Math.min(s[i], (end - i) * STEP / 2.2 + 1) / STEP, n = Math.ceil(sd * 3), sum = 0, x = 0, y = 0;
      for (var j = -n; j <= n; j += 1) { var k = Math.max(0, Math.min(end, i + j)), w = Math.exp(-j * j / (2 * sd * sd)); sum += w; x += p[k][0] * w; y += p[k][1] * w; }
      return [x / sum, y / sum, 0];
    });
    var x2 = blur(out.map(function (q) { return q[0]; }), 2.5), y2 = blur(out.map(function (q) { return q[1]; }), 2.5);
    return even(x2.map(function (v, i) { return [v, y2[i], 0]; }), STEP);
  }

  // Where text and buttons sit on the open page. Text on a card or photo is left out: the line runs behind those.
  function words(o) {
    var out = [];
    main.querySelectorAll('h1,h2,h3,p,li,dt,dd,summary,.b,button,a.x-more,.x-meta,.x-guide>span').forEach(function (e) {
      if (!e.offsetParent || e.closest(o.width < 760 ? '.trail,.trap,.s-line' : '.trail,.trap') || (e.closest('details:not([open])') && !e.closest('summary'))) return;
      var solid = e.matches('.b,button');
      for (var c = e; !solid && c && c !== main && !/^(SECTION|ARTICLE)$/.test(c.tagName); c = c.parentElement) if (!/, 0\)$|transparent/.test(getComputedStyle(c).backgroundColor)) return;
      var g = document.createRange(); g.selectNodeContents(e);
      var r = (solid ? e : g).getBoundingClientRect();
      if (r.width > 1 && r.height > 1) out.push([r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top]);
    });
    return out;
  }
  // Moves the line away from text and buttons it comes too close to. The push is spread over the neighbouring points, so it stays one smooth curve.
  function avoid(p, rects, room) {
    for (var k = 0; k < 14; k += 1) {
      var mx = [], my = [], hit = false;
      p.forEach(function (q, i) {
        mx[i] = 0; my[i] = 0;
        rects.forEach(function (r) {
          if (q[1] < r[1] - room || q[1] > r[3] + room || q[0] < r[0] - room || q[0] > r[2] + room) return;
          var x = Math.max(r[0], Math.min(r[2], q[0])), y = Math.max(r[1], Math.min(r[3], q[1])), vx = q[0] - x, vy = q[1] - y, d = Math.hypot(vx, vy);
          if (d >= room) return;
          hit = true;
          if (d > 0.5) { mx[i] += vx / d * (room - d); my[i] += vy / d * (room - d); return; }
          var e = [q[0] - r[0], r[2] - q[0], q[1] - r[1], r[3] - q[1]], n = e.indexOf(Math.min.apply(null, e)), go = e[n] + room; // inside: out by the nearest side
          if (n === 0) mx[i] -= go; else if (n === 1) mx[i] += go; else if (n === 2) my[i] -= go; else my[i] += go;
        });
      });
      if (!hit) break;
      var sx = blur(mx, 13), sy = blur(my, 13), end = p.length - 1;
      p = p.map(function (q, i) { var w = Math.min(1, (end - i) / 20) * 1.7; return [q[0] + sx[i] * w, q[1] + sy[i] * w, 0]; });
    }
    if (!k) return p; // nothing was in the way
    var x2 = blur(p.map(function (q) { return q[0]; }), 2), y2 = blur(p.map(function (q) { return q[1]; }), 2);
    return even(x2.map(function (v, i) { return [v, y2[i], 0]; }), STEP);
  }

  function route(W, H, box) {
    var small = W < 760, margin = Math.max(0, (W - 1296) / 2) + 32, off = margin < 60;
    var side = { l: off ? -26 : margin * 0.42 }; side.r = W - side.l;
    var sway = off ? 0 : Math.min(86, margin * 0.36); // how far it wanders in the side margins
    var Q = [], x = 0, y = 0, dx = 0, dy = 1, turn = 0, roof = -1e4, WIDE = small ? 30 : 104, TIGHT = small ? 15 : 36, soft = WIDE;
    function put(px, py) { Q.push([px, py, soft]); x = px; y = py; }
    function to(px, py, ex, ey) { // curve to a point, arriving in direction (ex, ey)
      var vx = px - x, vy = py - y, k = Math.abs(dx * ex + dy * ey) > 0.9 ? 0.45 : 0.55;
      var h1 = Math.max(6, Math.abs(vx * dx + vy * dy) * k), h2 = Math.max(6, Math.abs(vx * ex + vy * ey) * k);
      var a = [x, y], b = [x + dx * h1, y + dy * h1], c = [px - ex * h2, py - ey * h2];
      for (var i = 1; i <= 40; i += 1) { var t = i / 40, u = 1 - t; put(u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * px, u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * py); }
      dx = ex; dy = ey;
    }
    function down(y2) { // wander down the margin
      var x0 = x, y0 = y, len = y2 - y0; if (len < 8) return;
      var n = Math.max(1, Math.round(len / 460)), A = sway * 1.3 * Math.min(1, len / 520), f = turn % 2 ? 1 : -1, N = Math.max(2, Math.ceil(len / 10)); turn += 1;
      for (var i = 1; i <= N; i += 1) {
        var t = i / N, e = Math.min(1, Math.sin(Math.PI * t) * 1.8);
        put(x0 + f * A * e * (0.95 * Math.sin(Math.PI * n * t) + 0.16 * Math.sin(Math.PI * (n * 1.63) * t + 0.6)), y0 + len * t);
      }
      dx = 0; dy = 1;
    }
    function swing(x2, y2, amp, loops) { // wander across the page
      var x0 = x, y0 = y, s = x2 > x0 ? 1 : -1, d = Math.abs(x2 - x0), n = small ? 1 : d < 800 ? 0.5 : d < 1500 ? 1 : 1.5, f = turn % 2 ? 1 : -1, N = Math.max(2, Math.ceil(d / 10)), line = [], i; turn += 1;
      if (loops && loops.length) f = Math.sin(2 * Math.PI * n * loops[0][0]) >= 0 ? 1 : -1; // so that the wave dips where the curl goes
      for (i = 0; i <= N; i += 1) {
        var t = i / N, e = Math.min(1, Math.sin(Math.PI * t) * 1.5), ease = t * t * (3 - 2 * t);
        line.push([x0 + (x2 - x0) * t, y0 + (y2 - y0) * ease + f * amp * e * (1 * Math.sin(2 * Math.PI * n * t) + 0.14 * Math.sin(2 * Math.PI * n * 1.7 * t + 1.1))]);
      }
      var spots = (loops || []).map(function (q) { // a loop starts where the wave is lowest, near the wanted spot
        var a = Math.floor(N * Math.max(0.12, q[0] - 0.2)), b = Math.ceil(N * Math.min(0.88, q[0] + 0.2)), best = a;
        for (var j = a; j <= b; j += 1) if (line[j][1] > line[best][1]) best = j;
        return [best, Math.min(q[1], (line[best][1] - roof) / 1.9)]; // stay below the content above
      }).filter(function (q) { return q[1] > (small ? 32 : 50); }); // a small curl would close into a knot
      for (i = 0; i <= N; i += 1) {
        var q = spots.filter(function (v) { return v[0] - Math.round(v[1] * 0.085) === i; })[0];
        if (!q) { put(line[i][0], line[i][1]); continue; }
        // a curl: the line keeps moving forward while it turns, so it crosses itself like handwriting
        var r = q[1], m = Math.round(r * 0.085) * 2;
        for (var a = 0; a <= 60; a += 1) {
          soft = TIGHT;
          var th = a / 60 * 2 * Math.PI, at = Math.min(N - 1.001, i + m * a / 60), k = Math.floor(at), u = at - k;
          put(line[k][0] + (line[k + 1][0] - line[k][0]) * u + s * r * Math.sin(th), line[k][1] + (line[k + 1][1] - line[k][1]) * u - r * 1.08 * (1 - Math.cos(th)));
        }
        i += m; soft = WIDE;
      }
      dx = s; dy = 0;
    }
    function cross(x2, yc, room, loops) { // from one margin to the other, through free space
      var s = x2 > x ? 1 : -1, d = Math.abs(x2 - x), c = Math.min(110, d / 3, Math.max(26, room * 0.5)), lean = Math.min(26, room * 0.1);
      roof = yc - room / 2 + (small ? 12 : 26);
      down(yc - lean - c); to(x + s * c, yc - lean, s, 0);
      swing(x2 - s * c, yc + lean, Math.min(small ? 24 : 78, room * 0.27), loops);
      to(x2, yc + lean + c, 0, 1);
    }

    var B = secs.map(box), n = 0, way0 = location.pathname.length; // a different curl on each page
    function flat(s) { return s.matches('.x-split'); }
    function gap(i) { // free space between section i and the next one
      var s = secs[i], next = secs[i + 1];
      var up = flat(s) ? 0 : pad(s.lastElementChild, 'Bottom');
      if (s.matches('.x-article')) up = pad(s.querySelector('.x-prose') || s.lastElementChild, 'Bottom');
      if (s.matches('.x-portal,.x-case,.x-mz')) up = 0;
      if (s.matches('.results')) up = small ? 70 : 100;
      if (s.matches('.hero')) up = small ? 16 : 76;
      if (up && !/, 0\)$|transparent/.test(getComputedStyle(s.lastElementChild).backgroundColor)) up = 0; // it would hide the line
      var dn = flat(next) ? 0 : pad(next.firstElementChild, 'Top');
      return { y: B[i].b + (dn - up) / 2, room: up + dn, up: up, dn: dn };
    }
    function curls(room, k) { // which loops fit, never the same twice in a row
      if (room < 150) return [];
      var r = Math.min(small ? 34 : 82, room * 0.31);
      return small ? [[0.5, r]] : [[[0.3, r]], [[0.66, r * 0.8]], [[0.42, r]], []][k % 4];
    }

    // It flows in from outside the page.
    if (secs[0].matches('.x-article')) {
      var ev = secs[0].matches('.x-event'), pt = secs[0].querySelector('.x-prose') || secs[0], c0 = box(secs[0].querySelector(ev ? 'header' : '.x-cover')), pr = box(pt);
      if (secs[0].matches('.x-guided') || (ev && pr.b - c0.b > 700)) { // articles: big waves in the free lane on the left, the boxes stand on the right
        var pl = pr.l + (parseFloat(getComputedStyle(secs[0].querySelector('.x-prose')).paddingLeft) || 0), lane = W >= 1100, mid = lane ? pl * 0.46 : side.l, amp = lane ? pl * 0.36 - 22 : 0, y5 = c0.b + (lane ? 210 : 90), end = pr.b - 150, len = end - y5, k5 = Math.max(1, Math.round(len / 560));
        put(-60, c0.b + 46); dx = 1; dy = 0; to(mid, y5, 0, 1);
        for (var q5 = 1, N5 = Math.ceil(len / 10); q5 <= N5; q5 += 1) { var t5 = q5 / N5, e5 = Math.min(1, t5 * k5 * 1.6, (1 - t5) * k5 * 1.6); put(mid + amp * e5 * (Math.sin(2 * Math.PI * k5 * t5) * (0.86 + 0.14 * Math.sin(t5 * 9)) + 0.14 * Math.sin(2 * Math.PI * k5 * 0.62 * t5 + 0.8)), y5 + len * t5); }
        dx = 0; dy = 1;
      } else {
      put(W + 60, c0.b - 30); dx = -1; dy = 0; to(side.r, c0.b + 110, 0, 1); }
    } else {
      var g0 = gap(0), svc = /\bc([1-5])\b/.exec(secs[0].className), way = secs[0].matches('.hero') ? 0 : svc ? (svc[1] % 2 ? 1 : 4) : secs[0].matches('.x-mz') ? 3 : secs[0].matches('.x-plain') ? 2 : 1;
      if (way === 0) { // across the space under the title, with a curl
        var y1 = B[0].b - g0.up * (secs[0].matches('.hero') ? 0.85 : 0.5) + (g0.up ? 0 : 24), y2 = B[0].b + (g0.dn ? g0.dn * 0.6 : -g0.up * 0.3), c1 = Math.min(110, W * 0.2, g0.room * 0.6);
        // Keep clear of the last thing in the opening section (buttons, map): the highest point of the wave stays below it.
        var amp0 = Math.min(small ? 18 : 62, g0.room * 0.23), low = Math.max.apply(null, Array.prototype.map.call(secs[0].querySelectorAll('.actions a,p,h1'), function (e) { return box(e).b; }));
        y1 = Math.max(y1, low + (small ? 22 : 44) + amp0 * 1.1); y2 = Math.max(y2, y1);
        put(-60, y1); dx = 1; dy = 0;
        swing(side.r - c1, y2, amp0, g0.room > 150 && !small ? [[0.7, Math.min(74, g0.room * 0.33)]] : []);
        to(side.r, y2 + c1, 0, 1);
      } else if (way === 3) { // from the right, into the left margin
        var y3 = B[0].b + g0.dn * 0.45, c3 = Math.min(90, W * 0.2);
        put(W + 60, y3 - 10); dx = -1; dy = 0; swing(side.l + c3, y3 + 6, Math.min(small ? 12 : 26, g0.dn * 0.2), []); to(side.l, y3 + c3, 0, 1);
      } else if (way === 4) { // from the left, above the next title, into the right margin
        var y4 = B[0].b + g0.dn * 0.4, c4 = Math.min(90, W * 0.2);
        put(-60, y4 - 6); dx = 1; dy = 0; swing(side.r - c4, y4, Math.min(small ? 12 : 24, g0.dn * 0.18), []); to(side.r, y4 + c4, 0, 1);
      } else { // from the top, down one of the margins
        put(way === 1 ? side.r : side.l, -80); dx = 0; dy = 1; down(B[0].b);
      }
    }
    for (var i = 0; i < secs.length; i += 1) {
      var s = secs[i], orbits = s.querySelectorAll('[data-orbit]'), rows = s.querySelectorAll('.x-row');
      if (orbits.length === 2) {
        var a = box(orbits[0]), b = box(orbits[1]), k = small ? 18 : 36, ra = a.w / 2 + k, rb = b.w / 2 + k, t = a.y - ra;
        if (x < W / 2) cross(side.r, B[i].t + (small ? 40 : 60), small ? 80 : 150, []);
        var c2 = small ? 40 : 84;
        down(t - c2); to(x - c2, t + 4, -1, 0);
        if (small) to(a.x, t, -1, 0); else swing(a.x + 40, t - 2, 34, []);
        soft = TIGHT; to(a.x - ra, a.y, 0, 1); to(a.x, a.y + ra, 1, 0);
        if (small) { // the text sits between the two photos: leave the page and come back
          to(W + 26, a.y + ra + 34, 0, 1); down(b.y - rb - 34); to(b.x, b.y - rb, -1, 0); to(b.x - rb, b.y, 0, 1); to(b.x, b.y + rb, 1, 0); to(W + 26, b.y + rb + 34, 0, 1);
        } else { to(b.x, b.y - rb, 1, 0); to(b.x + rb, b.y, 0, 1); soft = WIDE; to(side.r, b.b + 90, 0, 1); }
        soft = WIDE;
      }
      for (var j = 3; j < 4 && j < rows.length; j += 1) { var q = box(rows[j]), w = q.t - box(rows[j - 1]).b; cross(x > W / 2 ? side.l : side.r, q.t - w / 2, w, []); }
      if (i === secs.length - 1) { down(H - 70); break; }
      if (!i && !s.matches('.x-article')) continue;
      var g = gap(i), next = secs[i + 1];
      if (next.matches('.audit') && next.querySelector('.a-form')) { // last stop: the form
        var f = box(next.querySelector('.a-form'));
        if (f.l > W * 0.35) { cross(f.l - 46, B[i + 1].t + 2, 120, []); soft = TIGHT; to(f.l - 20, f.t + 78, 0.6, 0.8); }
        else { if (x < W / 2) cross(side.r, g.y, g.room, []); down(f.t - 90); to(W * 0.5, f.t - 38, -1, 0); }
        break;
      }
      if (next.matches('.x-band')) { // last stop: the button
        var z = box(next.querySelector('.b'));
        if (small) { if (x < W / 2) cross(side.r, g.y, g.room, []); down(z.t - 84); to(z.x, z.t - 36, -1, 0); }
        else if (z.l < W * 0.4) { if (x < W / 2) cross(side.r, B[i + 1].t + 36, 90, []); down(z.y - 70); to(z.r + 44, z.y, -1, 0); } // button under the text: arrive from the right
        else {
          var top = B[i + 1].t + 44, dir = z.x > x ? 1 : -1, far = Math.abs(z.x - x) > 400;
          down(top - 80); to(x + dir * (far ? 90 : 40), top, dir, 0);
          if (far) swing(z.x - dir * 90, top - 4, 30, []);
          to(z.x, z.t - 30, 0, 1);
        }
        break;
      }
      if (next.querySelector('[data-orbit]') && x > W / 2) continue;
      if (s.matches('.plan')) continue; // the results section below is dark and full
      if (g.room >= (small ? 84 : 150)) { n += 1; if (n % 2 === 0) continue; cross(x > W / 2 ? side.l : side.r, g.y, g.room, curls(g.room, (n - 1) / 2 + way0)); }
    }
    return Q;
  }

  function build() {
    var o = main.getBoundingClientRect(), W = o.width, H = o.height, small = W < 760;
    var Q = route(W, H, function (e) { var r = e.getBoundingClientRect(); return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, w: r.width, h: r.height, x: (r.left + r.right) / 2 - o.left, y: (r.top + r.bottom) / 2 - o.top }; });
    pts = avoid(soften(Q), words(o), (small ? 5 : 9) + (small ? 10 : 20)); L = (pts.length - 1) * STEP;

    ink.textContent = ''; pieces = []; shown = -1;
    bold = small ? 10 : 17; ink.setAttribute('stroke-width', bold);
    for (var i = 0; i < pts.length - 1; i += PIECE) {
      var d = 'M' + pts[i][0].toFixed(2) + ' ' + pts[i][1].toFixed(2);
      for (var j = i; j < Math.min(i + PIECE, pts.length - 1); j += 1) {
        var p0 = pts[Math.max(0, j - 1)], p1 = pts[j], p2 = pts[j + 1], p3 = pts[Math.min(pts.length - 1, j + 2)];
        d += 'C' + [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]].map(function (v) { return v.toFixed(2); }).join(' ');
      }
      var e = el('path', { d: d, visibility: 'hidden' }, ink);
      pieces.push({ e: e, from: i * STEP, size: (Math.min(i + PIECE, pts.length - 1) - i) * STEP, len: e.getTotalLength() });
    }
    // How far the line should be for each height on the page. Blurred, so that a sideways stretch is not a sudden jump.
    var far = 0, n = 0; endY = 0; pts.forEach(function (p) { endY = Math.max(endY, p[1]); });
    ahead = [];
    for (var y = 0; y <= endY + 400; y += GRID) { while (n < pts.length && Math.max(far, pts[n][1]) <= y) { far = Math.max(far, pts[n][1]); n += 1; } ahead.push(Math.max(0, n - 1) * STEP); }
    ahead = blur(ahead, 105 / GRID);

    // white on dark sections, slate on light ones
    grad.textContent = ''; grad.setAttribute('y2', H);
    zones = secs.map(function (s) { return { b: s.getBoundingClientRect().bottom - o.top, dark: dark(s) }; });
    zones.forEach(function (z, k) {
      var c = z.dark ? '#fff' : '#6F8791';
      el('stop', { offset: k ? zones[k - 1].b / H : 0, 'stop-color': c }, grad); el('stop', { offset: z.b / H, 'stop-color': c }, grad);
    });
    var behind = ready ? want - cur : 0; aim();
    cur = ready ? Math.max(0, Math.min(L, want - behind)) : 0; ready = true;
    if (still) cur = want = L;
    paint();
  }
  function aim() {
    if (still) { want = L; return; }
    var max = document.documentElement.scrollHeight - innerHeight, y = scrollY;
    var f = y + innerHeight * 0.68 - (main.getBoundingClientRect().top + y);
    var k = max > 0 ? Math.min(1, Math.max(0, (y / max - 0.84) / 0.14)) : 1; // make sure it arrives before the page ends
    f = Math.max(f, f + (endY + 400 - f) * k * k * (3 - 2 * k));
    var q = Math.max(0, Math.min(ahead.length - 1.001, f / GRID)), i = Math.floor(q);
    want = Math.min(L, ahead[i] + (ahead[i + 1] - ahead[i]) * (q - i));
    if (L - want < 2) want = L;
  }
  function paint() {
    if (!pieces.length) return;
    var at = Math.min(pieces.length - 1, Math.floor(cur / (PIECE * STEP))), i;
    if (at !== shown) {
      for (i = 0; i < pieces.length; i += 1) if (shown < 0 || (i >= Math.min(at, shown) && i <= Math.max(at, shown))) {
        pieces[i].e.setAttribute('visibility', i <= at ? 'visible' : 'hidden'); pieces[i].e.style.strokeDasharray = 'none';
      }
      shown = at;
    }
    var p = pieces[at], part = Math.min(1, (cur - p.from) / p.size);
    p.e.style.strokeDasharray = part >= 1 ? 'none' : Math.max(0.01, part * p.len).toFixed(2) + ' 9999';
    comet();
  }
  function spot(d) { var q = Math.max(0, Math.min(pts.length - 1.001, d / STEP)), k = Math.floor(q), a = pts[k], b = pts[k + 1]; return [a[0] + (b[0] - a[0]) * (q - k), a[1] + (b[1] - a[1]) * (q - k)]; }
  function comet() {
    var full = bold * (11 + 17 * Math.min(1, Math.abs(speed) / 1500));
    tailNow += (full - tailNow) * 0.12; if (!raf) tailNow = Math.max(tailNow, bold * 11);
    star.forEach(function (l) {
      var len = Math.min(cur, tailNow * l.len), n = Math.max(3, Math.ceil(len / 11)), R = bold * 0.94 * l.wide, lft = [], rgt = [], a = 0;
      for (var i = 0; i <= n; i += 1) {
        var t = i / n, d = cur - len * (1 - t), p = spot(d), q0 = spot(d - 5), q1 = spot(d + 5);
        a = Math.atan2(q1[1] - q0[1], q1[0] - q0[0]);
        var w = R * Math.pow(t, 1.15), nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
        lft.push((p[0] + nx).toFixed(1) + ' ' + (p[1] + ny).toFixed(1)); rgt.unshift((p[0] - nx).toFixed(1) + ' ' + (p[1] - ny).toFixed(1));
      }
      l.e.setAttribute('d', 'M' + lft.join('L') + 'A' + R.toFixed(1) + ' ' + R.toFixed(1) + ' 0 0 0 ' + rgt.join('L') + 'Z');
    });
  }
  function tick(now) {
    var dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)), w = 5.2; last = now; // critically damped spring
    var gapNow = cur - want, e = Math.exp(-w * dt), b = speed + w * gapNow;
    cur = want + (gapNow + b * dt) * e; speed = (speed - w * b * dt) * e;
    cur = Math.max(0, Math.min(L, cur));
    if (Math.abs(want - cur) < 0.3 && Math.abs(speed) < 4) { cur = want; speed = 0; raf = 0; } else raf = requestAnimationFrame(tick);
    paint();
  }
  function go() { if (!ready) return; aim(); // a scroll can come before the first build
    if (!raf && cur !== want) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  var wait;
  new ResizeObserver(function () { clearTimeout(wait); wait = setTimeout(function () { build(); go(); }, ready ? 120 : 0); }).observe(main);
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
