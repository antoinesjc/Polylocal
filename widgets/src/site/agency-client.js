// Services: a row of squares. A click opens the matching panel (one at a time).
// The drawings play one after the other, twice, once the row is on screen; then on hover or click.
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
