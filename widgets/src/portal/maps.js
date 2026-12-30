  // ---------- mind maps ----------
  // A map is a tree: {t: text, k: branches, c: colour, s: folded, task: the task made from it}. The first half of the main branches stands on the right, the rest on the left.
  // paint() also draws maps that can only be read, in reports and for clients.
  var MM = null, mmNext = 1;
  function grow(n) { n._i = mmNext++; (n.k || []).forEach(grow); return n; }
  function plain(n) { var o = { t: n.t }; if (n.k && n.k.length) o.k = n.k.map(plain); if (n.c) o.c = n.c; if (n.s) o.s = 1; if (n.task) o.task = n.task; return o; }
  function walk(n, f, up, depth) { f(n, up, depth || 0); (n.k || []).forEach(function (x) { walk(x, f, n, (depth || 0) + 1); }); }
  function nodeOf(i) { var r = null; walk(MM.tree, function (n, up) { if (n._i === i) r = { n: n, up: up }; }); return r; }
  function paint(host, tree, edit) { // measures the words first, then gives every branch its place
    host.textContent = ''; var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), G = [], GX = 46, GY = 12; svg.setAttribute('aria-hidden', 'true'); host.appendChild(svg);
    (function add(n, up, depth, side, col) {
      var d = document.createElement('div'); d.className = 'mn d' + Math.min(depth, 2) + ' c' + col + (edit && MM.sel === n._i ? ' sel' : ''); d.textContent = n.t || (edit ? '' : '…'); if (edit) { d.dataset.n = n._i; d.setAttribute('role', 'treeitem'); d.setAttribute('aria-selected', MM.sel === n._i); if (!n.t) d.classList.add('mt'); }
      var tk = edit && n.task && by(S.tasks, n.task); if (tk) { d.classList.add('tk'); d.dataset.state = tk.state; d.title = 'Task: ' + STATES.filter(function (s) { return s[0] === tk.state; })[0][1]; }
      host.appendChild(d); var g = { d: d, w: d.offsetWidth, h: d.offsetHeight, side: side, col: col, depth: depth, k: [], n: n }; G.push(g); var k = n.k || [];
      if (n.s && k.length && depth) { var m = document.createElement(edit ? 'button' : 'span'); m.className = 'mf'; m.textContent = '+' + k.length; if (edit) { m.type = 'button'; m.dataset.unfold = n._i; m.setAttribute('aria-label', 'Open ' + k.length + ' branches of ' + n.t); } host.appendChild(m); g.f = m; }
      else k.forEach(function (x, i) { g.k.push(add(x, n, depth + 1, depth ? side : i < Math.ceil(k.length / 2) ? 1 : -1, x.c || (depth ? col : i % 6 + 1))); });
      return g;
    })(tree, null, 0, 1, 0);
    var root = G[0], tall = function (g, xs) { var s = xs.reduce(function (a, x) { return a + tall(x, x.k) + GY; }, 0) - (xs.length ? GY : 0); g.t = Math.max(g.h, s); return g.t; };
    var put = function (g, x, cy) { g.x = g.side > 0 ? x : x - g.w; g.y = cy - g.h / 2; var s = g.k.reduce(function (a, c) { return a + c.t + GY; }, -GY), y = cy - s / 2; g.k.forEach(function (c) { put(c, g.side > 0 ? g.x + g.w + GX : g.x - GX, y + c.t / 2); y += c.t + GY; }); };
    G.slice().forEach(function (g) { if (g !== root) tall(g, g.k); }); root.x = -root.w / 2; root.y = -root.h / 2;
    [1, -1].forEach(function (sd) { var xs = root.k.filter(function (c) { return c.side === sd; }), y = -(xs.reduce(function (a, c) { return a + c.t + GY * 1.6; }, -GY * 1.6)) / 2; xs.forEach(function (c) { put(c, sd * (root.w / 2 + GX * 1.3), y + c.t / 2); y += c.t + GY * 1.6; }); });
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; G.forEach(function (g) { x0 = Math.min(x0, g.x - 34); x1 = Math.max(x1, g.x + g.w + 34); y0 = Math.min(y0, g.y - 8); y1 = Math.max(y1, g.y + g.h + 8); });
    G.forEach(function (g) {
      g.d.style.left = g.x - x0 + 'px'; g.d.style.top = g.y - y0 + 'px'; if (g.f) { g.f.style.left = (g.side > 0 ? g.x + g.w + 4 : g.x - 34) - x0 + 'px'; g.f.style.top = g.y + g.h / 2 - 12 - y0 + 'px'; }
      g.k.forEach(function (c) { var p = document.createElementNS(NS, 'path'), a = (g === root ? (c.side > 0 ? g.x + g.w - 8 : g.x + 8) : c.side > 0 ? g.x + g.w : g.x) - x0, b = (c.side > 0 ? c.x : c.x + c.w) - x0, ya = g.y + g.h / 2 - y0, yb = c.y + c.h / 2 - y0, m = (a + b) / 2; p.setAttribute('d', 'M' + a + ' ' + ya + 'C' + m + ' ' + ya + ' ' + m + ' ' + yb + ' ' + b + ' ' + yb); p.setAttribute('class', 'c' + c.col + (g === root ? ' th' : '')); svg.appendChild(p); });
    });
    var W = Math.ceil(x1 - x0), H = Math.ceil(y1 - y0); svg.setAttribute('width', W); svg.setAttribute('height', H); host.style.width = W + 'px'; host.style.height = H + 'px'; return { w: W, h: H, x: -x0, y: -y0 };
  }
  function still(tree, name) { return '<div class="mstill" role="img" aria-label="' + esc(name + ': ' + words(tree)) + '" data-still="' + esc(JSON.stringify(tree)) + '"><div class="mhost"></div></div>'; }
  function words(n) { var a = []; walk(n, function (x) { if (x.t) a.push(x.t); }); return a.join(', '); }
  function stills(root) { root.querySelectorAll('[data-still]').forEach(function (b) { var h = b.firstChild, s = paint(h, grow(JSON.parse(b.dataset.still))), k = Math.min(1, b.clientWidth / s.w); h.style.transform = 'scale(' + k + ')'; b.style.height = Math.ceil(s.h * k) + 'px'; h.style.left = Math.max(0, (b.clientWidth - s.w * k) / 2) + 'px'; }); }

  function wMap(c) {
    var m = WS.mapId && by(c.maps, WS.mapId);
    if (!m) return '<div class="row"><p class="nil">Think a project through before you plan it. Any branch can become a task or a milestone.</p>' + btn('data-newmap', 'New mind map', 'btn') + '</div>' + (c.maps.length ? '<ul class="mlist">' + c.maps.map(function (x) { return '<li class="box"><div class="head"><h2>' + btn('data-openmap="' + x.id + '"', x.name, 'ct-b') + '</h2>' + (x.shared ? '<span class="mk eye">Client sees it</span>' : '') + '</div>' + still(plain(x.data), x.name) + '</li>'; }).join('') + '</ul>' : none('No mind maps yet', 'Start with the goal in the middle. Add branches for the audience, the channels, the content and the risks.'));
    if (!MM || MM.id !== m.id) MM = { id: m.id, name: m.name, shared: m.shared, tree: grow(plain(m.data)), sel: 0, z: 1, x: 0, y: 0, fit: true, old: [], neu: [], dirty: false };
    if (!MM.sel) MM.sel = MM.tree._i;
    return '<div class="mapbar"><div class="row"><div class="mname">' + btn('data-closemap', 'All mind maps') + '<input id="mname" aria-label="Name of the mind map" maxlength="160" value="' + esc(MM.name) + '"></div><div class="acts"><span class="nil" id="msaved" role="status">Saved</span><label class="chk"><input type="checkbox" id="mshare"' + (MM.shared ? ' checked' : '') + '> The client sees it</label>' + btn('data-del="map.delete" data-id="' + m.id + '"', 'Delete', 'link danger') + '</div></div>' +
      '<div class="mtools">' + btn('data-m="child"', 'Add branch', 'btn line') + btn('data-m="next"', 'Add beside', 'btn line') + btn('data-m="edit"', 'Rename', 'btn line') + btn('data-m="fold"', 'Fold or open', 'btn line') + btn('data-m="del"', 'Remove', 'btn line') + '<span class="cols" role="group" aria-label="Colour">' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<button type="button" class="c' + n + '" data-mc="' + n + '" aria-label="Colour ' + n + '"></button>'; }).join('') + '</span>' + btn('data-m="task"', 'Make a task', 'btn') + btn('data-m="ms"', 'Make a milestone with tasks', 'btn') + '</div></div>' +
      '<div class="mview" id="mview" tabindex="0" role="tree" aria-label="' + esc(MM.name) + '"><div class="mhost" id="mhost"></div><div class="mz">' + btn('data-mz="0.8" aria-label="Smaller"', '−') + btn('data-mz="1.25" aria-label="Larger"', '+') + btn('data-mz="fit"', 'Show all') + '</div></div><p class="nil mhelp">Tab adds a branch, Enter adds one beside it, and typing renames the chosen one. Drag a branch onto another one to move it. Ctrl or ⌘ with Z takes a step back.</p>';
  }
  // Draws the open map again. The chosen branch stays where it is on the screen.
  function remap(keep) {
    var v = $('#mview'), h = $('#mhost'); if (!v || !MM) return; var s0 = $('.sel', h), r0 = s0 && s0.getBoundingClientRect(), k = paint(h, MM.tree, true); MM.w = k.w; MM.h = k.h;
    if (MM.fit) { MM.z = Math.min(1, (v.clientWidth - 40) / k.w, (v.clientHeight - 40) / k.h); if (v.clientWidth < 600 && MM.z < 0.6) { MM.z = 0.6; MM.x = v.clientWidth / 2 - k.x * MM.z; } else MM.x = (v.clientWidth - k.w * MM.z) / 2; MM.y = (v.clientHeight - k.h * MM.z) / 2; }
    place(); if (!MM.fit && keep !== false) { var s = $('.sel', h); if (!s) return; var r = s.getBoundingClientRect(), b = v.getBoundingClientRect(); if (r0 && r0.width) { MM.x += r0.left - r.left; MM.y += r0.top - r.top; place(); r = s.getBoundingClientRect(); } MM.x += Math.max(0, b.left + 20 - r.left) - Math.max(0, r.right - b.right + 20); MM.y += Math.max(0, b.top + 20 - r.top) - Math.max(0, r.bottom - b.bottom + 20); place(); }
  }
  function place() { $('#mhost').style.transform = 'translate(' + MM.x + 'px,' + MM.y + 'px) scale(' + MM.z + ')'; }
  function zoom(f, cx, cy) { var z = Math.min(2, Math.max(0.2, MM.z * f)); f = z / MM.z; MM.x = cx - (cx - MM.x) * f; MM.y = cy - (cy - MM.y) * f; MM.z = z; MM.fit = false; place(); }
  function remember() { MM.old.push(JSON.stringify(plain(MM.tree))); if (MM.old.length > 80) MM.old.shift(); MM.neu = []; }
  function changed() { MM.dirty = true; if (MM.id === WS.mapId && $('#msaved')) $('#msaved').textContent = 'Saving…'; clearTimeout(MM.t); var m = MM; MM.t = setTimeout(function () { store(m); }, 900); }
  function store(m) { // kept while you work. A failed save is tried again with the next change, and when you leave.
    clearTimeout(m.t); m.dirty = false; var say = function (t) { if (MM === m && $('#msaved')) $('#msaved').textContent = t; };
    m.go = (m.go || Promise.resolve()).then(function () { return call('do', { action: 'map.save', id: m.id, name: m.name.trim() || 'Mind map', shared: !!m.shared, data: plain(m.tree) }); }).then(function (j) { S = j; if (!m.dirty) say('Saved'); }, function (e) { m.dirty = true; say('Not saved'); toast(e.status === 401 ? 'You were logged out. Log in again in another tab, then change something here to save it.' : ERR[e.code] || T.en.e[e.code] || T.en.e.other); }); return m.go;
  }
  function leaveMap(fn) { if (MM && MM.dirty) store(MM).then(function () { if (MM && !MM.dirty) MM = null; fn(); }); else { MM = null; fn(); } }
  window.addEventListener('beforeunload', function (e) { if ((MM && MM.dirty) || (WS.rep && WS.rep.dirty)) e.preventDefault(); });
  function edit(all) {
    var d = $('#mhost .sel'); if (!d) return; var n = nodeOf(MM.sel).n, was = JSON.stringify(plain(MM.tree)), done = false; try { d.contentEditable = 'plaintext-only'; } catch (x) { d.contentEditable = 'true'; } d.classList.add('ed'); d.classList.remove('mt'); if (all === '') d.textContent = '';
    d.focus(); var r = document.createRange(); r.selectNodeContents(d); if (all === '') r.collapse(false); getSelection().removeAllRanges(); getSelection().addRange(r);
    var end = function (then) { if (done) return; done = true; var t = d.textContent.replace(/\s+/g, ' ').trim().slice(0, 300); if (t !== n.t) { MM.old.push(was); MM.neu = []; n.t = t; changed(); } remap(); if (then !== 'blur') $('#mview').focus({ preventScroll: true }); if (then === 'child' || then === 'next') mapDo(then); };
    d.addEventListener('blur', function () { end('blur'); });
    d.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.isComposing) return; if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); end(); } else if (e.key === 'Tab') { e.preventDefault(); end('child'); } });
  }
  function mapDo(what) {
    var f = nodeOf(MM.sel) || { n: MM.tree }, n = f.n, up = f.up;
    if (what === 'edit') { edit(); return; }
    if (what === 'child' || (what === 'next' && !up)) { remember(); var a = grow({ t: '' }); (n.k = n.k || []).push(a); delete n.s; MM.sel = a._i; changed(); remap(); edit(''); }
    else if (what === 'next') { remember(); var b = grow({ t: '' }); up.k.splice(up.k.indexOf(n) + 1, 0, b); MM.sel = b._i; changed(); remap(); edit(''); }
    else if (what === 'del') { if (!up) return; remember(); var i = up.k.indexOf(n); up.k.splice(i, 1); MM.sel = (up.k[i] || up.k[i - 1] || up)._i; changed(); remap(); }
    else if (what === 'fold') { if (!up || !(n.k || []).length) return; remember(); if (n.s) delete n.s; else n.s = 1; changed(); remap(); }
    else if (what === 'undo' || what === 'redo') { var A = what === 'undo' ? MM.old : MM.neu, B = what === 'undo' ? MM.neu : MM.old; if (!A.length) return; B.push(JSON.stringify(plain(MM.tree))); MM.tree = grow(JSON.parse(A.pop())); MM.sel = MM.tree._i; changed(); remap(); }
    else if (what === 'task') { var old = n.task && by(S.tasks, n.task); if (old) { taskPanel(old.id); return; } if (!n.t) { toast('Give this branch a name first.'); return; }
      var id = crypto.randomUUID(); act('plan.add', { client: V.client, tasks: [{ id: id, name: n.t.slice(0, 200) }] }, 'Added to the tasks.').then(function () { if (S && by(S.tasks, id)) { remember(); n.task = id; changed(); remap(); taskPanel(id); } }); }
    else if (what === 'ms') { if (!n.t || !(n.k || []).length) { toast('Choose a branch that has branches of its own. They become the tasks.'); return; } dialog('Make a milestone with tasks', 'map.ms', '', field('Milestone, in the client’s language', inp('name', n.t.slice(0, 200), REQ + 'maxlength="200"'), true) + field('Deadline', inp('due', '', REQ + 'type="date"')) + field('Kind of work', '<select name="ch">' + chans('plan') + '</select>'), 'Add to the plan', '<p>These branches become its tasks: ' + esc(n.k.filter(function (x) { return x.t; }).map(function (x) { return x.t; }).join(', ')) + '.</p>'); }
  }
  function mapMilestone(d) {
    var n = nodeOf(MM.sel).n, xs = n.k.filter(function (x) { return x.t && !(x.task && by(S.tasks, x.task)); }).map(function (x) { return { x: x, id: crypto.randomUUID() }; });
    return act('plan.add', { client: V.client, steps: [{ name: d.name, due: d.due, ch: d.ch, tasks: xs.map(function (o) { return { id: o.id, name: o.x.t.slice(0, 200) }; }) }] }, 'Added to the plan.').then(function () { if (!S || !xs.every(function (o) { return by(S.tasks, o.id); })) return; remember(); xs.forEach(function (o) { o.x.task = o.id; }); changed(); remap(); });
  }
  var held = null; // moving a branch, or the whole map
  document.addEventListener('pointerdown', function (e) {
    var v = e.target.closest && e.target.closest('#mview'); if (!v || e.button || e.target.closest('button,.ed')) return; var d = e.target.closest('.mn');
    if (d) { var i = Number(d.dataset.n), same = MM.sel === i; if (!same) { MM.sel = i; $('#mhost').querySelectorAll('.sel').forEach(function (x) { x.classList.remove('sel'); x.setAttribute('aria-selected', 'false'); }); d.classList.add('sel'); d.setAttribute('aria-selected', 'true'); } held = { d: d, i: i, x: e.clientX, y: e.clientY, same: same }; }
    else held = { pan: true, x: e.clientX, y: e.clientY, mx: MM.x, my: MM.y };
    v.focus({ preventScroll: true }); e.preventDefault();
  });
  document.addEventListener('pointermove', function (e) {
    if (!held) return; var dx = e.clientX - held.x, dy = e.clientY - held.y; if (!held.on && Math.abs(dx) + Math.abs(dy) < 6) return; held.on = true;
    if (held.pan) { MM.fit = false; MM.x = held.mx + dx; MM.y = held.my + dy; place(); return; }
    if (held.i === MM.tree._i) return; held.d.classList.add('fly'); held.d.style.transform = 'translate(' + dx / MM.z + 'px,' + dy / MM.z + 'px)';
    document.querySelectorAll('.mn.into,.mn.above,.mn.below').forEach(function (x) { x.classList.remove('into', 'above', 'below'); }); held.to = null;
    var t = document.elementsFromPoint(e.clientX, e.clientY).filter(function (x) { return x.classList && x.classList.contains('mn') && x !== held.d; })[0]; if (!t) return; var inside = false, i = Number(t.dataset.n); walk(nodeOf(held.i).n, function (n) { if (n._i === i) inside = true; }); if (inside) return;
    var r = t.getBoundingClientRect(), p = (e.clientY - r.top) / r.height, how = i === MM.tree._i ? 'into' : p < 0.28 ? 'above' : p > 0.72 ? 'below' : 'into'; t.classList.add(how); held.to = { i: i, how: how };
  });
  document.addEventListener('pointerup', function () {
    var h = held; held = null; if (!h || h.pan) return; if (!h.on) { if (h.same) edit(); return; }
    if (h.to) { remember(); var a = nodeOf(h.i); a.up.k.splice(a.up.k.indexOf(a.n), 1); var b = nodeOf(h.to.i); if (h.to.how === 'into') { (b.n.k = b.n.k || []).push(a.n); delete b.n.s; } else b.up.k.splice(b.up.k.indexOf(b.n) + (h.to.how === 'below' ? 1 : 0), 0, a.n); changed(); } remap();
  });
  document.addEventListener('pointercancel', function () { held = null; if ($('#mhost')) remap(); });
  document.addEventListener('wheel', function (e) { var v = e.target.closest && e.target.closest('#mview'); if (!v || !(e.ctrlKey || e.metaKey)) return; e.preventDefault(); var r = v.getBoundingClientRect(); zoom(Math.exp(-e.deltaY / 300), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  document.addEventListener('keydown', function (e) {
    if (e.target.id !== 'mview' || e.isComposing) return; var k = e.key, f = nodeOf(MM.sel); if (!f) return; var go = function (n) { if (n) { MM.sel = n._i; MM.fit = false; remap(); } }, sib = function (d) { return f.up && f.up.k[f.up.k.indexOf(f.n) + d]; };
    if (e.ctrlKey || e.metaKey) { if (k.toLowerCase() === 'z') { e.preventDefault(); mapDo(e.shiftKey ? 'redo' : 'undo'); } return; }
    if (k === 'Tab' && !e.shiftKey) { e.preventDefault(); mapDo('child'); } else if (k === 'Enter') { e.preventDefault(); mapDo('next'); } else if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); mapDo('del'); } else if (k === 'F2') mapDo('edit');
    else if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); var o = sib(k === 'ArrowDown' ? 1 : -1); if (e.altKey && o) { remember(); var i = f.up.k.indexOf(f.n), j = f.up.k.indexOf(o); f.up.k[i] = o; f.up.k[j] = f.n; changed(); remap(); } else go(o); }
    else if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); var h = $('#mhost').getBoundingClientRect(), left = f.up && $('#mhost .sel').getBoundingClientRect().left < $('#mhost .d0').getBoundingClientRect().left, out = (k === 'ArrowRight') !== !!left, ks = f.n.s ? [] : f.n.k || []; if (!f.up) go(k === 'ArrowRight' ? ks[0] : ks[Math.ceil(ks.length / 2)]); else go(out ? ks[0] : f.up); if (!h) return; }
    else if (k.length === 1 && !e.altKey) { e.preventDefault(); edit(''); document.execCommand('insertText', false, k); }
  });
  // Chinese is typed through an input method: renaming then starts with the first keystroke.
  document.addEventListener('keydown', function (e) { if (e.target.id === 'mview' && (e.isComposing || e.key === 'Process')) edit(''); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var s = b.dataset;
    if ('newmap' in s) { var c = pick(V.client); act('map.save', { client: c.id, name: 'New mind map', data: { t: c.name.slice(0, 200) } }, '').then(function () { if (!S || !S.made) return; WS.tab = 'map'; WS.mapId = S.made; MM = null; draw(true); $('.mapbar').scrollIntoView(); $('#mname').focus({ preventScroll: true }); $('#mname').select(); }); }
    else if (s.openmap) { WS.mapId = s.openmap; draw(true); $('.mapbar').scrollIntoView(); $('#mview').focus({ preventScroll: true }); }
    else if ('closemap' in s) leaveMap(function () { WS.mapId = ''; draw(true); });
    else if (s.m && MM) mapDo(s.m);
    else if (s.mc && MM) { var f = nodeOf(MM.sel); if (!f || !f.up) return; remember(); f.n.c = Number(s.mc); changed(); remap(); }
    else if (s.unfold) { MM.sel = Number(s.unfold); mapDo('fold'); }
    else if (s.mz) { if (s.mz === 'fit') { MM.fit = true; remap(); } else { var v = $('#mview'); zoom(Number(s.mz), v.clientWidth / 2, v.clientHeight / 2); } }
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'mname') { MM.name = e.target.value; changed(); } });
  document.addEventListener('change', function (e) { if (e.target.id === 'mshare') { MM.shared = e.target.checked ? 1 : 0; changed(); } });
