// polylocal.eu: newsletter sign-up (sent to the Worker, worker/news.js),
// and closing the mobile menu after a tap.
(function () {
  var T = window.PL_FORMS || {};
  var lang = document.documentElement.lang || 'en';

  function note(form) {
    return form.querySelector('.pl-note') || (form.nextElementSibling && form.nextElementSibling.classList.contains('pl-note') ? form.nextElementSibling : null);
  }
  function say(el, text, kind) {
    if (!el) return;
    el.textContent = text;
    el.className = 'pl-note' + (kind ? ' ' + kind : '');
  }

  document.querySelectorAll('form[data-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var out = note(form);
      var bad = Array.prototype.find.call(form.querySelectorAll('[required]'), function (f) { return !f.checkValidity(); });
      if (bad) { bad.reportValidity(); bad.focus(); return; }
      var data = { lang: lang, page: location.pathname };
      new FormData(form).forEach(function (v, k) { data[k] = String(v); });
      var btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      say(out, T.sending || '…');
      fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(data),
      })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error((res.j && res.j.error) || 'error');
          form.reset();
          say(out, T.subscribed, 'ok');
          form.dispatchEvent(new CustomEvent('pl-subscribed', { bubbles: true }));
        })
        .catch(function () { say(out, T.error, 'err'); })
        .then(function () { if (btn) btn.disabled = false; });
    });
  });

  // Newsletter window: after 30 seconds on the site, counted over all pages and only while the page is in view.
  // Shown once in 30 days, never again after subscribing, and not on a page where someone started to fill in a form.
  (function () {
    var pop = document.getElementById('news-pop'), DAY = 864e5, busy = false, timer;
    function get(s, k) { try { return Number(window[s].getItem(k)) || 0; } catch (e) { return 0; } }
    function set(s, k, v) { try { window[s].setItem(k, v); return true; } catch (e) { return false; } }
    document.addEventListener('pl-subscribed', function (e) {
      set('localStorage', 'pl_news', Date.now() + 3650 * DAY); clearInterval(timer);
      if (pop && pop.contains(e.target)) { pop.classList.add('done'); var no = pop.querySelector('.no'); no.textContent = no.getAttribute('data-done'); no.focus(); }
    });
    if (!pop || !pop.showModal || get('localStorage', 'pl_news') > Date.now()) return;
    ['input', 'change'].forEach(function (n) { document.addEventListener(n, function (e) { if (!pop.contains(e.target)) busy = true; }); });
    pop.addEventListener('click', function (e) { if (e.target === pop || e.target.closest('[data-shut]')) pop.close(); });
    timer = setInterval(function () {
      if (document.hidden) return;
      var n = get('sessionStorage', 'pl_seconds') + 1; if (!set('sessionStorage', 'pl_seconds', n)) { clearInterval(timer); return; } // without a memory it would come back on every page
      if (n < 30 || busy || document.querySelector('dialog[open],.pl-menu[open],details[data-drop][open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
      clearInterval(timer);
      if (get('localStorage', 'pl_news') > Date.now() || !set('localStorage', 'pl_news', Date.now() + 30 * DAY)) return; // perhaps closed in another tab
      pop.showModal();
    }, 1000);
  })();

  // Language menu: close on a click elsewhere or on Escape.
  document.querySelectorAll('details[data-drop]').forEach(function (d) {
    document.addEventListener('click', function (e) { if (!d.contains(e.target)) d.removeAttribute('open'); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.open) { d.removeAttribute('open'); d.querySelector('summary').focus(); } });
  });

  // Close the mobile menu when a link in it is used, or on Escape.
  var menu = document.querySelector('.pl-menu');
  if (menu) {
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.removeAttribute('open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu.removeAttribute('open'); });
  }

  // Tells the visitor count once that a person is here, not a robot. Sends nothing about the person and stores nothing (worker/web.js).
  var acts = ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'wheel'], here = function (e) {
    if (!e.isTrusted || navigator.webdriver) return; acts.forEach(function (n) { removeEventListener(n, here, true); });
    if (navigator.sendBeacon) navigator.sendBeacon('/api/here');
  };
  acts.forEach(function (n) { addEventListener(n, here, { capture: true, passive: true }); });
})();
