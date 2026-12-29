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
