// Homepage example: choosing a product or a market shows how a buyer there searches.
(function () {
  var box = document.querySelector('.demo');
  var src = document.getElementById('ag-data');
  if (!box || !src) return;
  var D = JSON.parse(src.textContent);
  var state = { product: 'tools', market: D.first };
  function out(k) { return document.querySelector('[data-out="' + k + '"]'); }
  function set(k, text, lang) {
    var el = out(k);
    el.textContent = text;
    if (lang) el.lang = lang;
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var kind = b.dataset.market ? 'market' : 'product';
    state[kind] = b.dataset[kind];
    b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    if (kind === 'market') document.querySelectorAll('.map [data-for]').forEach(function (el) { el.classList.toggle('on', el.dataset.for === state.market); });
    var m = state.market, p = state.product, ex = D.E[m];
    set('lang', D.H.langs[m]);
    set('query', ex[p][0], m);
    set('gloss', D.H.gloss[p]);
    set('job', ex.job, m);
    set('ad', ex[p][1], m);
    set('adGloss', D.H.adGloss[p]);
    var q = out('query');
    q.classList.remove('typing');
    void q.offsetWidth;
    q.classList.add('typing');
  });
})();
