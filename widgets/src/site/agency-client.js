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
// Forms for a training (/api/training) and for a place at an event (/api/reserve).
document.addEventListener('submit', function (e) {
  var f = e.target; if (!f.matches || !f.matches('form[data-enq]')) return;
  e.preventDefault();
  var msg = JSON.parse(f.getAttribute('data-msg')), out = f.querySelector('.x-note'), btn = f.querySelector('[type="submit"]'), bad = [];
  f.querySelectorAll('label').forEach(function (l) {
    var i = l.querySelector('input,select,textarea'), em = l.querySelector('em'), empty = l.hasAttribute('data-need') && !i.value.trim(), wrong = !empty && !i.checkValidity();
    em.hidden = !empty && !wrong; em.textContent = empty ? msg.need : wrong ? msg.bad : ''; l.classList.toggle('bad', empty || wrong);
    if (empty || wrong) { i.setAttribute('aria-invalid', 'true'); bad.push(i); } else i.removeAttribute('aria-invalid');
  });
  out.textContent = ''; if (bad[0]) { bad[0].focus(); return; }
  var d = { lang: document.documentElement.lang, event: f.getAttribute('data-event') || undefined };
  f.querySelectorAll('input,select,textarea').forEach(function (i) { d[i.name] = i.value; });
  btn.disabled = true;
  fetch('/api/' + f.getAttribute('data-enq'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) }).then(function (r) {
    if (!r.ok) throw r.status;
    f.textContent = ''; f.classList.add('sent'); var p = document.createElement('p'); p.className = 'x-ok'; p.tabIndex = -1; p.textContent = msg.done; f.appendChild(p); p.focus();
  }).catch(function (s) { btn.disabled = false; out.textContent = s === 409 ? msg.full : s === 429 ? msg.slow : msg.fail; });
});
// Next dates on the events page.
document.querySelectorAll('[data-events]').forEach(function (box) {
  var t = JSON.parse(box.getAttribute('data-t')), lang = document.documentElement.lang, tpl = box.parentNode.querySelector('template');
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  fetch('/api/events?lang=' + encodeURIComponent(lang)).then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (j) {
    box.textContent = '';
    if (!j.events.length) { box.hidden = true; box.parentNode.querySelector('.x-none').hidden = false; return; }
    j.events.forEach(function (v) {
      var a = el('article', 'x-ev'), when = el('div', 'x-when'), mid = el('div'), side = el('div'), day = new Date(v.date + 'T12:00:00'), hours = v.starts + (v.starts && v.ends ? '–' + v.ends : '');
      when.appendChild(el('b', '', String(day.getDate()))); when.appendChild(el('span', '', lang === 'en' ? day.toLocaleDateString('en-GB', { weekday: 'long' }) + ', ' + day.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : day.toLocaleDateString(lang, { month: 'long', year: 'numeric', weekday: 'long' })));
      mid.appendChild(el('span', 'x-kind', t[v.kind])); mid.appendChild(el('h3', '', v.title));
      mid.appendChild(el('p', 'x-facts', [hours, v.place, t[v.speak], v.price || t.free].filter(Boolean).join(lang === 'en' ? ', ' : '，')));
      if (v.text) { // the first paragraph, and the rest on request
        var cut = v.text.indexOf('\n\n'), rest = v.text.length > 400 && cut > 0 ? v.text.slice(cut + 2) : ''; mid.appendChild(el('p', '', rest ? v.text.slice(0, cut) : v.text));
        if (rest) { var d = el('details', 'x-more'); d.appendChild(el('summary', '', t.more)); d.appendChild(el('p', '', rest)); mid.appendChild(d); }
      }
      if (v.poster) { var im = el('img', 'x-poster'); im.alt = t.alt + v.title; im.loading = 'lazy'; im.src = '/api/poster/' + v.id + '?v=' + v.poster; a.classList.add('has-p'); a.appendChild(im); }
      if (v.full) side.appendChild(el('p', 'x-full', t.full));
      else if (v.link) { var x = el('a', 'b b-ink', t.out); x.href = v.link; x.rel = 'noopener'; x.target = '_blank'; side.appendChild(x); }
      else {
        var b = el('button', 'b b-ink', t.go); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); side.appendChild(b);
        b.addEventListener('click', function () {
          var f = a.querySelector('form'); if (f) { f.hidden = !f.hidden; b.setAttribute('aria-expanded', String(!f.hidden)); return; }
          f = tpl.content.firstElementChild.cloneNode(true); f.setAttribute('data-event', v.id); a.appendChild(f); b.setAttribute('aria-expanded', 'true'); f.querySelector('input').focus();
        });
      }
      a.appendChild(when); a.appendChild(mid); a.appendChild(side); box.appendChild(a);
    });
  }).catch(function () { box.textContent = ''; box.appendChild(el('p', '', box.getAttribute('data-fail'))); });
});
