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
        })
        .catch(function () { say(out, T.error, 'err'); })
        .then(function () { if (btn) btn.disabled = false; });
    });
  });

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
})();
