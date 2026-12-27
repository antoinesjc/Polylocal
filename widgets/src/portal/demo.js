// Portal demo: what a client sees, with sample data (demo-data.js). The other roles are not part of the public demo (Antoine, 27 Dec 2026).
// Nothing is sent anywhere. Changes live in this browser tab only.
(function () {
  var KEY = 'polylocal-client-demo';
  var FRESH = JSON.stringify(window.PORTAL);
  var D, V;
  function load() { try { var s = JSON.parse(sessionStorage.getItem(KEY)); if (s) { D = s.D; V = s.V; return; } } catch (e) {} fresh(); }
  function fresh() { D = JSON.parse(FRESH); V = { tab: '', lang: 'en' }; }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify({ D: D, V: V })); } catch (e) {} }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var by = function (list, id) { return list.filter(function (x) { return x.id === id; })[0]; };
  var LANG_MENU = [['en', 'English', 'en'], ['tw', '繁體中文', 'zh-TW'], ['cn', '简体中文', 'zh-CN']];
  // Language menu: shows the current language, opens on click.
  function langMenu() {
    var cur = LANG_MENU.filter(function (l) { return l[0] === V.lang; })[0];
    return '<details class="langs"><summary aria-label="Language: ' + cur[1] + '">' + cur[1] + '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg></summary><div>' + LANG_MENU.map(function (l) { return '<button type="button" class="lng" lang="' + l[2] + '" data-lang="' + l[0] + '"' + (V.lang === l[0] ? ' aria-current="true"' : '') + '>' + l[1] + '</button>'; }).join('') + '</div></details>';
  }
  document.addEventListener('click', function (e) { document.querySelectorAll('details.langs[open]').forEach(function (d) { if (!d.contains(e.target)) d.removeAttribute('open'); }); });
  document.addEventListener('keydown', function (e) { var d = e.key === 'Escape' && document.querySelector('details.langs[open]'); if (d) { d.removeAttribute('open'); d.querySelector('summary').focus(); } });
  var L = function (o) { return o && o.en !== undefined ? (o[V.lang] || o.en) : o; };
  var LOC = { en: 'en-GB', tw: 'zh-TW', cn: 'zh-CN' };
  function day(d) { return new Date(d + 'T12:00:00').toLocaleDateString(LOC[V.lang], { day: 'numeric', month: V.lang !== 'en' ? 'long' : 'short' }); }
  var late = function (x) { return x.due < D.today && !(x.done || x.state === 'done'); };

  // ---------- client texts ----------
  var T = {
    en: { tabs: ['Overview', 'Plan', 'Results'], goal: 'Our goal', track: 'On track', behind: 'Running late', next: 'Next deadline', wait: 'Waiting for you', none: 'Nothing needs your attention today.', ok: 'Approve', change: 'Ask for a change', changeQ: 'What should we change?', send: 'Send', cancel: 'Cancel', approved: 'Approved, thank you.', asked: 'Your request is with us.', camp: 'Campaigns', steps: '{a} of {b} steps done', news: 'Latest updates', planT: 'Strategic plan and deadlines', done: 'Done', due: 'Due', lateW: 'Late', res: 'Results by week', visits: 'Website visits from your market', replies: 'Enquiries from buyers', meetings: 'Meetings booked', total: 'in total', week: 'Week of', table: 'Show the numbers as a table', rep: 'Report for January 2027', out: 'Log out', team: 'Your team at Polylocal' },
    tw: { tabs: ['總覽', '計畫', '成果'], goal: '我們的目標', track: '進度正常', behind: '進度稍有延遲', next: '下一個期限', wait: '等待你的確認', none: '今天沒有需要你處理的事項。', ok: '確認', change: '提出修改', changeQ: '你希望我們修改什麼？', send: '送出', cancel: '取消', approved: '已確認，謝謝。', asked: '我們已收到你的修改需求。', camp: '行銷活動', steps: '已完成 {a}／{b} 個步驟', news: '最新進度', planT: '策略計畫與期限', done: '已完成', due: '期限', lateW: '延遲', res: '每週成果', visits: '目標市場的網站造訪數', replies: '買家詢問', meetings: '已安排的會議', total: '累計', week: '當週', table: '以表格顯示數據', rep: '2027 年 1 月報告', out: '登出', team: '你的 Polylocal 團隊' },
    cn: { tabs: ['总览', '计划', '成果'], goal: '我们的目标', track: '进度正常', behind: '进度稍有延迟', next: '下一个期限', wait: '等待你的确认', none: '今天没有需要你处理的事项。', ok: '确认', change: '提出修改', changeQ: '你希望我们修改什么？', send: '提交', cancel: '取消', approved: '已确认，谢谢。', asked: '我们已收到你的修改需求。', camp: '营销活动', steps: '已完成 {a}／{b} 个步骤', news: '最新进度', planT: '战略计划与期限', done: '已完成', due: '期限', lateW: '延迟', res: '每周成果', visits: '目标市场的网站访问量', replies: '买家询盘', meetings: '已安排的会议', total: '累计', week: '当周', table: '以表格显示数据', rep: '2027 年 1 月报告', out: '退出登录', team: '你的 Polylocal 团队' },
  };

  // ---------- small pieces ----------
  var sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
  function bar(a, b) { return '<span class="meter" aria-hidden="true"><i style="width:' + Math.round(100 * a / Math.max(b, 1)) + '%"></i></span>'; }
  function tag(kind, text) { return '<span class="tag ' + kind + '">' + esc(text) + '</span>'; }
  function shell(name, tabs, body, extra) {
    var keys = Object.keys(tabs);
    if (keys.indexOf(V.tab) < 0) V.tab = keys[0];
    return '<header class="top"><div class="in"><img src="/assets/logos/polylocal.png" alt="Polylocal" width="128" height="32"><nav aria-label="Portal">' +
      keys.map(function (k) { return '<button type="button" data-tab="' + k + '"' + (V.tab === k ? ' aria-current="page"' : '') + '>' + tabs[k] + '</button>'; }).join('') +
      '</nav><div class="who">' + (extra || '') + '<span>' + esc(name) + '</span></div></div></header><main class="in">' + body[V.tab]() + '</main>';
  }
  function chart(c, key, name) {
    var v = c.stats[key], W = 340, H = 150, max = Math.max.apply(null, v.concat([4])), n = v.length, step = W / n, bw = Math.min(24, step - 8);
    var bars = v.map(function (x, i) {
      var h = x / max * (H - 24), cx = i * step + step / 2, top = H - h, r = Math.min(4, h);
      var d = 'M' + (cx - bw / 2) + ' ' + H + 'V' + (top + r) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'h' + (bw - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'V' + H + 'z';
      return '<g class="col" tabindex="0" role="img" aria-label="' + esc(T[V.lang].week + ' ' + day(c.weeks[i]) + ': ' + x) + '" data-tip="' + esc(T[V.lang].week + ' ' + day(c.weeks[i])) + '" data-val="' + x + '"><rect x="' + i * step + '" y="0" width="' + step + '" height="' + H + '" fill="transparent"/>' + (h ? '<path d="' + d + '"/>' : '') + (i === n - 1 ? '<text x="' + cx + '" y="' + (top - 7) + '" text-anchor="middle">' + x + '</text>' : '') + '</g>';
    }).join('');
    return '<figure class="chart"><figcaption>' + esc(name) + '</figcaption><p class="big">' + sum(v).toLocaleString('en') + ' <small>' + T[V.lang].total + '</small></p><svg viewBox="0 0 ' + W + ' ' + (H + 22) + '">' + '<path class="base" d="M0 ' + H + 'H' + W + '"/>' + bars +
      '<text class="ax" x="' + step / 2 + '" y="' + (H + 17) + '" text-anchor="middle">' + day(c.weeks[0]) + '</text><text class="ax" x="' + (W - step / 2) + '" y="' + (H + 17) + '" text-anchor="middle">' + day(c.weeks[n - 1]) + '</text></svg></figure>';
  }

  // ---------- client ----------
  function client() {
    var c = D.client, t = T[V.lang];
    var open = c.plan.filter(function (m) { return !m.done; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
    var isLate = open.some(late);
    var body = {
      overview: function () {
        var wait = c.approvals.filter(function (a) { return a.state === 'open'; });
        var chans = Object.keys(D.channels).filter(function (k) { return k !== 'plan' && c.plan.some(function (m) { return m.ch === k; }); });
        return '<div class="intro"><h1>' + esc(c.name) + ', ' + esc(L(c.market)) + '</h1><p class="lead">' + tag(isLate ? 'warn' : 'good', isLate ? t.behind : t.track) + (open[0] ? '<span>' + t.next + (V.lang === 'en' ? ': ' : '：') + '<b>' + day(open[0].due) + '</b>, ' + esc(L(open[0].name)) + '</span>' : '') + '</p></div>' +
          '<section class="ask' + (wait.length ? '' : ' empty') + '"><h2>' + t.wait + '</h2>' + (wait.length ? wait.map(function (a) { return '<div class="ask-row"><div><h3>' + esc(L(a.name)) + '</h3><p>' + esc(L(a.why)) + '</p></div><div class="acts"><button type="button" class="btn" data-approve="' + a.id + '">' + t.ok + '</button><button type="button" class="btn line" data-change="' + a.id + '">' + t.change + '</button></div></div>'; }).join('') : '<p>' + t.none + '</p>') + '</section>' +
          '<div class="two"><section><h2>' + t.camp + '</h2><ul class="camps">' + chans.map(function (k) { var ms = c.plan.filter(function (m) { return m.ch === k; }), d = ms.filter(function (m) { return m.done; }).length, nx = ms.filter(function (m) { return !m.done; })[0]; return '<li><div><b>' + esc(L(D.channels[k])) + '</b><span>' + t.steps.replace('{a}', d).replace('{b}', ms.length) + '</span></div>' + bar(d, ms.length) + '<p>' + (nx ? esc(L(nx.name)) + (V.lang === 'en' ? ', ' : '，') + day(nx.due) : t.done) + '</p></li>'; }).join('') + '</ul></section>' +
          '<section><h2>' + t.news + '</h2><ol class="feed">' + c.updates.map(function (u) { return '<li><time>' + day(u.date) + '</time><div><b>' + esc(L(D.channels[u.ch])) + '</b><p>' + esc(L(u.text)) + '</p></div></li>'; }).join('') + '</ol></section></div>';
      },
      plan: function () {
        return '<div class="intro"><h1>' + t.planT + '</h1><p class="goal"><span>' + t.goal + '</span>' + esc(L(c.goal)) + '</p></div><ol class="plan">' + c.plan.map(function (m) { return '<li class="' + (m.done ? 'done' : late(m) ? 'late' : '') + '"><time>' + day(m.due) + '</time><i aria-hidden="true"></i><div><b>' + esc(L(m.name)) + '</b><span>' + esc(L(D.channels[m.ch])) + '</span></div>' + (m.done ? tag('good', t.done) : late(m) ? tag('warn', t.lateW) : '') + '</li>'; }).join('') + '</ol>';
      },
      results: function () {
        var K = ['visits', 'replies', 'meetings'];
        return '<div class="intro"><h1>' + t.res + '</h1></div><div class="charts">' + K.map(function (k) { return chart(c, k, t[k]); }).join('') + '</div><details class="tbl"><summary>' + t.table + '</summary><div class="scroll"><table><thead><tr><th>' + t.week + '</th>' + K.map(function (k) { return '<th class="n">' + t[k] + '</th>'; }).join('') + '</tr></thead><tbody>' + c.weeks.map(function (w, i) { return '<tr><td>' + day(w) + '</td>' + K.map(function (k) { return '<td class="n">' + c.stats[k][i] + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></details><section class="report"><h2>' + t.rep + '</h2><p>' + esc(L(c.report)) + '</p></section>';
      },
    };
    var langs = langMenu();
    return shell(c.name, { overview: t.tabs[0], plan: t.tabs[1], results: t.tabs[2] }, body, langs);
  }

  // The bar on top, in the client's language.
  var BAR = { en: ['Demo with sample data. The company and the numbers are invented.', 'Start again', 'Back to the website', '/how-we-work'], tw: ['展示版，使用範例資料。公司與數字皆為虛構。', '重新開始', '回到網站', '/zh_TW/how-we-work'], cn: ['演示版，使用示例数据。公司和数字均为虚构。', '重新开始', '回到网站', '/zh_CN/how-we-work'] };
  function draw(top) {
    save();
    var b = BAR[V.lang];
    document.documentElement.lang = { en: 'en', tw: 'zh-TW', cn: 'zh-CN' }[V.lang];
    $('#note').textContent = b[0]; $('#reset').textContent = b[1]; $('#home').textContent = b[2]; $('#home').href = b[3];
    $('#app').innerHTML = client();
    if (top) window.scrollTo(0, 0);
  }
  var tt;
  function toast(m) { var e = $('#toast'); e.textContent = m; e.className = 'on'; clearTimeout(tt); tt = setTimeout(function () { e.className = ''; }, 3200); }
  function askChange(id) {
    var t = T[V.lang], d = $('#dlg');
    d.innerHTML = '<h2 id="dlg-t">' + t.changeQ + '</h2><form id="chg" data-id="' + id + '"><label class="full"><span class="sr">' + t.changeQ + '</span><textarea name="text" rows="4" required></textarea></label><div class="acts"><button class="btn">' + t.send + '</button><button type="button" class="btn line" data-close>' + t.cancel + '</button></div></form>';
    d.showModal();
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var s = b.dataset;
    if (b.id === 'reset') { var l = V.lang; fresh(); V.lang = l; draw(true); }
    else if (s.tab) { V.tab = s.tab; draw(true); }
    else if (s.lang) { V.lang = s.lang; draw(); }
    else if ('close' in s) $('#dlg').close();
    else if (s.approve) { by(D.client.approvals, s.approve).state = 'ok'; draw(); toast(T[V.lang].approved); }
    else if (s.change) askChange(s.change);
  });
  document.addEventListener('submit', function (e) {
    var f = e.target; e.preventDefault(); if (f.id !== 'chg') return;
    var text = f.elements.text.value.trim(); if (!text) return;
    by(D.client.approvals, f.dataset.id).state = 'change'; $('#dlg').close(); draw(); toast(T[V.lang].asked);
  });
  // chart tooltip
  var tip = document.createElement('div'); tip.className = 'tip'; document.body.appendChild(tip);
  function show(e) { var g = e.target.closest && e.target.closest('.col'); if (!g) { tip.style.display = 'none'; return; } tip.textContent = ''; var b = document.createElement('b'); b.textContent = g.dataset.val; tip.append(b, ' ' + g.dataset.tip); tip.style.display = 'block'; var r = g.getBoundingClientRect(); tip.style.left = Math.min(innerWidth - tip.offsetWidth - 8, Math.max(8, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px'; tip.style.top = (r.top + scrollY - 38) + 'px'; }
  document.addEventListener('pointerover', show); document.addEventListener('focusin', show);

  load(); var want = (location.hash || '').slice(1); if (T[want]) V.lang = want;
  draw();
})();
