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
