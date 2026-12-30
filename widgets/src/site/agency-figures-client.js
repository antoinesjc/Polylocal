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
