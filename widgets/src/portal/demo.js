// Portal demo: client, freelancer and admin views on one set of sample data (portal-data.js).
// Nothing is sent anywhere. Changes live in this browser tab only.
(function () {
  var KEY = 'polylocal-portal-demo';
  var FRESH = JSON.stringify(window.PORTAL);
  var D, V;
  function load() { try { var s = JSON.parse(sessionStorage.getItem(KEY)); if (s) { D = s.D; V = s.V; return; } } catch (e) {} fresh(); }
  function fresh() { D = JSON.parse(FRESH); V = { role: '', tab: '', client: 'tools', me: 'lena', lang: 'en', fc: '', fp: '' }; }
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
  var L = function (o) { return o && o.en !== undefined ? (o[V.role === 'client' ? V.lang : 'en'] || o.en) : o; };
  var LOC = { en: 'en-GB', tw: 'zh-TW', cn: 'zh-CN' };
  function day(d) { return new Date(d + 'T12:00:00').toLocaleDateString(LOC[V.role === 'client' ? V.lang : 'en'], { day: 'numeric', month: V.role === 'client' && V.lang !== 'en' ? 'long' : 'short' }); }
  var late = function (x) { return x.due < D.today && !(x.done || x.state === 'done'); };
  var STATES = [['todo', 'To do'], ['doing', 'In progress'], ['review', 'With Polylocal'], ['done', 'Done']];
  var person = function (id) { var p = by(D.people, id); return p ? p.name : 'Nobody yet'; };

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
    var c = by(D.clients, V.client), t = T[V.lang];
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
    return (V.from === 'admin' ? '<div class="as in">You are seeing what ' + esc(c.name) + ' sees. <button type="button" class="link" data-back>Back to admin</button></div>' : '') + shell(c.name, { overview: t.tabs[0], plan: t.tabs[1], results: t.tabs[2] }, body, langs);
  }

  // ---------- tasks (freelancer and admin) ----------
  function card(x, admin) {
    return '<li class="card' + (late(x) ? ' late' : '') + '"><button type="button" data-open="' + x.id + '">' + esc(x.name) + '</button><p>' + esc(by(D.clients, x.client).name) + ', ' + esc(D.channels[x.ch].en) + '</p><p class="due">' + (x.state === 'done' ? 'Done' : (late(x) ? '<b>Late</b>, was due ' : 'Due ') + day(x.due)) + '</p>' +
      (admin ? '<label>Assigned to<select data-assign="' + x.id + '"><option value="">Nobody yet</option>' + D.people.map(function (p) { return '<option value="' + p.id + '"' + (p.id === x.who ? ' selected' : '') + '>' + esc(p.name) + ' (' + esc(p.langs) + ')</option>'; }).join('') + '</select></label>' : '') + '</li>';
  }
  function board(list, admin) {
    return '<div class="board">' + STATES.map(function (s) {
      var xs = list.filter(function (x) { return x.state === s[0]; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
      var title = s[0] === 'review' && admin ? 'To review' : s[1];
      return '<section><h2>' + title + ' <span>' + xs.length + '</span></h2><ul>' + (xs.map(function (x) { return card(x, admin); }).join('') || '<li class="nil">Nothing here</li>') + '</ul></section>';
    }).join('') + '</div>';
  }
  function freelancer() {
    var mine = D.tasks.filter(function (x) { return x.who === V.me; }), nx = mine.filter(function (x) { return x.state !== 'done' && x.state !== 'review'; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; })[0];
    var pick = '<label class="mini">Demo: log in as <select id="me">' + D.people.map(function (p) { return '<option value="' + p.id + '"' + (p.id === V.me ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></label>';
    return shell(person(V.me), { board: 'My tasks' }, { board: function () { return '<div class="intro"><h1>Hello ' + esc(person(V.me)) + '</h1><p class="lead"><span>' + (nx ? 'Next up: <b>' + esc(nx.name) + '</b>, ' + (late(nx) ? 'was due ' : 'due ') + day(nx.due) : 'You have no open tasks.') + '</span></p></div>' + board(mine, false); } }, pick);
  }

  // ---------- admin ----------
  function admin() {
    var body = {
      today: function () {
        var lates = D.tasks.filter(late), free = D.tasks.filter(function (x) { return !x.who && x.state !== 'done'; });
        return '<div class="intro"><h1>Today, ' + day(D.today) + '</h1></div><section class="ask' + (D.queue.length ? '' : ' empty') + '"><h2>Updates from freelancers to check</h2>' + (D.queue.map(function (q) {
          var x = by(D.tasks, q.task);
          return '<form class="rev" data-rev="' + q.id + '"><p class="src"><b>' + esc(person(q.who)) + '</b> on ' + esc(x.name) + ' (' + esc(by(D.clients, x.client).name) + ')</p><blockquote>' + esc(q.text) + '</blockquote><label>What the client will read<textarea rows="3" required>' + esc(q.text) + '</textarea></label><div class="acts"><button class="btn">Send to client</button><button type="button" class="btn line" data-internal="' + q.id + '">Keep it internal</button></div></form>';
        }).join('') || '<p>Nothing to check. Updates appear here when a freelancer sends one.</p>') + '</section>' +
          '<div class="two"><section><h2>Late</h2>' + mini(lates, 'No late tasks.') + '</section><section><h2>Not assigned</h2>' + mini(free, 'Every task has someone on it.') + '</section></div>' +
          '<section><h2>Clients</h2><div class="scroll"><table><thead><tr><th>Client</th><th>Market</th><th>Plan</th><th>Next deadline</th><th>Waiting for client</th><th></th></tr></thead><tbody>' + D.clients.map(function (c) {
            var d = c.plan.filter(function (m) { return m.done; }).length, n = c.plan.filter(function (m) { return !m.done; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; })[0], w = c.approvals.filter(function (a) { return a.state === 'open'; }).length;
            var ch = c.approvals.filter(function (a) { return a.state === 'change'; })[0];
            return '<tr><td><button type="button" class="link" data-client="' + c.id + '">' + esc(c.name) + '</button></td><td>' + esc(c.market.en) + '</td><td class="prog">' + bar(d, c.plan.length) + d + ' of ' + c.plan.length + '</td><td>' + (n ? day(n.due) + ' ' + (late(n) ? tag('warn', 'Late') : '') : 'None') + '</td><td>' + (ch ? tag('warn', 'Asked for a change') : w ? w + (w > 1 ? ' approvals' : ' approval') : 'Nothing') + '</td><td><button type="button" class="link" data-as="' + c.id + '">See as client</button></td></tr>';
          }).join('') + '</tbody></table></div></section>';
      },
      tasks: function () {
        var xs = D.tasks.filter(function (x) { return (!V.fc || x.client === V.fc) && (!V.fp || x.who === V.fp); });
        var opt = function (list, v, all) { return '<option value="">' + all + '</option>' + list.map(function (o) { return '<option value="' + o.id + '"' + (o.id === v ? ' selected' : '') + '>' + esc(o.name) + '</option>'; }).join(''); };
        return '<div class="intro row"><h1>Tasks</h1><div class="acts"><label class="mini">Client <select id="fc">' + opt(D.clients, V.fc, 'All') + '</select></label><label class="mini">Freelancer <select id="fp">' + opt(D.people, V.fp, 'All') + '</select></label><button type="button" class="btn" id="new">New task</button></div></div>' + board(xs, true);
      },
      clients: function () {
        var c = by(D.clients, V.client);
        return '<div class="intro row"><h1>' + esc(c.name) + '</h1><div class="acts"><label class="mini">Client <select id="cl">' + D.clients.map(function (o) { return '<option value="' + o.id + '"' + (o.id === c.id ? ' selected' : '') + '>' + esc(o.name) + '</option>'; }).join('') + '</select></label><button type="button" class="btn line" data-as="' + c.id + '">See as client</button></div></div>' +
          c.approvals.filter(function (a) { return a.state === 'change'; }).map(function (a) { return '<section class="ask"><h2>The client asked for a change</h2><p><b>' + esc(a.name.en) + '</b></p><blockquote>' + esc(a.note) + '</blockquote><button type="button" class="btn" data-resend="' + a.id + '">Changed, ask again</button></section>'; }).join('') +
          '<div class="two"><section><h2>Plan and deadlines</h2><ul class="edit">' + c.plan.map(function (m) { return '<li><label><input type="checkbox" data-ms="' + m.id + '"' + (m.done ? ' checked' : '') + '> <span>' + esc(m.name.en) + '</span></label><input type="date" value="' + m.due + '" data-due="' + m.id + '" aria-label="Deadline for ' + esc(m.name.en) + '"></li>'; }).join('') + '</ul></section>' +
          '<section><h2>Write to the client</h2><form id="post"><label>Campaign<select name="ch">' + Object.keys(D.channels).map(function (k) { return '<option value="' + k + '">' + D.channels[k].en + '</option>'; }).join('') + '</select></label><label>Update<textarea name="text" rows="4" required></textarea></label><button class="btn">Send update</button></form><h2 class="sub">Already sent</h2><ol class="feed">' + c.updates.map(function (u) { return '<li><time>' + day(u.date) + '</time><div><p>' + esc(L(u.text)) + '</p></div></li>'; }).join('') + '</ol></section></div>';
      },
      people: function () {
        return '<div class="intro"><h1>Freelancers</h1></div><div class="scroll"><table><thead><tr><th>Name</th><th>Languages</th><th>Does</th><th class="n">Open tasks</th><th class="n">Late</th><th></th></tr></thead><tbody>' + D.people.map(function (p) { var xs = D.tasks.filter(function (x) { return x.who === p.id && x.state !== 'done'; }), l = xs.filter(late).length; return '<tr><td><b>' + esc(p.name) + '</b></td><td>' + esc(p.langs) + '</td><td>' + esc(p.does) + '</td><td class="n">' + xs.length + '</td><td class="n">' + (l || 0) + '</td><td><button type="button" class="link" data-tasks="' + p.id + '">See tasks</button></td></tr>'; }).join('') + '</tbody></table></div>';
      },
    };
    return shell('Polylocal', { today: 'Today' + (D.queue.length ? ' <em>' + D.queue.length + '</em>' : ''), tasks: 'Tasks', clients: 'Clients', people: 'Freelancers' }, body);
  }
  function mini(xs, none) { return xs.length ? '<ul class="minis">' + xs.map(function (x) { return '<li><button type="button" class="link" data-open="' + x.id + '">' + esc(x.name) + '</button><span>' + esc(by(D.clients, x.client).name) + ', ' + esc(person(x.who)) + ', due ' + day(x.due) + '</span></li>'; }).join('') + '</ul>' : '<p class="nil">' + none + '</p>'; }

  // ---------- start ----------
  function start() {
    return '<main class="in start"><img src="/assets/logos/polylocal.png" alt="Polylocal" width="160" height="40"><h1>One portal, three logins</h1><p class="lead">Choose who you are. In the real version, your login decides this.</p><div class="doors">' +
      [['client', 'Client', 'Sees the plan, the deadlines, the progress of each campaign and the results. Approves texts. In English, 繁體 or 简体.'], ['freelancer', 'Freelancer', 'Sees only the tasks assigned to them. Sends updates, which go to you first.'], ['admin', 'Admin', 'Sees everything. Assigns tasks, moves deadlines, checks updates and sends them to clients.']].map(function (d) { return '<button type="button" data-role="' + d[0] + '"><b>' + d[1] + '</b><span>' + d[2] + '</span></button>'; }).join('') + '</div></main>';
  }

  function draw(top) {
    save();
    document.documentElement.lang = V.role === 'client' ? { en: 'en', tw: 'zh-TW', cn: 'zh-CN' }[V.lang] : 'en';
    $('#roles').innerHTML = [['client', 'Client'], ['freelancer', 'Freelancer'], ['admin', 'Admin']].map(function (r) { return '<button type="button" data-role="' + r[0] + '" aria-pressed="' + (V.role === r[0]) + '">' + r[1] + '</button>'; }).join('');
    $('#app').innerHTML = ({ client: client, freelancer: freelancer, admin: admin }[V.role] || start)();
    if (top) window.scrollTo(0, 0);
  }
  var tt;
  function toast(m) { var e = $('#toast'); e.textContent = m; e.className = 'on'; clearTimeout(tt); tt = setTimeout(function () { e.className = ''; }, 3200); }
  function publish(clientId, ch, text) { by(D.clients, clientId).updates.unshift({ date: D.today, ch: ch, text: text }); }

  function openTask(id) {
    var x = by(D.tasks, id), adm = V.role === 'admin', d = $('#dlg');
    d.innerHTML = '<form method="dialog"><button class="x" value="close" aria-label="Close" formnovalidate>×</button></form><h2 id="dlg-t">' + esc(x.name) + '</h2><p class="meta">' + esc(by(D.clients, x.client).name) + ', ' + esc(D.channels[x.ch].en) + ', due ' + day(x.due) + (adm ? ', ' + esc(person(x.who)) : '') + '</p><h3>Brief</h3><p>' + esc(x.brief || 'No brief yet.') + '</p>' +
      (x.log.length ? '<h3>Notes</h3><ul class="log">' + x.log.map(function (n) { return '<li><b>' + esc(n.by) + '</b> ' + esc(n.text) + '</li>'; }).join('') + '</ul>' : '') +
      '<form id="upd" data-id="' + x.id + '"><label>' + (adm ? 'Note for the freelancer' : 'Your update, in English') + '<textarea name="text" rows="3"></textarea></label><label>Status<select name="state">' + STATES.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === x.state ? ' selected' : '') + '>' + (s[0] === 'review' ? (adm ? 'To review' : 'Ready for Polylocal to check') : s[1]) + '</option>'; }).filter(function (o) { return adm || o.indexOf('value="done"') < 0 || x.state === 'done'; }).join('') + '</select></label><button class="btn">' + (adm ? 'Save' : 'Send update') + '</button></form>';
    d.showModal();
  }
  function newTask() {
    var d = $('#dlg');
    d.innerHTML = '<form method="dialog"><button class="x" value="close" aria-label="Close" formnovalidate>×</button></form><h2 id="dlg-t">New task</h2><form id="add"><label>Task<input name="name" required></label><label>Client<select name="client">' + D.clients.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('') + '</select></label><label>Campaign<select name="ch">' + Object.keys(D.channels).map(function (k) { return '<option value="' + k + '">' + D.channels[k].en + '</option>'; }).join('') + '</select></label><label>Assigned to<select name="who"><option value="">Nobody yet</option>' + D.people.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + ' (' + esc(p.langs) + ')</option>'; }).join('') + '</select></label><label>Deadline<input type="date" name="due" value="2027-02-19" required></label><label class="full">Brief<textarea name="brief" rows="3"></textarea></label><button class="btn">Add task</button></form>';
    d.showModal();
  }
  function askChange(id) {
    var t = T[V.lang], d = $('#dlg');
    d.innerHTML = '<h2 id="dlg-t">' + t.changeQ + '</h2><form id="chg" data-id="' + id + '"><label class="full"><span class="sr">' + t.changeQ + '</span><textarea name="text" rows="4" required></textarea></label><div class="acts"><button class="btn">' + t.send + '</button><button type="button" class="btn line" data-close>' + t.cancel + '</button></div></form>';
    d.showModal();
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var s = b.dataset, c = by(D.clients, V.client);
    if (b.id === 'reset') { fresh(); draw(true); }
    else if (s.role) { V.role = s.role; V.tab = ''; V.from = ''; draw(true); }
    else if (s.tab) { V.tab = s.tab; draw(true); }
    else if (s.lang) { V.lang = s.lang; draw(); }
    else if (s.as) { V.client = s.as; V.role = 'client'; V.tab = ''; V.from = 'admin'; draw(true); }
    else if ('back' in s) { V.role = 'admin'; V.tab = 'clients'; V.from = ''; draw(true); }
    else if (s.client) { V.client = s.client; V.tab = 'clients'; draw(true); }
    else if (s.tasks) { V.fp = s.tasks; V.fc = ''; V.tab = 'tasks'; draw(true); }
    else if (s.open) openTask(s.open);
    else if (b.id === 'new') newTask();
    else if ('close' in s) $('#dlg').close();
    else if (s.approve) { by(c.approvals, s.approve).state = 'ok'; draw(); toast(T[V.lang].approved); }
    else if (s.change) askChange(s.change);
    else if (s.resend) { by(c.approvals, s.resend).state = 'open'; draw(); toast('Sent back to the client for approval.'); }
    else if (s.internal) { D.queue = D.queue.filter(function (q) { return q.id !== s.internal; }); draw(); toast('Kept internal. The client does not see it.'); }
  });
  document.addEventListener('change', function (e) {
    var x = e.target, s = x.dataset, c = by(D.clients, V.client);
    if (s.assign) { by(D.tasks, s.assign).who = x.value; draw(); toast(x.value ? 'Assigned to ' + person(x.value) + '.' : 'No longer assigned.'); }
    else if (x.id === 'me') { V.me = x.value; draw(); }
    else if (x.id === 'fc') { V.fc = x.value; draw(); }
    else if (x.id === 'fp') { V.fp = x.value; draw(); }
    else if (x.id === 'cl') { V.client = x.value; draw(); }
    else if (s.ms) { by(c.plan, s.ms).done = x.checked; save(); toast('Plan updated. The client sees it straight away.'); }
    else if (s.due && x.value) { by(c.plan, s.due).due = x.value; save(); toast('Deadline moved to ' + day(x.value) + '.'); }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target; if (f.method === 'dialog') return;
    e.preventDefault();
    var v = function (n) { return f.elements[n].value.trim(); };
    if (f.dataset.rev) {
      var q = by(D.queue, f.dataset.rev), x = by(D.tasks, q.task), text = $('textarea', f).value.trim(); if (!text) return;
      publish(x.client, x.ch, text); D.queue = D.queue.filter(function (y) { return y !== q; }); draw(); toast('Sent to ' + by(D.clients, x.client).name + '.');
    } else if (f.id === 'post') { if (!v('text')) return; publish(V.client, v('ch'), v('text')); draw(); toast('Update sent.'); }
    else if (f.id === 'upd') {
      var k = by(D.tasks, f.dataset.id), note = v('text'); k.state = v('state');
      if (note) { k.log.push({ by: V.role === 'admin' ? 'Polylocal' : person(V.me), text: note }); if (V.role !== 'admin') D.queue.unshift({ id: 'q' + Date.now(), task: k.id, who: V.me, date: D.today, text: note }); }
      $('#dlg').close(); draw(); toast(V.role === 'admin' ? 'Saved.' : note ? 'Sent to Polylocal.' : 'Status saved.');
    } else if (f.id === 'add') { if (!v('name')) return; D.tasks.push({ id: 't' + Date.now(), client: v('client'), ch: v('ch'), who: v('who'), due: v('due'), state: 'todo', name: v('name'), brief: v('brief'), log: [] }); $('#dlg').close(); draw(); toast('Task added.'); }
    else if (f.id === 'chg') { if (!v('text')) return; var a = by(by(D.clients, V.client).approvals, f.dataset.id); a.state = 'change'; a.note = v('text'); $('#dlg').close(); draw(); toast(T[V.lang].asked); }
  });
  // chart tooltip
  var tip = document.createElement('div'); tip.className = 'tip'; document.body.appendChild(tip);
  function show(e) { var g = e.target.closest && e.target.closest('.col'); if (!g) { tip.style.display = 'none'; return; } tip.textContent = ''; var b = document.createElement('b'); b.textContent = g.dataset.val; tip.append(b, ' ' + g.dataset.tip); tip.style.display = 'block'; var r = g.getBoundingClientRect(); tip.style.left = Math.min(innerWidth - tip.offsetWidth - 8, Math.max(8, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px'; tip.style.top = (r.top + scrollY - 38) + 'px'; }
  document.addEventListener('pointerover', show); document.addEventListener('focusin', show);

  load(); draw();
})();
