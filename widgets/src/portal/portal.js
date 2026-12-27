// The portal: login, client view, freelancer view and admin view.
// The server (worker/portal.js) decides what each person receives and may change. This file only shows it.
(function () {
  var S = null, V = { tab: '', client: '', as: '', fc: '', fp: '', lang: 'en', sub: { projects: 'clients', books: 'overview' }, yr: '', src: '', cat: '', ids: null, note: '', leads: 'open', step: 'email', email: '', err: '' };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var by = function (l, id) { return l.filter(function (x) { return x.id === id; })[0]; };
  var CH = {
    en: { plan: 'Strategy', list: 'Buyer list', linkedin: 'LinkedIn', email: 'Email marketing', seo: 'SEO', ads: 'Paid ads' },
    tw: { plan: '策略', list: '買家名單', linkedin: 'LinkedIn', email: '電子報行銷', seo: 'SEO', ads: '廣告投放' },
    cn: { plan: '策略', list: '买家名单', linkedin: 'LinkedIn', email: '邮件营销', seo: '谷歌 SEO', ads: '广告投放' },
  };
  var LANG = [['en', 'EN', 'English'], ['tw', '繁', '繁體中文'], ['cn', '简', '简体中文']], HTML = { en: 'en', tw: 'zh-TW', cn: 'zh-CN' }, LOC = { en: 'en-GB', tw: 'zh-TW', cn: 'zh-CN' };
  var T = {
    en: { login: 'Log in to your portal', intro: 'Enter your email address. We send you a six-digit code, so there is no password to remember.', email: 'Email address', get: 'Send me a code', sent: 'Check your email', sentP: 'If {x} has access, a code is on its way. It works for 10 minutes.', code: 'Six-digit code', enter: 'Log in', other: 'Use another address', help: 'No access yet, or no email? Write to contact@polylocal.eu.', site: 'Back to the website',
      e: { wrong_code: 'This code is not right or no longer works. Check it, or ask for a new one.', slow_down: 'Too many tries. Please wait 15 minutes and try again.', bad_email: 'Please enter a valid email address.', net: 'No connection. Please try again.', other: 'Something went wrong. Please try again.' },
      tabs: ['Overview', 'Plan', 'Results', 'Reports'], goal: 'Our goal', track: 'On track', behind: 'Running late', next: 'Next deadline: ', wait: 'Waiting for you', none: 'Nothing needs your attention today.', ok: 'Approve', change: 'Ask for a change', changeQ: 'What should we change?', send: 'Send', cancel: 'Cancel', approved: 'Approved, thank you.', asked: 'Your request is with us.', see: 'Open the document', camp: 'Campaigns', steps: '{a} of {b} steps done', news: 'Latest updates', noNews: 'Your first update will appear here.', planT: 'Strategic plan and deadlines', noPlan: 'We are preparing your plan. It will appear here.', done: 'Done', late: 'Late', res: 'Results by week', noRes: 'The first numbers appear here once your campaigns are running.', visits: 'Website visits from your market', replies: 'Enquiries from buyers', meetings: 'Meetings booked', total: 'in total', week: 'Week of', table: 'Show the numbers as a table', rep: 'Reports', noRep: 'Your first report will appear here.', out: 'Log out', sep: ', ' },
    tw: { login: '登入專案平台', intro: '輸入你的電子郵件，我們會寄給你六位數驗證碼，不需要記密碼。', email: '電子郵件', get: '寄送驗證碼', sent: '請查看你的信箱', sentP: '如果 {x} 已開通權限，驗證碼正在寄送中，10 分鐘內有效。', code: '六位數驗證碼', enter: '登入', other: '使用其他電子郵件', help: '尚未開通或沒有收到郵件？請寫信至 contact@polylocal.eu。', site: '返回網站',
      e: { wrong_code: '驗證碼不正確或已失效，請再確認一次，或重新取得驗證碼。', slow_down: '嘗試次數過多，請等待 15 分鐘後再試。', bad_email: '請輸入有效的電子郵件。', net: '無法連線，請再試一次。', other: '發生錯誤，請再試一次。' },
      tabs: ['總覽', '計畫', '成果', '報告'], goal: '我們的目標', track: '進度正常', behind: '進度稍有延遲', next: '下一個期限：', wait: '等待你的確認', none: '今天沒有需要你處理的事項。', ok: '確認', change: '提出修改', changeQ: '你希望我們修改什麼？', send: '送出', cancel: '取消', approved: '已確認，謝謝。', asked: '我們已收到你的修改需求。', see: '開啟文件', camp: '行銷活動', steps: '已完成 {a}／{b} 個步驟', news: '最新進度', noNews: '第一則進度更新會顯示在這裡。', planT: '策略計畫與期限', noPlan: '我們正在準備你的計畫，完成後會顯示在這裡。', done: '已完成', late: '延遲', res: '每週成果', noRes: '行銷活動開始後，數據會顯示在這裡。', visits: '目標市場的網站造訪數', replies: '買家詢問', meetings: '已安排的會議', total: '累計', week: '當週', table: '以表格顯示數據', rep: '報告', noRep: '第一份報告會顯示在這裡。', out: '登出', sep: '，' },
    cn: { login: '登录项目平台', intro: '输入你的邮箱，我们会发给你六位数验证码，不需要记密码。', email: '邮箱', get: '发送验证码', sent: '请查看你的邮箱', sentP: '如果 {x} 已开通权限，验证码正在发送中，10 分钟内有效。', code: '六位数验证码', enter: '登录', other: '使用其他邮箱', help: '尚未开通或没有收到邮件？请写信至 contact@polylocal.eu。', site: '返回网站',
      e: { wrong_code: '验证码不正确或已失效，请再确认一次，或重新获取验证码。', slow_down: '尝试次数过多，请等待 15 分钟后再试。', bad_email: '请输入有效的邮箱。', net: '无法连接，请再试一次。', other: '发生错误，请再试一次。' },
      tabs: ['总览', '计划', '成果', '报告'], goal: '我们的目标', track: '进度正常', behind: '进度稍有延迟', next: '下一个期限：', wait: '等待你的确认', none: '今天没有需要你处理的事项。', ok: '确认', change: '提出修改', changeQ: '你希望我们修改什么？', send: '提交', cancel: '取消', approved: '已确认，谢谢。', asked: '我们已收到你的修改需求。', see: '打开文件', camp: '营销活动', steps: '已完成 {a}／{b} 个步骤', news: '最新进度', noNews: '第一条进度更新会显示在这里。', planT: '战略计划与期限', noPlan: '我们正在准备你的计划，完成后会显示在这里。', done: '已完成', late: '延迟', res: '每周成果', noRes: '营销活动开始后，数据会显示在这里。', visits: '目标市场的网站访问量', replies: '买家询盘', meetings: '已安排的会议', total: '累计', week: '当周', table: '以表格显示数据', rep: '报告', noRep: '第一份报告会显示在这里。', out: '退出登录', sep: '，' },
  };
  var ERR = { missing: 'Please fill in every required field.', too_long: 'That text is too long.', bad_date: 'Please choose a valid date.', bad_number: 'Please enter whole numbers.', bad_link: 'Links must start with https://', bad_email: 'Please enter a valid email address.', email_taken: 'Another login already uses this email address.', name_differs: 'The name does not match, so nothing was deleted.', not_found: 'This no longer exists. The page has been refreshed.', not_sent: 'The email could not be sent.', slow_down: 'That was done a moment ago. Please wait a little.', bad_amount: 'Please enter an amount, for example 125.50.', bad_country: 'Please use the two-letter country code, for example TW.', already_lead: 'This one is already in your leads.', already_client: 'This lead already has a client page.', page_unreadable: 'That page could not be read. Check the link, or fill in the form by hand.', no_keys: 'No account is connected yet. See Connections.', not_wise: 'This is not a Wise balance statement in CSV. In Wise, choose Statements and reports, then Statement, then CSV.', one_currency: 'Please upload one currency at a time.', wise_sums: 'The balances in this file do not add up, so nothing was added. Please download the statement again without changing it.', no_readers: 'Nobody has this tag yet, so there is no one to send to.', count_changed: 'The number of subscribers has just changed. Please check and send again.' };

  // The admin and freelancers work in English; a client (or the admin looking as a client) in the client's language.
  var LANG_MENU = [['en', 'English', 'en'], ['tw', '繁體中文', 'zh-TW'], ['cn', '简体中文', 'zh-CN']];
  // Language menu: shows the current language, opens on click.
  function langMenu() {
    var cur = LANG_MENU.filter(function (l) { return l[0] === V.lang; })[0];
    return '<details class="langs"><summary aria-label="Language: ' + cur[1] + '">' + cur[1] + '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg></summary><div>' + LANG_MENU.map(function (l) { return '<button type="button" class="lng" lang="' + l[2] + '" data-lang="' + l[0] + '"' + (V.lang === l[0] ? ' aria-current="true"' : '') + '>' + l[1] + '</button>'; }).join('') + '</div></details>';
  }
  document.addEventListener('click', function (e) { document.querySelectorAll('details.langs[open]').forEach(function (d) { if (!d.contains(e.target)) d.removeAttribute('open'); }); });
  document.addEventListener('keydown', function (e) { var d = e.key === 'Escape' && document.querySelector('details.langs[open]'); if (d) { d.removeAttribute('open'); d.querySelector('summary').focus(); } });
  function L() { return !S || S.me.role === 'client' || V.as ? V.lang : 'en'; }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var today = function () { return iso(new Date()); };
  function monday() { var d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return iso(d); }
  function day(s) { var d = new Date(s + 'T12:00:00'), o = { day: 'numeric', month: L() === 'en' ? 'short' : 'long' }; if (d.getFullYear() !== new Date().getFullYear()) o.year = 'numeric'; return d.toLocaleDateString(LOC[L()], o); }
  function when(t) { return t ? new Date(t * 1000).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Never'; }
  var late = function (x) { return x.due < today() && !(x.done || x.state === 'done'); };
  var STATES = [['todo', 'To do'], ['doing', 'In progress'], ['review', 'To review'], ['done', 'Done']];
  var free = function () { return S.users.filter(function (u) { return u.role === 'freelancer'; }); };
  var person = function (id) { var p = id && by(S.users, id); return p ? p.name : 'Nobody yet'; };
  var opts = function (list, v, first) { return (first == null ? '' : '<option value="">' + esc(first) + '</option>') + list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); };
  var chans = function (v) { return opts(Object.keys(CH.en).map(function (k) { return [k, CH.en[k]]; }), v); };
  var clientsO = function (v, f) { return opts(S.clients.map(function (c) { return [c.id, c.name]; }), v, f); };
  var ext = function (u, label) { return /^https:\/\//.test(u || '') ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + '</a>' : ''; };
  var bar = function (a, b) { return '<progress max="' + Math.max(b, 1) + '" value="' + a + '" aria-hidden="true"></progress>'; };
  var tag = function (k, t) { return '<span class="tag ' + k + '">' + esc(t) + '</span>'; };
  var btn = function (attr, label, cls) { return '<button type="button" class="' + (cls || 'link') + '" ' + attr + '>' + esc(label) + '</button>'; };
  var field = function (label, html, full) { return '<label' + (full ? ' class="full"' : '') + '>' + esc(label) + html + '</label>'; };
  var inp = function (n, v, more) { return '<input name="' + n + '" value="' + esc(v) + '" ' + (more || '') + '>'; };
  var area = function (n, v, rows, more) { return '<textarea name="' + n + '" rows="' + rows + '" ' + (more || '') + '>' + esc(v) + '</textarea>'; };

  // ---------- server ----------
  function call(what, body) {
    return fetch('/api/portal/' + what, body ? { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { credentials: 'same-origin' })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw { code: j.error, status: r.status }; return j; }); }, function () { throw { code: 'net' }; });
  }
  function act(action, data, done, after) {
    var b = { action: action }; for (var k in data) b[k] = data[k];
    return call('do', b).then(function (j) {
      S = j; if (after !== false && $('#dlg').open) $('#dlg').close(); draw();
      toast(action.indexOf('letter.') === 0 && j.warn ? 'Sending stopped. Nobody gets it twice: click “Continue sending” to go on.' : j.warn === 'no_login' ? 'Saved. No email was sent: this client has no active login yet.' : j.warn ? 'Saved, but the email could not be sent.' : done);
    }).catch(function (e) {
      if (e.status === 401) { S = null; V.step = 'email'; if ($('#dlg').open) $('#dlg').close(); draw(); return; }
      toast((L() === 'en' && ERR[e.code]) || T[L()].e[e.code] || T[L()].e.other);
      if (e.code === 'not_found') load();
    });
  }
  function load() { return call('state').then(function (j) { S = j; if (j.me.role === 'client') V.lang = j.me.lang; draw(); }).catch(function (e) { S = null; if (e.status !== 401) V.err = e.code || 'other'; draw(); }); }

  // ---------- login ----------
  function login() {
    var t = T[V.lang], err = V.err ? '<p class="err" role="alert">' + esc(t.e[V.err] || t.e.other) + '</p>' : '';
    return '<main class="login"><div><img src="/assets/logos/polylocal.png" alt="Polylocal" width="144" height="36">' + (V.step === 'email'
      ? '<h1>' + t.login + '</h1><p>' + t.intro + '</p><form id="f-email">' + field(t.email, inp('email', V.email, 'type="email" autocomplete="email" required maxlength="200" autofocus')) + err + '<button class="btn">' + t.get + '</button></form>'
      : '<h1>' + t.sent + '</h1><p>' + esc(t.sentP).replace('{x}', '<b>' + esc(V.email) + '</b>') + '</p><form id="f-code">' + field(t.code, inp('code', '', 'inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{6,7}" maxlength="7" required autofocus')) + err + '<button class="btn">' + t.enter + '</button></form><div class="more">' + btn('data-other', t.other) + '</div>') +
      '<p class="nil">' + t.help + '</p>' + langMenu() + '</div></main>';
  }

  // ---------- frame ----------
  function shell(name, tabs, body, extra) {
    var keys = Object.keys(tabs); if (keys.indexOf(V.tab) < 0) V.tab = keys[0];
    return '<header class="top"><div class="in"><img src="/assets/logos/polylocal.png" alt="Polylocal" width="128" height="32"><nav aria-label="Portal">' + keys.map(function (k) { return '<button type="button" data-tab="' + k + '"' + (V.tab === k ? ' aria-current="page"' : '') + '>' + tabs[k] + '</button>'; }).join('') + '</nav><div class="who">' + (extra || '') + '<span>' + esc(name) + '</span>' + (V.as ? '' : btn('data-out', T[L()].out)) + '</div></div></header><main class="in">' + body[V.tab]() + '</main>';
  }
  function chart(c, key, name, t) {
    var w = c.weeks.slice(-12), v = w.map(function (x) { return x[key]; }), W = 340, H = 150, max = Math.max.apply(null, v.concat([4])), n = v.length, step = W / n, bw = Math.min(24, step - 6);
    var bars = v.map(function (x, i) {
      var h = x / max * (H - 24), cx = i * step + step / 2, top = H - h, r = Math.min(4, h), d = 'M' + (cx - bw / 2) + ' ' + H + 'V' + (top + r) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'h' + (bw - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'V' + H + 'z', lab = t.week + ' ' + day(w[i].week);
      return '<g class="col" tabindex="0" role="img" aria-label="' + esc(lab + ': ' + x) + '" data-tip="' + esc(lab) + '" data-val="' + x + '"><rect x="' + i * step + '" y="0" width="' + step + '" height="' + H + '" fill="transparent"/>' + (h ? '<path d="' + d + '"/>' : '') + (i === n - 1 ? '<text x="' + cx + '" y="' + (top - 7) + '" text-anchor="middle">' + x + '</text>' : '') + '</g>';
    }).join('');
    var all = c.weeks.reduce(function (a, x) { return a + x[key]; }, 0);
    return '<figure class="chart"><figcaption>' + esc(name) + '</figcaption><p class="big">' + all.toLocaleString('en') + ' <small>' + t.total + '</small></p><svg viewBox="0 0 ' + W + ' ' + (H + 22) + '"><path class="base" d="M0 ' + H + 'H' + W + '"/>' + bars + '<text class="ax" x="' + (n > 1 ? step / 2 : W / 2) + '" y="' + (H + 17) + '" text-anchor="middle">' + day(w[0].week) + '</text>' + (n > 1 ? '<text class="ax" x="' + (W - step / 2) + '" y="' + (H + 17) + '" text-anchor="middle">' + day(w[n - 1].week) + '</text>' : '') + '</svg></figure>';
  }

  // ---------- client ----------
  function client(c, preview) {
    var t = T[V.lang], open = c.steps.filter(function (m) { return !m.done; }), late1 = open.some(late);
    var body = {
      overview: function () {
        var wait = c.approvals.filter(function (a) { return a.state === 'open'; }), ks = Object.keys(CH.en).filter(function (k) { return c.steps.some(function (m) { return m.ch === k; }); });
        return '<div class="intro"><h1>' + esc(c.name) + (c.market ? t.sep + esc(c.market) : '') + '</h1>' + (c.steps.length ? '<p class="lead">' + tag(late1 ? 'warn' : 'good', late1 ? t.behind : t.track) + (open[0] ? '<span>' + t.next + '<b>' + day(open[0].due) + '</b>' + t.sep + esc(open[0].name) + '</span>' : '') + '</p>' : '') + '</div>' +
          '<section class="ask' + (wait.length ? '' : ' empty') + '"><h2>' + t.wait + '</h2>' + (wait.map(function (a) { return '<div class="ask-row"><div><h3>' + esc(a.name) + '</h3><p>' + esc(a.why) + ' ' + ext(a.link, t.see) + '</p></div>' + (preview ? '' : '<div class="acts">' + btn('data-approve="' + a.id + '"', t.ok, 'btn') + btn('data-change="' + a.id + '"', t.change, 'btn line') + '</div>') + '</div>'; }).join('') || '<p>' + t.none + '</p>') + '</section>' +
          '<div class="two"><section><h2>' + t.camp + '</h2>' + (ks.length ? '<ul class="camps">' + ks.map(function (k) { var ms = c.steps.filter(function (m) { return m.ch === k; }), d = ms.filter(function (m) { return m.done; }).length, nx = ms.filter(function (m) { return !m.done; })[0]; return '<li><div><b>' + esc(CH[V.lang][k]) + '</b><span>' + t.steps.replace('{a}', d).replace('{b}', ms.length) + '</span></div>' + bar(d, ms.length) + '<p>' + (nx ? esc(nx.name) + t.sep + day(nx.due) : t.done) + '</p></li>'; }).join('') + '</ul>' : '<p class="nil">' + t.noPlan + '</p>') + '</section>' +
          '<section><h2>' + t.news + '</h2>' + (c.updates.length ? '<ol class="feed">' + c.updates.slice(0, 20).map(function (u) { return '<li><time>' + day(u.date) + '</time><div><b>' + esc(CH[V.lang][u.ch]) + '</b><p>' + esc(u.text) + '</p></div></li>'; }).join('') + '</ol>' : '<p class="nil">' + t.noNews + '</p>') + '</section></div>';
      },
      plan: function () { return '<div class="intro"><h1>' + t.planT + '</h1>' + (c.goal ? '<p class="goal"><span>' + t.goal + '</span>' + esc(c.goal) + '</p>' : '') + '</div>' + (c.steps.length ? '<ol class="plan">' + c.steps.map(function (m) { return '<li class="' + (m.done ? 'done' : late(m) ? 'late' : '') + '"><time>' + day(m.due) + '</time><i aria-hidden="true"></i><div><b>' + esc(m.name) + '</b><span>' + esc(CH[V.lang][m.ch]) + '</span></div>' + (m.done ? tag('good', t.done) : late(m) ? tag('warn', t.late) : '') + '</li>'; }).join('') + '</ol>' : '<p class="nil">' + t.noPlan + '</p>'); },
      results: function () {
        var K = ['visits', 'replies', 'meetings']; if (!c.weeks.length) return '<div class="intro"><h1>' + t.res + '</h1></div><p class="nil">' + t.noRes + '</p>';
        return '<div class="intro"><h1>' + t.res + '</h1></div><div class="charts">' + K.map(function (k) { return chart(c, k, t[k], t); }).join('') + '</div><details class="tbl"><summary>' + t.table + '</summary><div class="scroll"><table><thead><tr><th>' + t.week + '</th>' + K.map(function (k) { return '<th class="n">' + t[k] + '</th>'; }).join('') + '</tr></thead><tbody>' + c.weeks.map(function (w) { return '<tr><td>' + day(w.week) + '</td>' + K.map(function (k) { return '<td class="n">' + w[k] + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></details>';
      },
      reports: function () { return '<div class="intro"><h1>' + t.rep + '</h1></div>' + (c.reports.length ? '<div>' + c.reports.map(function (r) { return '<article class="report"><time>' + day(r.date) + '</time><h3>' + esc(r.title) + '</h3><p>' + esc(r.body) + '</p>' + (r.link ? '<p>' + ext(r.link, t.see) + '</p>' : '') + '</article>'; }).join('') + '</div>' : '<p class="nil">' + t.noRep + '</p>'); },
    };
    var langs = langMenu();
    return (preview ? '<div class="as in">You are seeing what ' + esc(c.name) + ' sees. ' + btn('data-back', 'Back to admin') + '</div>' : '') + shell(preview ? c.name : S.me.name, { overview: t.tabs[0], plan: t.tabs[1], results: t.tabs[2], reports: t.tabs[3] }, body, langs);
  }

  // ---------- tasks ----------
  function card(x) {
    return '<li class="card' + (late(x) ? ' late' : '') + '"><button type="button" data-open="' + x.id + '">' + esc(x.name) + '</button><p>' + esc(x.client_name || by(S.clients, x.client_id).name) + ', ' + CH.en[x.ch] + '</p>' + (S.me.role === 'admin' ? '<p>' + esc(person(x.who)) + '</p>' : '') + '<p class="due">' + (x.state === 'done' ? 'Done' : (late(x) ? '<b>Late</b>, was due ' : 'Due ') + day(x.due)) + '</p></li>';
  }
  function board(list) {
    return '<div class="board">' + STATES.map(function (s) { var xs = list.filter(function (x) { return x.state === s[0]; }); return '<section><h2>' + (s[0] === 'review' && S.me.role !== 'admin' ? 'With Polylocal' : s[1]) + ' <span>' + xs.length + '</span></h2><ul>' + (xs.map(card).join('') || '<li class="nil">Nothing here</li>') + '</ul></section>'; }).join('') + '</div>';
  }
  function freelancer() {
    var nx = S.tasks.filter(function (x) { return x.state === 'todo' || x.state === 'doing'; })[0];
    return shell(S.me.name, { board: 'My tasks' }, { board: function () { return '<div class="intro"><h1>Hello ' + esc(S.me.name) + '</h1><p class="lead"><span>' + (nx ? 'Next up: <b>' + esc(nx.name) + '</b>, ' + (late(nx) ? 'was due ' : 'due ') + day(nx.due) : 'You have no open tasks.') + '</span></p></div>' + board(S.tasks); } });
  }

  // ---------- admin ----------
  function subs(tab, list, body) { // a second row of tabs inside one tab
    if (!list[V.sub[tab]]) V.sub[tab] = Object.keys(list)[0];
    return '<nav class="subs" aria-label="' + esc(tab === 'books' ? 'Accounting' : 'Projects') + '">' + Object.keys(list).map(function (k) { return '<button type="button" data-sub="' + k + '"' + (V.sub[tab] === k ? ' aria-current="page"' : '') + '>' + list[k] + '</button>'; }).join('') + '</nav>' + body[V.sub[tab]]();
  }
  function goClient() { V.tab = 'projects'; V.sub.projects = 'clients'; }
  function queue() { var q = []; S.tasks.forEach(function (x) { x.notes.forEach(function (n) { if (n.queued) q.push({ n: n, x: x }); }); }); return q; }
  function pick(id) { return by(S.clients, id) || S.clients[0]; }
  function noClients() { return '<div class="empty-s"><h2>Add your first client</h2><p>Create the company first. Then add its plan, updates and reports, and invite the people who may log in.</p>' + btn('data-dlg="client"', 'New client', 'btn') + '</div>'; }
  function admin() {
    var q = queue(), fresh = S.audits.concat(S.trainings).filter(function (a) { return a.state === 'new'; }).length;
    var mini = function (xs, none) { return xs.length ? '<ul class="minis">' + xs.map(function (x) { return '<li>' + btn('data-open="' + x.id + '"', x.name) + '<span>' + esc(by(S.clients, x.client_id).name) + ', ' + esc(person(x.who)) + ', due ' + day(x.due) + '</span></li>'; }).join('') + '</ul>' : '<p class="nil">' + none + '</p>'; };
    var body = {
      today: function () {
        if (!S.clients.length) return '<div class="intro"><h1>Welcome, ' + esc(S.me.name) + '</h1></div>' + follow() + noClients();
        return '<div class="intro"><h1>Today, ' + day(today()) + '</h1></div>' + follow() + '<section class="ask' + (q.length ? '' : ' empty') + '"><h2>Updates from freelancers to check</h2>' + (q.map(function (o) { return '<form class="rev" data-rev="' + o.n.id + '"><p class="src"><b>' + esc(o.n.by_name) + '</b> on ' + esc(o.x.name) + ' (' + esc(by(S.clients, o.x.client_id).name) + ')</p><blockquote>' + esc(o.n.text) + '</blockquote>' + field('What the client will read, in their language', area('text', o.n.text, 3, 'required maxlength="3000"')) + '<div class="acts"><button class="btn">Send to client</button>' + btn('data-keep="' + o.n.id + '"', 'Keep it internal', 'btn line') + '</div></form>'; }).join('') || '<p>Nothing to check.</p>') + '</section>' +
          '<section><h2>Clients</h2><div class="scroll"><table><thead><tr><th>Client</th><th>Market</th><th>Plan</th><th>Next deadline</th><th>Waiting for client</th><th></th></tr></thead><tbody>' + S.clients.map(function (c) {
            var d = c.steps.filter(function (m) { return m.done; }).length, n = c.steps.filter(function (m) { return !m.done; })[0], w = c.approvals.filter(function (a) { return a.state === 'open'; }).length, ch = c.approvals.some(function (a) { return a.state === 'change'; });
            return '<tr><td>' + btn('data-client="' + c.id + '"', c.name) + '</td><td>' + esc(c.market) + '</td><td class="prog">' + (c.steps.length ? bar(d, c.steps.length) + d + ' of ' + c.steps.length : 'No plan yet') + '</td><td>' + (n ? day(n.due) + ' ' + (late(n) ? tag('warn', 'Late') : '') : 'None') + '</td><td>' + (ch ? tag('warn', 'Asked for a change') : w ? w + (w > 1 ? ' approvals' : ' approval') : 'Nothing') + '</td><td>' + btn('data-as="' + c.id + '"', 'See as client') + '</td></tr>';
          }).join('') + '</tbody></table></div></section><div class="two"><section><h2>Late tasks</h2>' + mini(S.tasks.filter(late), 'No late tasks.') + '</section><section><h2>Not assigned</h2>' + mini(S.tasks.filter(function (x) { return !x.who && x.state !== 'done'; }), 'Every task has someone on it.') + '</section></div>';
      },
      clients: function () {
        var c = pick(V.client); if (!c) return '<div class="intro"><h1>Clients</h1></div>' + noClients(); V.client = c.id;
        var ppl = S.users.filter(function (u) { return u.client_id === c.id; });
        return '<div class="intro row"><h1>' + esc(c.name) + '</h1><div class="acts"><label class="mini">Client <select id="cl">' + clientsO(c.id) + '</select></label>' + btn('data-dlg="client" data-id="' + c.id + '"', 'Edit details', 'btn line') + btn('data-as="' + c.id + '"', 'See as client', 'btn line') + btn('data-dlg="client"', 'New client', 'btn') + '</div></div>' +
          (c.goal ? '<p class="nil">Goal: ' + esc(c.goal) + '</p>' : '') +
          c.approvals.filter(function (a) { return a.state === 'change'; }).map(function (a) { return '<section class="ask"><h2>The client asked for a change</h2><p><b>' + esc(a.name) + '</b></p><blockquote>' + esc(a.note) + '</blockquote>' + btn('data-again="' + a.id + '"', 'Changed, ask again', 'btn') + '</section>'; }).join('') +
          '<div class="two"><section class="box"><div class="head"><h2>Plan and deadlines</h2>' + btn('data-dlg="step"', 'Add a step') + '</div><ul class="edit">' + (c.steps.map(function (m) { return '<li><label><input type="checkbox" data-ms="' + m.id + '"' + (m.done ? ' checked' : '') + '> <span>' + esc(m.name) + '<small> ' + CH.en[m.ch] + '</small></span></label><span>' + day(m.due) + ' ' + (late(m) ? tag('warn', 'Late') : '') + ' ' + btn('data-dlg="step" data-id="' + m.id + '"', 'Edit') + '</span></li>'; }).join('') || '<li class="nil">No steps yet.</li>') + '</ul></section>' +
          '<section class="box"><div class="head"><h2>Updates</h2>' + btn('data-dlg="update"', 'Write an update') + '</div><ul class="lines">' + (c.updates.slice(0, 12).map(function (u) { return '<li><div class="grow"><p>' + esc(u.text) + '</p><small>' + day(u.date) + ', ' + CH.en[u.ch] + '</small></div>' + btn('data-del="update.delete" data-id="' + u.id + '"', 'Delete') + '</li>'; }).join('') || '<li class="nil">No updates yet.</li>') + '</ul></section>' +
          '<section class="box"><div class="head"><h2>Reports</h2>' + btn('data-dlg="report"', 'New report') + '</div><ul class="lines">' + (c.reports.map(function (r) { return '<li><div class="grow">' + esc(r.title) + '<small>' + day(r.date) + '</small></div>' + btn('data-dlg="report" data-id="' + r.id + '"', 'Edit') + '</li>'; }).join('') || '<li class="nil">No reports yet.</li>') + '</ul></section>' +
          '<section class="box"><div class="head"><h2>Numbers by week</h2>' + btn('data-dlg="week"', 'Add a week') + '</div><ul class="lines">' + (c.weeks.slice().reverse().slice(0, 12).map(function (w) { return '<li><div class="grow">Week of ' + day(w.week) + '<small>' + w.visits + ' visits, ' + w.replies + ' enquiries, ' + w.meetings + ' meetings</small></div>' + btn('data-dlg="week" data-id="' + w.week + '"', 'Edit') + '</li>'; }).join('') || '<li class="nil">No numbers yet.</li>') + '</ul></section>' +
          '<section class="box"><div class="head"><h2>Approvals</h2>' + btn('data-dlg="ask"', 'Ask for approval') + '</div><ul class="lines">' + (c.approvals.map(function (a) { return '<li><div class="grow">' + esc(a.name) + '<small>' + { open: 'Waiting for the client', ok: 'Approved', change: 'Change requested' }[a.state] + '</small></div>' + btn('data-del="ask.delete" data-id="' + a.id + '"', 'Delete') + '</li>'; }).join('') || '<li class="nil">Nothing asked yet.</li>') + '</ul></section>' +
          '<section class="box"><div class="head"><h2>Who can log in</h2>' + btn('data-dlg="user" data-role="client"', 'Add a login') + '</div>' + people(ppl, 'Nobody yet.') + '</section></div>';
      },
      tasks: function () {
        if (!S.clients.length) return '<div class="intro"><h1>Tasks</h1></div>' + noClients();
        var xs = S.tasks.filter(function (x) { return (!V.fc || x.client_id === V.fc) && (!V.fp || x.who === V.fp); });
        return '<div class="intro row"><h1>Tasks</h1><div class="acts"><label class="mini">Client <select id="fc">' + clientsO(V.fc, 'All') + '</select></label><label class="mini">Freelancer <select id="fp">' + opts(free().map(function (p) { return [p.id, p.name]; }), V.fp, 'All') + '</select></label>' + btn('data-dlg="task"', 'New task', 'btn') + '</div></div>' + board(xs);
      },
      people: function () {
        return '<div class="intro row"><h1>Freelancers</h1>' + btn('data-dlg="user" data-role="freelancer"', 'Add a freelancer', 'btn') + '</div><section class="box">' + people(free(), 'No freelancers yet.') + '</section>';
      },
      news: function () {
        var on = S.subs.filter(function (x) { return x.state === 'on'; }), off = S.subs.length - on.length;
        return '<div class="intro row"><h1>Newsletter</h1><div class="acts">' + (on.length ? btn('data-csv', 'Download the list', 'btn line') : '') + btn('data-dlg="letter"', 'Write a newsletter', 'btn') + '</div></div>' +
          '<section><h2>Subscribers <span class="n0">' + on.length + '</span></h2><p class="nil">The tag comes from the language of the page where someone subscribed.' + (off ? ' ' + off + (off > 1 ? ' people have' : ' person has') + ' unsubscribed.' : '') + '</p><div class="tags">' + TAGS.map(function (t) {
            var xs = on.filter(function (x) { return x.lang === t[0]; }), all = V.more === t[0];
            return '<section class="col-t"><h3>' + t[1] + ' <span>' + xs.length + '</span></h3><ul>' + (xs.slice(0, all ? 5000 : 25).map(function (x) { return '<li><b>' + esc(x.email) + '</b><small>' + when(x.created) + (x.country ? ', ' + esc(x.country) : '') + '</small><small>' + (x.page === '/' ? 'Homepage' : esc(x.page)) + '</small><div class="sub-a"><label><span class="sr">Tag of ' + esc(x.email) + '</span><select data-tag="' + x.id + '">' + opts(TAGS, x.lang) + '</select></label>' + btn('data-del="sub.delete" data-id="' + x.id + '"', 'Delete') + '</div></li>'; }).join('') || '<li class="nil">Nobody yet</li>') + '</ul>' + (xs.length > 25 && !all ? btn('data-more="' + t[0] + '"', 'Show all ' + xs.length) : '') + '</section>';
          }).join('') + '</div></section>' +
          '<section><h2>Newsletters</h2>' + (S.letters.length ? '<div class="scroll"><table><thead><tr><th>Subject</th><th>Tag</th><th>Status</th><th></th></tr></thead><tbody>' + S.letters.map(function (l) { return '<tr><td>' + btn('data-dlg="letter" data-id="' + l.id + '"', l.subject) + '</td><td>' + tagName(l.lang) + '</td><td>' + (l.state === 'sent' ? 'Sent to ' + l.sent + ', ' + when(l.sent_at) : l.state === 'sending' ? tag('warn', 'Not finished') + ' ' + l.sent + ' sent, ' + l.waiting + ' waiting' : 'Draft') + '</td><td>' + (l.state === 'sending' ? btn('data-moreof="' + l.id + '"', 'Continue sending') : l.state === 'draft' ? btn('data-test="' + l.id + '"', 'Send me a test') + ' ' + btn('data-dlg="post" data-id="' + l.id + '"', 'Send') : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="nil">You have not written a newsletter yet.</p>') + '</section>';
      },
      audits: function () {
        var st = function (a) { return a.state === 'new' ? tag('warn', 'New') : a.state === 'done' ? tag('good', 'Done') : 'In progress'; };
        return '<div class="intro"><h1>Requests</h1></div><section><h2>Free market audits</h2><p class="nil">Open one and copy the brief, then paste it to Claude to get the market report.</p>' +
          (S.audits.length ? '<div class="scroll"><table><thead><tr><th>Company</th><th>Market</th><th>Services</th><th>Budget</th><th>Received</th><th>Status</th></tr></thead><tbody>' + S.audits.map(function (a) { return '<tr><td>' + btn('data-dlg="audit" data-id="' + a.id + '"', a.company) + '</td><td>' + esc(a.markets) + '</td><td>' + esc(a.services) + '</td><td>' + esc(a.budget || 'Not given') + '</td><td>' + when(a.created) + '</td><td>' + st(a) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="nil">No requests yet.</p>') + '</section><section><h2>Trainings</h2>' +
          (S.trainings.length ? '<div class="scroll"><table><thead><tr><th>Company</th><th>Topic</th><th>People</th><th>City</th><th>Received</th><th>Status</th></tr></thead><tbody>' + S.trainings.map(function (a) { return '<tr><td>' + btn('data-dlg="training" data-id="' + a.id + '"', a.company) + '</td><td>' + esc(a.topic) + '</td><td>' + esc(a.people) + '</td><td>' + esc(a.place) + '</td><td>' + when(a.created) + '</td><td>' + st(a) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="nil">No requests yet.</p>') + '</section>';
      },
      events: function () {
        var next = S.events.filter(function (e) { return e.date >= today(); }).reverse(), past = S.events.filter(function (e) { return e.date < today(); });
        var table = function (xs, none) { return xs.length ? '<div class="scroll"><table><thead><tr><th>Date</th><th>Title</th><th>Place</th><th>Signed up</th><th>On the website</th></tr></thead><tbody>' + xs.map(function (e) { return '<tr><td>' + day(e.date) + (e.starts ? ', ' + esc(e.starts) : '') + '</td><td>' + btn('data-dlg="event" data-id="' + e.id + '"', e.title_en || e.title_tw || e.title_cn) + '</td><td>' + esc(e.place) + '</td><td>' + (e.link ? 'On another site' : btn('data-dlg="seats" data-id="' + e.id + '"', e.people.length + (e.seats ? ' of ' + e.seats : ''))) + '</td><td>' + (e.shown ? tag('good', 'Shown') : tag('off', 'Hidden')) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="nil">' + none + '</p>'; };
        return '<div class="intro row"><h1>Events and workshops</h1><div class="acts">' + btn('data-dlg="fetch"', 'Add from a link', 'btn line') + btn('data-dlg="event"', 'New event', 'btn') + '</div></div><section><h2>Next</h2>' + table(next, 'Nothing planned. Add a date and it appears on the Events page.') + '</section><section><h2>Past</h2>' + table(past, 'No past events yet.') + '</section>';
      },
      log: function () {
        return '<div class="intro"><h1>Activity</h1><p class="lead">The last 200 logins and changes. Kept for one year.</p></div><div class="scroll"><table><thead><tr><th>When</th><th>Who</th><th>What</th><th>Details</th><th>IP address</th></tr></thead><tbody>' + S.log.map(function (l) { return '<tr><td>' + when(l.at) + '</td><td>' + esc(l.who) + '</td><td>' + esc(l.action) + '</td><td>' + esc(l.detail.slice(0, 70)) + '</td><td>' + esc(l.ip) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      },
    };
    var em = function (n) { return n ? ' <em>' + n + '</em>' : ''; }, fix = S.books.flags.filter(function (f) { return f.level === 'fix'; }).length, gaps = S.books.flags.reduce(function (n, f) { return f.key === 'doc' ? f.rows.length : n; }, 0);
    body.projects = function () { return subs('projects', { clients: 'Clients', tasks: 'Tasks', people: 'Freelancers' }, body); };
    body.leads = leads; body.books = function () { return subs('books', { overview: 'Overview' + em(fix), docs: 'Invoices' + em(gaps), moves: 'Movements', connect: 'Connections' }, BOOK); };
    return shell(S.me.name, { today: 'Today' + em(q.length), projects: 'Projects', leads: 'Leads', books: 'Accounting' + em(fix), events: 'Events', audits: 'Requests' + (fresh ? ' <em>' + fresh + '</em>' : ''), news: 'Newsletter', log: 'Activity' }, body);
  }
  var TAGS = [['en', 'English'], ['tw', 'Traditional Chinese'], ['cn', 'Simplified Chinese']], tagName = function (k) { return TAGS.filter(function (t) { return t[0] === k; })[0][1]; };
  function readers(k) { return S.subs.filter(function (x) { return x.lang === k && x.state === 'on'; }).length; }
  function csv() { // a leading = + - @ would run as a formula in Excel, so those get an apostrophe
    var q = function (v) { v = String(v); return '"' + (/^[=+\-@]/.test(v) ? "'" : '') + v.replace(/"/g, '""') + '"'; };
    var rows = [['Email', 'Tag', 'Status', 'Subscribed', 'Page', 'Country']].concat(S.subs.map(function (x) { return [x.email, tagName(x.lang), x.state === 'on' ? 'Subscribed' : 'Unsubscribed', new Date(x.created * 1000).toISOString().slice(0, 10), x.page, x.country]; }));
    var a = document.createElement('a'), u = URL.createObjectURL(new Blob(['\ufeff' + rows.map(function (r) { return r.map(q).join(','); }).join('\r\n')], { type: 'text/csv' })); a.href = u; a.download = 'polylocal-subscribers.csv'; a.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
  }
  function finish(id) { // long lists go out in parts: keep going until done or until something fails
    var l = by(S && S.letters || [], id); if (!l || l.state !== 'sending') return;
    act('letter.more', { id: id }, 'Sending…').then(function () { var n = by(S && S.letters || [], id); if (n && n.state === 'sending' && n.waiting < l.waiting) finish(id); else if (n && n.state === 'sent') toast('Sent to ' + n.sent + ' people.'); });
  }
  function people(list, none) { return '<ul class="lines">' + (list.map(function (u) { return '<li><div class="grow">' + esc(u.name) + ' ' + (u.active ? '' : tag('off', 'Access off')) + '<small>' + esc(u.email) + (u.langs ? ', ' + esc(u.langs) : '') + (u.does ? ', ' + esc(u.does) : '') + '</small><small>Last login: ' + when(u.last_login) + '</small></div>' + (u.active ? btn('data-invite="' + u.id + '"', 'Send invitation') : '') + btn('data-dlg="user" data-id="' + u.id + '"', 'Edit') + '</li>'; }).join('') || '<li class="nil">' + none + '</li>') + '</ul>'; }

  // ---------- windows ----------
  function dialog(title, form, id, fields, save, extra) {
    $('#dlg').innerHTML = '<button type="button" class="x" data-close aria-label="Close">×</button><h2 id="dlg-t">' + esc(title) + '</h2>' + (extra || '') + '<form class="form" data-do="' + form + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + '>' + fields + '<div class="foot"><button class="btn">' + esc(save) + '</button>' + (id && DEL[form] ? btn('data-del="' + DEL[form] + '" data-id="' + esc(id) + '"', 'Delete', 'link danger') : '') + '</div></form>';
    if (!$('#dlg').open) $('#dlg').showModal();
  }
  var DEL = { 'step.save': 'step.delete', 'report.save': 'report.delete', 'week.save': 'week.delete', 'task.save': 'task.delete', 'user.save': 'user.delete', 'letter.save': 'letter.delete', 'lead.save': 'lead.delete' };
  var REQ = 'required ', LO = function (v) { return '<select name="lang">' + opts(LANG.map(function (l) { return [l[0], l[2]]; }), v) + '</select>'; };
  var WIN = {
    client: function (id) { var c = id ? by(S.clients, id) : { name: '', market: '', lang: 'tw', goal: '' };
      dialog(id ? 'Edit ' + c.name : 'New client', 'client.save', id, field('Company name', inp('name', c.name, REQ + 'maxlength="120"')) + field('Target market, in their language', inp('market', c.market, 'maxlength="120"')) + field('Language', LO(c.lang)) + field('Goal, in their language', area('goal', c.goal, 2, 'maxlength="600"'), true), 'Save');
      if (id) $('#dlg .foot').insertAdjacentHTML('beforeend', btn('data-dlg="wipe" data-id="' + id + '"', 'Delete client', 'link danger')); },
    wipe: function (id) { var c = by(S.clients, id); dialog('Delete ' + c.name + '?', 'client.delete', id, field('Type the company name to confirm', inp('confirm', '', REQ + 'autocomplete="off"'), true), 'Delete for good', '<p>This removes the company, its logins, plan, updates, numbers, reports and tasks.</p>'); },
    step: function (id) { var m = id ? by(pick(V.client).steps, id) : { ch: 'plan', name: '', due: today(), done: 0 }; dialog(id ? 'Edit step' : 'Add a step', 'step.save', id, field('Step, in the client’s language', inp('name', m.name, REQ + 'maxlength="200"'), true) + field('Campaign', '<select name="ch">' + chans(m.ch) + '</select>') + field('Deadline', inp('due', m.due, REQ + 'type="date"')) + '<label class="chk full"><input type="checkbox" name="done"' + (m.done ? ' checked' : '') + '> Done</label>', 'Save'); },
    update: function () { dialog('Write an update', 'update.add', '', field('Update, in the client’s language', area('text', '', 5, REQ + 'maxlength="3000"'), true) + field('Campaign', '<select name="ch">' + chans('plan') + '</select>') + field('Date', inp('date', today(), REQ + 'type="date"')), 'Publish'); },
    report: function (id) { var r = id ? by(pick(V.client).reports, id) : { title: '', body: '', link: '', date: today() }; dialog(id ? 'Edit report' : 'New report', 'report.save', id, field('Title, in the client’s language', inp('title', r.title, REQ + 'maxlength="200"')) + field('Date', inp('date', r.date, REQ + 'type="date"')) + field('Report', area('body', r.body, 9, 'maxlength="20000"'), true) + field('Link to a file, for example a PDF in Google Drive (optional)', inp('link', r.link, 'type="url" placeholder="https://"'), true) + '<label class="chk full"><input type="checkbox" name="notify"' + (id ? '' : ' checked') + '> Email the client that this report is ready</label>', 'Publish'); },
    week: function (id) { var w = id ? pick(V.client).weeks.filter(function (x) { return x.week === id; })[0] : { week: monday(), visits: '', replies: '', meetings: '' }, n = 'type="number" min="0" step="1" required'; dialog(id ? 'Edit numbers' : 'Add a week', 'week.save', id, field('Week starting on', inp('week', w.week, REQ + 'type="date"' + (id ? ' readonly' : ''))) + field('Website visits', inp('visits', w.visits, n)) + field('Enquiries from buyers', inp('replies', w.replies, n)) + field('Meetings booked', inp('meetings', w.meetings, n)), 'Save'); },
    ask: function () { dialog('Ask for approval', 'ask.save', '', field('What should they approve?', inp('name', '', REQ + 'maxlength="200"'), true) + field('Why, and until when', area('why', '', 2, 'maxlength="1000"'), true) + field('Link to the document (optional)', inp('link', '', 'type="url" placeholder="https://"'), true), 'Ask'); },
    user: function (id, role) { var u = id ? by(S.users, id) : { name: '', email: '', role: role, client_id: V.client, lang: role === 'client' ? pick(V.client).lang : 'en', langs: '', does: '', active: 1 }; role = u.role;
      dialog(id ? 'Edit ' + u.name : role === 'client' ? 'Add a login' : 'Add a freelancer', 'user.save', id, '<input type="hidden" name="role" value="' + role + '">' + field('Name', inp('name', u.name, REQ + 'maxlength="120"')) + field('Email', inp('email', u.email, REQ + 'type="email" maxlength="200"')) + (role === 'client' ? field('Company', '<select name="client">' + clientsO(u.client_id) + '</select>') + field('Language', LO(u.lang)) : '<input type="hidden" name="lang" value="en">' + field('Languages', inp('langs', u.langs, 'maxlength="200"')) + field('Does', inp('does', u.does, 'maxlength="200"'))) + '<label class="chk full"><input type="checkbox" name="active"' + (u.active ? ' checked' : '') + '> Can log in</label>', 'Save', id ? '' : '<p class="meta">Nothing is sent yet. Use “Send invitation” afterwards.</p>'); },
    task: function (id) { var x = id ? by(S.tasks, id) : { client_id: V.fc || V.client || S.clients[0].id, ch: 'linkedin', who: V.fp, due: today(), state: 'todo', name: '', brief: '', notes: [] };
      dialog(id ? 'Edit task' : 'New task', 'task.save', id, field('Task', inp('name', x.name, REQ + 'maxlength="200"'), true) + field('Client', '<select name="client">' + clientsO(x.client_id) + '</select>') + field('Campaign', '<select name="ch">' + chans(x.ch) + '</select>') + field('Assigned to', '<select name="who">' + opts(free().map(function (p) { return [p.id, p.name + (p.langs ? ' (' + p.langs + ')' : '')]; }), x.who, 'Nobody yet') + '</select>') + field('Deadline', inp('due', x.due, REQ + 'type="date"')) + field('Status', '<select name="state">' + opts(STATES, x.state) + '</select>') + field('Brief', area('brief', x.brief, 3, 'maxlength="5000"'), true) + field('Note for the freelancer (optional)', area('note', '', 2, 'maxlength="3000"'), true), 'Save', notes(x)); },
  };
  WIN.letter = function (id) { var l = id ? by(S.letters, id) : { lang: 'en', subject: '', body: '', state: 'draft' };
    if (l.state !== 'draft') { $('#dlg').innerHTML = '<button type="button" class="x" data-close aria-label="Close">×</button><h2 id="dlg-t">' + esc(l.subject) + '</h2><p class="meta">' + tagName(l.lang) + '</p><p class="read">' + esc(l.body) + '</p>'; $('#dlg').showModal(); return; }
    dialog(id ? 'Edit newsletter' : 'Write a newsletter', 'letter.save', id, field('Send to people tagged', '<select name="lang">' + opts(TAGS, l.lang) + '</select>') + field('Subject', inp('subject', l.subject, REQ + 'maxlength="200"')) + field('Text', area('body', l.body, 14, REQ + 'maxlength="30000"'), true) + '<p class="meta full">Leave an empty line between paragraphs. Start a line with “# ” for a heading or “- ” for a list. Links: [words](https://address). The unsubscribe link is added for you.</p>', 'Save draft'); };
  WIN.post = function (id) { var l = by(S.letters, id), n = readers(l.lang); if (!n) { toast(ERR.no_readers); return; }
    dialog('Send this newsletter?', 'letter.send', id, '<input type="hidden" name="count" value="' + n + '">', 'Send to ' + n + (n > 1 ? ' people' : ' person'), '<p><b>' + esc(l.subject) + '</b></p><p>It goes to everyone tagged ' + tagName(l.lang) + '. This cannot be undone. Send yourself a test first if you have not yet.</p>'); };
  WIN.event = function (id, role, page) { var e = id ? by(S.events, id) : { kind: 'workshop', date: '', starts: '', ends: '', place: '', speak: 'zh', price: '', link: '', seats: 0, shown: 1, title_en: '', title_tw: '', title_cn: '', text_en: '', text_tw: '', text_cn: '' };
    if (page) { ['date', 'starts', 'ends', 'place', 'price', 'link'].forEach(function (k) { e[k] = page[k]; }); e.kind = 'event'; e.speak = page.lang === 'en' ? 'en' : 'zh'; e['title_' + page.lang] = page.title; e['text_' + page.lang] = page.text; }
    dialog(id ? 'Edit event' : 'New event', 'event.save', id, field('Type', '<select name="kind">' + opts([['workshop', 'Workshop'], ['event', 'Event']], e.kind) + '</select>') + field('Date', inp('date', e.date, REQ + 'type="date"')) + field('Starts at', inp('starts', e.starts, 'type="time"')) + field('Ends at', inp('ends', e.ends, 'type="time"')) + field('Place', inp('place', e.place, REQ + 'maxlength="200"')) + field('Language', '<select name="speak">' + opts([['zh', 'Mandarin'], ['en', 'English'], ['both', 'Both']], e.speak) + '</select>') + field('Price, empty if free', inp('price', e.price, 'maxlength="80" placeholder="NT$1,500"')) + field('Number of places, empty if no limit', inp('seats', e.seats || '', 'type="number" min="0" step="1"')) +
      TAGS.map(function (t) { return field('Title, ' + t[1], inp('title_' + t[0], e['title_' + t[0]], 'maxlength="160"'), true) + field('Description, ' + t[1], area('text_' + t[0], e['text_' + t[0]], 3, 'maxlength="2000"'), true); }).join('') +
      field('Registration on another site (optional). Leave empty to use our own form.', inp('link', e.link, 'type="url" placeholder="https://"'), true) + '<label class="chk full"><input type="checkbox" name="shown"' + (e.shown ? ' checked' : '') + '> Show on the website</label>', 'Save', '<p class="meta">' + (page ? 'Filled in from the page. ' + (page.date && page.place ? 'Check it, then save.' : 'Not everything was found there, so please complete ' + (page.date ? 'the place' : page.place ? 'the date' : 'the date and the place') + '.') + ' Visitors sign up on the other site.' : 'One title is enough. A page without its own text shows another language.') + '</p>');
    if (id) $('#dlg .foot').insertAdjacentHTML('beforeend', btn('data-del="event.delete" data-id="' + id + '"', 'Delete', 'link danger')); };
  WIN.fetch = function () { dialog('Add an event from a link', 'event.read', '', field('Address of the event page', inp('link', '', REQ + 'type="url" placeholder="https://"'), true), 'Read the page', '<p>For events with registration on another site. The portal reads the title, date, time, place and price from the page, and you check them before saving.</p>'); };
  WIN.seats = function (id) { var e = by(S.events, id);
    $('#dlg').innerHTML = '<button type="button" class="x" data-close aria-label="Close">×</button><h2 id="dlg-t">' + esc(e.title_en || e.title_tw || e.title_cn) + '</h2><p class="meta">' + day(e.date) + ', ' + e.people.length + ' signed up</p>' + (e.people.length ? '<ul class="lines">' + e.people.map(function (p) { return '<li><div class="grow">' + esc(p.name) + (p.company ? ', ' + esc(p.company) : '') + '<small>' + esc(p.email) + ', ' + tagName(p.lang) + '</small></div>' + leadBtn('seat', p.id) + btn('data-del="seat.delete" data-id="' + p.id + '"', 'Remove') + '</li>'; }).join('') + '</ul><p>' + btn('data-mails="' + id + '"', 'Copy all email addresses', 'btn line') + '</p>' : '<p class="nil">Nobody yet.</p>'); $('#dlg').showModal(); };
  WIN.training = function (id) { var a = by(S.trainings, id);
    dialog(a.company, 'training.state', id, field('Status', '<select name="state">' + opts([['new', 'New'], ['doing', 'In progress'], ['done', 'Done']], a.state) + '</select>'), 'Save', '<dl class="qa">' + [['Topic', a.topic], ['How many people', a.people], ['City', a.place], ['Language', a.speak], ['What they should learn', a.extra], ['Name', a.name], ['Email', a.email], ['Filled in', tagName(a.lang) + (a.country ? ', from ' + a.country : '')]].filter(function (r) { return r[1]; }).map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>');
    $('#dlg .foot').insertAdjacentHTML('beforeend', leadBtn('training', id) + btn('data-del="training.delete" data-id="' + id + '"', 'Delete', 'link danger')); };
  WIN.audit = function (id) { var a = by(S.audits, id), who = [['Name', a.name], ['Email', a.email], ['Phone, LINE or WeChat', a.contact], ['Language of the call', a.call], ['Filled in', tagName(a.lang) + (a.country ? ', from ' + a.country : '')]].filter(function (r) { return r[1]; });
    dialog(a.company, 'audit.state', id, field('Status', '<select name="state">' + opts([['new', 'New'], ['doing', 'In progress'], ['done', 'Done']], a.state) + '</select>'), 'Save', '<dl class="qa">' + a.rows.concat(who).map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl><p>' + btn('data-brief="' + id + '"', 'Copy the brief for the report', 'btn') + '</p>');
    $('#dlg .foot').insertAdjacentHTML('beforeend', leadBtn('audit', id) + btn('data-del="audit.delete" data-id="' + id + '"', 'Delete', 'link danger')); };
  // ---------- leads ----------
  var LEAD = [['new', 'New'], ['contacted', 'Contacted'], ['talking', 'In discussion'], ['proposal', 'Proposal sent'], ['won', 'Won'], ['lost', 'Lost']], openLead = function (l) { return l.state !== 'won' && l.state !== 'lost'; };
  var eur0 = function (n) { return '€' + Number(n).toLocaleString('en-US'); };
  function leadBtn(from, id) { return S.leads.some(function (l) { return l.ref === from + ':' + id; }) ? tag('good', 'In your leads') : btn('data-leadof="' + from + '" data-id="' + id + '"', 'Add to leads'); }
  function follow() { var xs = S.leads.filter(function (l) { return openLead(l) && l.due && l.due <= today(); }); return xs.length ? '<section class="ask"><h2>Leads to follow up</h2><ul class="minis">' + xs.map(function (l) { return '<li>' + btn('data-dlg="lead" data-id="' + l.id + '"', l.company) + '<span>' + esc(l.next || 'No next step written down') + ', ' + (l.due < today() ? 'was due ' : 'due ') + day(l.due) + '</span></li>'; }).join('') + '</ul></section>' : ''; }
  function leads() {
    var open = S.leads.filter(openLead), groups = { open: open, won: S.leads.filter(function (l) { return l.state === 'won'; }), lost: S.leads.filter(function (l) { return l.state === 'lost'; }) }, xs = groups[V.leads], sum = open.reduce(function (a, l) { return a + l.value; }, 0);
    return '<div class="intro row"><h1>Leads</h1>' + btn('data-dlg="lead"', 'New lead', 'btn') + '</div><div class="row"><div class="pick">' + [['open', 'Open'], ['won', 'Won'], ['lost', 'Lost']].map(function (g) { return '<button type="button" data-leadset="' + g[0] + '" aria-pressed="' + (V.leads === g[0]) + '">' + g[1] + ' ' + groups[g[0]].length + '</button>'; }).join('') + '</div>' + (sum ? '<p class="nil">Open leads are worth ' + eur0(sum) + '</p>' : '') + '</div>' +
      (xs.length ? '<div class="scroll"><table><thead><tr><th>Company</th><th>Status</th><th>Next step</th><th>When</th><th>Worth</th><th>From</th></tr></thead><tbody>' + xs.map(function (l) {
        return '<tr><td>' + btn('data-dlg="lead" data-id="' + l.id + '"', l.company) + (l.name && l.name !== l.company ? '<small>' + esc(l.name) + '</small>' : '') + '</td><td><select aria-label="Status of ' + esc(l.company) + '" data-leadstate="' + l.id + '">' + opts(LEAD, l.state) + '</select></td><td class="wrap">' + esc(l.next) + '</td><td>' + (l.due ? day(l.due) + (openLead(l) && l.due < today() ? ' ' + tag('warn', 'Late') : '') : '') + '</td><td>' + (l.value ? eur0(l.value) : '') + '</td><td class="wrap">' + esc(l.source) + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty-s"><h2>' + (V.leads === 'open' ? 'No open leads' : 'Nothing here yet') + '</h2><p>Write down every company that could become a client. Audit requests, training requests and people who signed up for an event can be added with one click from their own page.</p>' + (V.leads === 'open' ? btn('data-dlg="lead"', 'New lead', 'btn') : '') + '</div>');
  }
  WIN.lead = function (id) { var l = id ? by(S.leads, id) : { state: 'new', company: '', name: '', email: '', contact: '', country: '', website: '', source: '', need: '', value: 0, next: '', due: '', notes: '' };
    dialog(id ? l.company : 'New lead', 'lead.save', id, field('Company', inp('company', l.company, REQ + 'maxlength="160"')) + field('Status', '<select name="state">' + opts(LEAD, l.state) + '</select>') + field('Next step', inp('next', l.next, 'maxlength="300" placeholder="Send the proposal"')) + field('When', inp('due', l.due, 'type="date"')) + field('Contact person', inp('name', l.name, 'maxlength="120"')) + field('Email', inp('email', l.email, 'type="email" maxlength="200"')) + field('Phone, LINE or WeChat', inp('contact', l.contact, 'maxlength="200"')) + field('Country', inp('country', l.country, 'maxlength="80"')) + field('Website', inp('website', l.website, 'maxlength="300"')) + field('How you met', inp('source', l.source, 'maxlength="200"')) + field('What they need', area('need', l.need, 3, 'maxlength="3000"'), true) + field('Worth, in euros (your estimate)', inp('value', l.value || '', 'type="number" min="0" step="1"')) + field('Notes', area('notes', l.notes, 5, 'maxlength="10000"'), true), 'Save');
    if (id && !l.client_id) $('#dlg .foot').insertAdjacentHTML('beforeend', btn('data-toclient="' + id + '"', 'They said yes: make a client')); };

  // ---------- accounting ----------
  var CATS = [['sale', 'Sale'], ['refund', 'Refund to a customer'], ['otherin', 'Other income'], ['fees', 'Bank and payment fees'], ['software', 'Software and tools'], ['ads', 'Advertising'], ['freelancers', 'Freelancers'], ['events', 'Event costs'], ['travel', 'Travel'], ['office', 'Office, legal and accounting'], ['salary', 'Salaries'], ['tax', 'Taxes'], ['other', 'Other cost'], ['dispute', 'Disputed payment'], ['transfer', 'Between our own accounts'], ['owner', 'To or from an owner']];
  var catName = function (k) { var c = CATS.filter(function (x) { return x[0] === k; })[0]; return c ? c[1] : ''; };
  var amt = function (c, cur) { var n = (Math.abs(c) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); return (c < 0 ? '−' : '') + (!cur || cur === 'EUR' ? '€' + n : n + ' ' + cur); };
  // Sales minus refunds, costs, and what is left. Transfers and money to or from owners are neither.
  function totals(rows) { var t = { sales: 0, costs: 0 }; rows.forEach(function (r) { if (['transfer', 'owner'].indexOf(r.cat) < 0 && r.eur != null) { if (['sale', 'refund', 'otherin'].indexOf(r.cat) >= 0 || (!r.cat && r.amount > 0)) t.sales += r.eur; else t.costs -= r.eur; } t.costs += r.fee_eur; }); t.left = t.sales - t.costs; return t; }
  function years() { var y = {}; S.books.rows.forEach(function (r) { y[r.date.slice(0, 4)] = 1; }); y[today().slice(0, 4)] = 1; return Object.keys(y).sort().reverse(); }
  function yr() { if (years().indexOf(V.yr) < 0) V.yr = years()[0]; return V.yr; }
  var yearPick = function () { return '<label class="mini">Year <select id="yr">' + opts(years().map(function (y) { return [y, y]; }), yr()) + '</select></label>'; };
  var BOOK = {
    overview: function () {
      var B = S.books, y = yr(), rows = B.rows.filter(function (r) { return r.date.slice(0, 4) === y; }), t = totals(rows), have = B.owned.reduce(function (a, b) { return a + (b.eur || 0); }, 0), M = {};
      rows.forEach(function (r) { (M[r.date.slice(0, 7)] = M[r.date.slice(0, 7)] || []).push(r); });
      var meter = function (label, v, max, text) { return '<li><div><b>' + label + '</b><span>' + amt(v) + ' of ' + amt(max).replace('.00', '') + '</span></div>' + bar(Math.max(0, Math.min(v, max)), max) + '<p class="nil">' + text + '</p></li>'; };
      return '<div class="intro row"><h1>Accounting</h1><div class="acts">' + yearPick() + (B.accounts.some(function (a) { return a.on; }) ? btn('data-sync', 'Update now', 'btn line') : '') + '</div></div>' +
        (B.rows.length ? '' : '<div class="empty-s"><h2>Connect Stripe and Wise first</h2><p>A few read-only keys from Stripe and Wise let the portal read your payments every morning. It can only read, never move money.</p>' + btn('data-sub="connect"', 'Go to Connections', 'btn') + '</div>') +
        '<dl class="sums">' + [['Sales', t.sales, 'After refunds'], ['Costs', t.costs, 'Including payment fees'], ['Result', t.left, 'Before the accountant’s corrections'], ['Money we have', have, B.owned.length ? 'Stripe and Wise' : 'Not connected yet']].map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + amt(x[1]) + '</dd><small>' + x[2] + '</small></div>'; }).join('') + '</dl>' +
        '<section><h2>What needs your attention</h2>' + (B.flags.length ? '<ul class="flags">' + B.flags.map(function (f) { return '<li class="' + f.level + '"><div>' + tag(f.level === 'fix' ? 'bad' : 'warn', f.level === 'fix' ? 'Fix' : 'Check') + '</div><div class="grow"><h3>' + esc(f.title) + '</h3><p>' + esc(f.why) + '</p><p><b>What to do:</b> ' + esc(f.how) + '</p><div class="acts">' + (f.rows.length ? btn('data-show="' + esc(f.key) + '"', 'Show the payments') : '') + (f.ok ? btn('data-dlg="fine" data-id="' + esc(f.key) + '"', 'Mark as fine') : '') + '</div></div></li>'; }).join('') + '</ul>' : '<p class="nil">Everything is in order.</p>') +
        (B.settled.length ? '<details class="tbl"><summary>Marked as fine (' + B.settled.length + ')</summary><ul class="lines">' + B.settled.map(function (x) { return '<li><div class="grow">' + esc(x.note) + '<small>' + esc(x.key) + ', ' + when(x.at) + '</small></div>' + btn('data-del="flag.back" data-id="' + esc(x.key) + '"', 'Check it again') + '</li>'; }).join('') + '</ul></details>' : '') + '</section>' +
        '<div class="two"><section><h2>By month</h2>' + (rows.length ? '<div class="scroll"><table><thead><tr><th>Month</th><th class="n">Sales</th><th class="n">Costs</th><th class="n">Result</th></tr></thead><tbody>' + Object.keys(M).sort().reverse().map(function (m) { var x = totals(M[m]); return '<tr><td>' + new Date(m + '-15T12:00:00').toLocaleDateString('en-GB', { month: 'long' }) + '</td><td class="n">' + amt(x.sales) + '</td><td class="n">' + amt(x.costs) + '</td><td class="n">' + amt(x.left) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="nil">Nothing in ' + y + ' yet.</p>') + '</section>' +
        '<section><h2>VAT limits in ' + today().slice(0, 4) + '</h2><ul class="camps">' + meter('Private customers in other EU countries', B.limits.eu, 1000000, 'Above it, you charge the VAT of each customer’s country.') + meter('Taxable sales in Estonia', B.limits.ee, 4000000, 'Above it, VAT registration is compulsory. Includes the EU sales while they are under their own limit.') + '</ul>' + (B.limits.unknown > 0 ? '<p class="nil">' + amt(B.limits.unknown) + ' more has no country yet.</p>' : '') + '</section></div>' +
        (B.owned.length ? '<section><h2>Where the money is</h2><div class="scroll"><table><thead><tr><th>Account</th><th class="n">Amount</th><th class="n">In euros</th></tr></thead><tbody>' + B.owned.map(function (b) { return '<tr><td>' + esc(b.account + (b.name ? ', ' + b.name : '')) + '</td><td class="n">' + amt(b.value, b.cur) + '</td><td class="n">' + (b.eur == null ? 'No rate' : amt(b.eur)) + '</td></tr>'; }).join('') + '</tbody></table></div></section>' : '') +
        '<p class="nil">These checks help you keep the books in order. They do not replace the advice of an accountant.</p>';
    },
    docs: function () { // every year at once: an invoice stays missing until it is found
      var B = S.books, wants = (B.flags.filter(function (f) { return f.key === 'doc'; })[0] || { rows: [] }).rows, bank = B.rows.filter(function (r) { return r.source !== 'stripe'; });
      var miss = bank.filter(function (r) { return wants.indexOf(r.id) >= 0; }), gone = bank.filter(function (r) { return r.nodoc === 2 && !r.doc; }), have = bank.filter(function (r) { return r.doc; });
      var table = function (xs, last) { return '<div class="scroll"><table><thead><tr><th>Date</th><th>Company or person</th><th class="n">Amount</th><th>' + (last ? 'Invoice' : 'Note') + '</th></tr></thead><tbody>' + xs.map(function (r) { return '<tr><td>' + day(r.date) + '</td><td class="wrap">' + btn('data-dlg="money" data-id="' + esc(r.id) + '"', r.who || r.what || 'Payment') + (last && r.note ? '<small>' + esc(r.note) + '</small>' : '') + '</td><td class="n">' + amt(r.amount, r.cur) + '</td><td class="wrap">' + (last ? ext(r.doc, 'Open') : esc(r.note)) + '</td></tr>'; }).join('') + '</tbody></table></div>'; };
      var cost = miss.filter(function (r) { return r.amount < 0; }), sale = miss.filter(function (r) { return r.amount > 0; });
      return '<div class="intro row"><div><h1>Invoices</h1><p class="lead"><span>Payments at Wise and added by hand. Click one to add the link to its invoice, or to say that it cannot be found.</span></p></div></div>' +
        '<section><h2>Still missing: costs (' + cost.length + ')</h2>' + (cost.length ? table(cost) : '<p class="nil">Every cost has its invoice.</p>') + '</section>' +
        '<section><h2>Still missing: money received (' + sale.length + ')</h2>' + (sale.length ? table(sale) : '<p class="nil">Every sale has its invoice.</p>') + '</section>' +
        (gone.length ? '<section><h2>Cannot be found (' + gone.length + ')</h2>' + table(gone) + '</section>' : '') +
        (have.length ? '<section><h2>Found (' + have.length + ')</h2>' + table(have, true) + '</section>' : '');
    },
    moves: function () {
      var B = S.books, y = yr(), src = {}; B.rows.forEach(function (r) { src[r.account] = 1; }); if (!src[V.src]) V.src = '';
      var xs = V.ids ? B.rows.filter(function (r) { return V.ids.indexOf(r.id) >= 0; }) : B.rows.filter(function (r) { return r.date.slice(0, 4) === y && (!V.src || r.account === V.src) && (!V.cat || (V.cat === 'none' ? !r.cat : r.cat === V.cat)); }), n = V.more === 'moves' ? xs.length : 100;
      return '<div class="intro row"><h1>Movements</h1><div class="acts">' + (V.ids ? '' : yearPick() + '<label class="mini">Account <select id="src">' + opts(Object.keys(src).sort().map(function (k) { return [k, k]; }), V.src, 'All') + '</select></label><label class="mini">Category <select id="cat">' + opts([['none', 'No category']].concat(CATS), V.cat, 'All') + '</select></label>') + (B.rows.length ? btn('data-year', 'Download ' + y + ' for the accountant', 'btn line') : '') + btn('data-dlg="money"', 'Add by hand', 'btn') + '</div></div>' +
        (V.ids ? '<p class="lead"><span>' + esc(V.note) + '</span>' + btn('data-all', 'Show all movements') + '</p>' : '') +
        (xs.length ? '<div class="scroll"><table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="n">Amount</th><th class="n">In euros</th><th>Document</th></tr></thead><tbody>' + xs.slice(0, n).map(function (r) {
          return '<tr><td>' + day(r.date) + '</td><td class="wrap">' + btn('data-dlg="money" data-id="' + esc(r.id) + '"', r.who || r.what || catName(r.cat) || 'Payment') + '<small>' + esc([r.account, r.who ? r.what : '', r.country].filter(Boolean).join(', ')) + '</small></td><td>' + (r.cat ? esc(catName(r.cat)) : tag('warn', 'Choose')) + '</td><td class="n">' + amt(r.amount, r.cur) + '</td><td class="n">' + (r.eur == null ? '' : amt(r.eur)) + '</td><td>' + (r.doc ? ext(r.doc, 'Open') : r.nodoc === 2 ? 'Cannot be found' : r.nodoc ? 'Not needed' : '') + '</td></tr>';
        }).join('') + '</tbody></table></div>' + (xs.length > n ? '<p>' + btn('data-more="moves"', 'Show all ' + xs.length) + '</p>' : '') : '<p class="nil">No movements here.</p>');
    },
    connect: function () {
      var B = S.books, any = B.accounts.some(function (a) { return a.on; }), CF = 'https://dash.cloudflare.com/?to=/:account/workers/services/view/polylocal/production/settings';
      var rows = function (kind) { return '<ul class="lines">' + B.accounts.filter(function (a) { return a.kind === kind; }).map(function (a) { return '<li><div class="grow"><b>' + esc(a.name) + '</b>' + (a.on ? '<small>' + (a.error ? esc(a.error) + (a.good ? ' Last read ' + when(a.good) + '.' : '') : a.at ? 'Read ' + when(a.at) : 'Key saved, not read yet. Click “Update now”.') + '</small>' : a.kind === 'stripe' ? '<small>' + ext('https://dashboard.stripe.com/' + a.account + '/apikeys', 'Create the key') + ', save it as <code>' + a.secret + '</code></small>' : '') + '</div>' + (a.on ? a.error ? tag('bad', 'Not working') : a.at ? tag('good', 'Connected') : tag('warn', 'Not read yet') : tag('off', 'Not connected')) + '</li>'; }).join('') + '</ul>'; };
      var steps = function (kind, xs) { var on = B.accounts.some(function (a) { return a.kind === kind && a.on; }); return '<details class="tbl how"' + (on ? '' : ' open') + '><summary>How to connect</summary><ol>' + xs.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></details>'; };
      var secret = function (n) { return ext(CF, 'Open the settings in Cloudflare') + ', find “Variables and Secrets”, click Add, choose the type Secret, use the name <code>' + n + '</code>, paste the key and click Deploy.'; };
      return '<div class="intro row"><div><h1>Connections</h1><p class="lead"><span>Read every morning. The keys can only read, never move money, and never appear in this portal.</span></p></div>' + (any ? btn('data-sync', 'Update now', 'btn') : '') + '</div>' +
        '<section class="box"><h2>Stripe</h2><p>The accounts of the Polylocal organization. Bubble Tea Island uses the key of the organization. The others were opened through Odoo or Luma, and Stripe wants a key for each of those.</p>' + rows('stripe') + steps('stripe', ['Click “Create the key” next to the account, then “Create secret key”.', 'Choose “Building your own integration”, then “Custom permissions”.', 'Search for “balance”. At “Balance Transaction Sources”, in the column “In your account”, choose Read. Leave everything else on None.', 'Continue, name the key “Polylocal portal”, create it and copy it. Stripe shows it only once.', ext(CF, 'Open the settings in Cloudflare') + ', find “Variables and Secrets”, click Add, choose the type Secret, enter the name shown next to the account, paste the key and click Deploy.', 'Come back here and click “Update now”.']) + '</section>' +
        '<section class="box"><h2>Wise balance</h2>' + rows('wise') + steps('wise', ['In Wise, switch to the Polylocal business profile.', 'Open Integrations and tools, API tokens, Add new token, and choose “Read only”.', secret('WISE_TOKEN'), 'Come back here and click “Update now”.']) + '</section>' +
        '<section class="box"><h2>Wise statements</h2><p>For companies in the EU, Wise lets a key read the balance but not the list of payments. So once a month, download the statement in Wise and drop it here: Statements and reports, Statement, format CSV, one per currency. Uploading the same days twice does no harm.</p><label class="file">Choose the CSV files<input type="file" id="file" accept=".csv,text/csv" multiple></label></section>' +
        '<section class="box"><h2>About the company</h2><form class="form" data-do="books.set">' + field('VAT registration in Estonia', '<select name="vat">' + opts([['unknown', 'I do not know'], ['none', 'Not registered'], ['limited', 'Limited registration'], ['full', 'Registered, with a VAT number']], B.set.vat) + '</select>') + field('Financial year ends on', '<select name="fy">' + opts([['12-31', '31 December'], ['03-31', '31 March'], ['06-30', '30 June'], ['09-30', '30 September']], B.set.fy) + '</select>') + field('Company registered on', inp('since', B.set.since, 'type="date"')) + '<div class="foot"><button class="btn">Save</button></div></form></section>';
    },
  };
  WIN.fine = function (id) { var f = S.books.flags.filter(function (x) { return x.key === id; })[0]; dialog('Mark as fine', 'flag.ok', id, field('Why is this fine? The accountant can read it later.', area('note', '', 3, REQ + 'maxlength="1000"'), true), 'Mark as fine', '<p><b>' + esc(f.title) + '</b></p>'); };
  WIN.money = function (id) { var r = id ? by(S.books.rows, id) : { source: 'hand', date: today(), what: '', who: '', cur: 'EUR', amount: '', eur: null, cat: '', country: '', doc: '', nodoc: 0, note: '' }, hand = r.source === 'hand', num = function (c) { return c === '' || c == null ? '' : (Math.abs(c) / 100).toFixed(2); };
    dialog(id ? r.who || r.what || 'Payment' : 'Add a movement by hand', 'money.save', id, (hand ? field('What was it?', inp('what', r.what, REQ + 'maxlength="300"')) + field('Company or person', inp('who', r.who, 'maxlength="160"')) + field('Direction', '<select name="way">' + opts([['out', 'Money out'], ['in', 'Money in']], r.amount > 0 ? 'in' : 'out') + '</select>') + field('Date', inp('date', r.date, REQ + 'type="date"')) + field('Amount', inp('amount', num(r.amount), REQ + 'inputmode="decimal"')) + field('Currency', inp('cur', r.cur, REQ + 'maxlength="3" pattern="[A-Za-z]{3}"')) : '') +
      field('Category', '<select name="cat">' + opts(CATS, r.cat, 'Choose') + '</select>') + field('Country code of the customer or supplier', inp('country', r.country, 'maxlength="2" placeholder="TW"')) + (hand || r.cur !== 'EUR' ? field('Value in euros, if not in euros', inp('eur', r.cur === 'EUR' ? '' : num(r.eur), 'inputmode="decimal"'), true) : '') + field('Link to the invoice or receipt, for example in Google Drive', inp('doc', r.doc, 'type="url" placeholder="https://"'), true) + field('If there is no link', '<select name="nodoc">' + opts([['0', 'Still missing'], ['1', 'No document needed'], ['2', 'Cannot be found']], String(r.nodoc || 0)) + '</select>', true) + field('Note for the accountant', area('note', r.note, 2, 'maxlength="2000"'), true), 'Save',
      hand ? id ? '' : '<p class="meta">For cash, or something paid with a private card. Stripe and Wise payments come in by themselves.</p>' : '<dl class="qa">' + [['Date', day(r.date)], ['Account', r.account], ['Amount', amt(r.amount, r.cur)], ['Fee kept by Stripe', r.fee ? amt(r.fee, r.cur) : ''], ['Description', r.what]].filter(function (x) { return x[1]; }).map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl>');
    if (id && hand) $('#dlg .foot').insertAdjacentHTML('beforeend', btn('data-del="money.delete" data-id="' + esc(id) + '"', 'Delete', 'link danger')); };
  function upload(x) { // one file after the other
    var files = Array.prototype.slice.call(x.files), added = 0, bad = ''; x.disabled = true;
    (function next() { var f = files.shift(); if (!f) { draw(); toast(bad || added + (added === 1 ? ' new payment' : ' new payments') + ' added.'); return; }
      f.text().then(function (t) { return call('statement', { text: t }); }).then(function (j) { added += j.got.added; S = j; next(); }, function (e) { if (e.status === 401) { S = null; draw(); return; } bad = f.name + ': ' + (ERR[e.code] || T.en.e[e.code] || T.en.e.other); next(); }); })();
  }
  function save(name, rows) { // a leading = + - @ would run as a formula in Excel, so text like that gets an apostrophe; numbers stay numbers
    var q = function (v) { v = String(v == null ? '' : v); return '"' + (/^[=+\-@]/.test(v) && !/^-?\d+(\.\d+)?$/.test(v) ? "'" : '') + v.replace(/"/g, '""') + '"'; }, a = document.createElement('a'), u = URL.createObjectURL(new Blob(['\ufeff' + rows.map(function (r) { return r.map(q).join(','); }).join('\r\n')], { type: 'text/csv' }));
    a.href = u; a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
  }
  function yearCsv() { var y = yr(), c = function (n) { return n == null ? '' : (n / 100).toFixed(2); };
    save('polylocal-books-' + y + '.csv', [['Date', 'Account', 'Company or person', 'Description', 'Category', 'Country', 'Currency', 'Amount', 'Fee', 'Amount in EUR', 'Fee in EUR', 'Document', 'Note', 'Reference']].concat(S.books.rows.filter(function (r) { return r.date.slice(0, 4) === y; }).reverse().map(function (r) { return [r.date, r.account, r.who, r.what, catName(r.cat), r.country, r.cur, c(r.amount), c(r.fee), c(r.eur), c(r.fee_eur), r.doc || (r.nodoc === 2 ? 'Cannot be found' : r.nodoc ? 'Not needed' : ''), r.note, r.id]; }))); }
  function notes(x) { return x.notes.length ? '<h3>Notes</h3><ul class="log">' + x.notes.map(function (n) { return '<li><b>' + esc(n.by_name) + '</b> ' + esc(n.text) + '</li>'; }).join('') + '</ul>' : ''; }
  function openTask(id) {
    if (S.me.role === 'admin') return WIN.task(id);
    var x = by(S.tasks, id), info = '<p class="meta">' + esc(x.client_name) + ', ' + CH.en[x.ch] + ', due ' + day(x.due) + '</p><h3>Brief</h3><p>' + (esc(x.brief) || 'No brief yet.') + '</p>' + notes(x);
    if (x.state === 'done') { $('#dlg').innerHTML = '<button type="button" class="x" data-close aria-label="Close">×</button><h2 id="dlg-t">' + esc(x.name) + '</h2>' + info; $('#dlg').showModal(); return; }
    dialog(x.name, 'progress', id, field('Your update, in English', area('text', '', 3, 'maxlength="3000"'), true) + field('Status', '<select name="state">' + opts([['todo', 'To do'], ['doing', 'In progress'], ['review', 'Ready for Polylocal to check']], x.state) + '</select>'), 'Send', info);
  }

  // ---------- events ----------
  function draw(top) {
    document.documentElement.lang = HTML[L()];
    var h; if (!S) h = login(); else if (S.me.role === 'client') h = client(S.client, false); else if (S.me.role === 'freelancer') h = freelancer(); else if (V.as && by(S.clients, V.as)) h = client(by(S.clients, V.as), true); else { V.as = ''; h = admin(); }
    $('#app').innerHTML = h; if (top) window.scrollTo(0, 0);
    var f = $('[autofocus]', $('#app')); if (f) f.focus();
  }
  var tt; function toast(m) { if (!m) return; var e = $('#toast'); e.textContent = m; e.className = 'on'; clearTimeout(tt); tt = setTimeout(function () { e.className = ''; }, 4200); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var s = b.dataset;
    if ('out' in s) call('logout', {}).then(function () { S = null; V.step = 'email'; V.email = ''; V.as = ''; V.tab = ''; draw(true); }, function () { toast(T[L()].e.net); });
    else if ('other' in s) { V.step = 'email'; V.err = ''; draw(); }
    else if ('close' in s) $('#dlg').close();
    else if ('back' in s) { V.as = ''; goClient(); draw(true); }
    else if (s.lang) { V.lang = s.lang; try { localStorage.setItem('pl-lang', s.lang); } catch (x) {} if (S && S.me.role === 'client') act('lang', { lang: s.lang }, ''); else draw(); }
    else if (s.tab) { V.tab = s.tab; V.ids = null; draw(true); }
    else if (s.sub) { V.sub[V.tab] = s.sub; V.ids = null; draw(true); }
    else if (s.show) { var fl = S.books.flags.filter(function (f) { return f.key === s.show; })[0]; V.ids = fl.rows; V.note = fl.title; V.sub.books = 'moves'; draw(true); }
    else if ('all' in s) { V.ids = null; draw(); }
    else if (s.leadof) act('lead.from', { from: s.leadof, id: s.id }, 'Added to your leads.');
    else if (s.leadset) { V.leads = s.leadset; draw(); }
    else if (s.toclient) act('lead.client', { id: s.toclient }, 'Client created. Add the market and the goal.').then(function () { var l = S && by(S.leads, s.toclient); if (l && l.client_id) { V.client = l.client_id; goClient(); draw(true); } });
    else if ('sync' in s) { b.disabled = true; b.textContent = 'Reading…'; act('books.sync', {}, 'Stripe and Wise are up to date.').then(function () { b.disabled = false; b.textContent = 'Update now'; }); }
    else if ('year' in s) yearCsv();
    else if (s.as) { V.as = s.as; V.lang = by(S.clients, s.as).lang; V.tab = ''; draw(true); }
    else if (s.client) { V.client = s.client; goClient(); draw(true); }
    else if (s.open) openTask(s.open);
    else if (s.dlg) WIN[s.dlg](s.id || '', s.role);
    else if (s.del) { if (s.sure) act(s.del, s.del === 'week.delete' ? { client: V.client, week: s.id } : { id: s.id }, 'Deleted.'); else { s.sure = '1'; b.textContent = 'Sure? Click again'; b.classList.add('danger'); } }
    else if ('csv' in s) csv();
    else if (s.mails) navigator.clipboard.writeText(by(S.events, s.mails).people.map(function (p) { return p.email; }).join(', ')).then(function () { toast('Copied. Paste them in the Bcc field, so people do not see each other.'); }, function () { toast('Your browser did not allow copying.'); });
    else if (s.brief) navigator.clipboard.writeText(by(S.audits, s.brief).brief).then(function () { toast('Copied. Paste it to Claude.'); b.textContent = 'Copied'; }, function () { toast('Your browser did not allow copying.'); });
    else if (s.more) { V.more = s.more; draw(); }
    else if (s.moreof) finish(s.moreof);
    else if (s.test) { b.disabled = true; act('letter.test', { id: s.test }, 'Test sent to your own email address.').then(function () { b.disabled = false; }); }
    else if (s.invite) { b.disabled = true; act('user.invite', { id: s.invite }, 'Invitation sent.').then(function () { b.disabled = false; }); }
    else if (s.approve) act('approve', { id: s.approve }, T[V.lang].approved);
    else if (s.change) { var t = T[V.lang]; $('#dlg').innerHTML = '<h2 id="dlg-t">' + t.changeQ + '</h2><form class="form" data-do="change" data-id="' + esc(s.change) + '"><label class="full"><span class="sr">' + t.changeQ + '</span>' + area('text', '', 4, 'required maxlength="3000"') + '</label><div class="acts full"><button class="btn">' + t.send + '</button>' + btn('data-close', t.cancel, 'btn line') + '</div></form>'; $('#dlg').showModal(); }
    else if (s.again) act('ask.again', { id: s.again }, 'Sent back to the client for approval.');
    else if (s.keep) act('note.keep', { id: s.keep }, 'Kept internal. The client does not see it.');
  });
  document.addEventListener('change', function (e) {
    var x = e.target;
    if (x.dataset.leadstate) act('lead.state', { id: x.dataset.leadstate, state: x.value }, 'Saved.'); else if (x.id === 'yr') { V.yr = x.value; draw(); } else if (x.id === 'src') { V.src = x.value; draw(); } else if (x.id === 'cat') { V.cat = x.value; draw(); } else if (x.id === 'file') upload(x);
    else if (x.id === 'fc') { V.fc = x.value; draw(); } else if (x.id === 'fp') { V.fp = x.value; draw(); } else if (x.id === 'cl') { V.client = x.value; draw(); }
    else if (x.dataset.tag) act('sub.tag', { id: x.dataset.tag, lang: x.value }, 'Tag changed to ' + tagName(x.value) + '.');
    else if (x.dataset.ms) { var m = by(pick(V.client).steps, x.dataset.ms); act('step.save', { id: m.id, ch: m.ch, name: m.name, due: m.due, done: x.checked }, 'Plan updated. The client sees it straight away.'); }
  });
  document.addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, b = $('button.btn', f), free1 = function () { b.disabled = false; };
    if (f.id === 'f-email') { V.email = f.elements.email.value.trim(); V.err = ''; b.disabled = true; call('login', { email: V.email, lang: V.lang }).then(function () { V.step = 'code'; draw(); }, function (x) { V.err = x.code; draw(); }); return; }
    if (f.id === 'f-code') { V.err = ''; b.disabled = true; call('verify', { code: f.elements.code.value }).then(function () { V.step = 'email'; V.tab = ''; return load(); }, function (x) { V.err = x.code; draw(); }); return; }
    b.disabled = true;
    if (f.dataset.rev) { act('note.send', { id: f.dataset.rev, text: f.elements.text.value, date: today() }, 'Sent to the client.').then(free1); return; }
    var d = {}, a = f.dataset.do; Array.prototype.forEach.call(f.elements, function (i) { if (i.name) d[i.name] = i.type === 'checkbox' ? i.checked : i.value; });
    if (f.dataset.id && a !== 'week.save') d.id = f.dataset.id;
    if (!('client' in d) && /^(step|update|report|week|ask)\./.test(a)) d.client = V.client;
    if (a === 'event.read') { call('do', { action: a, link: d.link }).then(function (j) { S = j; draw(); WIN.event('', '', j.page); }).catch(function (e) { toast(ERR[e.code] || T.en.e[e.code] || T.en.e.other); free1(); }); return; }
    if (a === 'letter.send') { d.count = Number(d.count); act(a, d, 'On its way.').then(function () { free1(); finish(d.id); }); return; }
    act(a, d, a === 'change' ? T[V.lang].asked : a === 'progress' ? 'Sent to Polylocal.' : a === 'client.delete' ? 'Deleted.' : 'Saved.').then(free1);
  });
  var tip = document.createElement('div'); tip.className = 'tip'; document.body.appendChild(tip);
  function show(e) { var g = e.target.closest && e.target.closest('.col'); if (!g) { tip.style.display = 'none'; return; } tip.textContent = ''; var b = document.createElement('b'); b.textContent = g.dataset.val; tip.append(b, ' ' + g.dataset.tip); tip.style.display = 'block'; var r = g.getBoundingClientRect(); tip.style.left = Math.min(innerWidth - tip.offsetWidth - 8, Math.max(8, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px'; tip.style.top = (r.top + scrollY - 38) + 'px'; }
  document.addEventListener('pointerover', show); document.addEventListener('focusin', show);

  var want = (location.hash || '').slice(1); try { V.lang = T[want] ? want : localStorage.getItem('pl-lang') || (/^zh-(TW|HK|MO|Hant)/i.test(navigator.language) ? 'tw' : /^zh/i.test(navigator.language) ? 'cn' : 'en'); } catch (x) {}
  if (!T[V.lang]) V.lang = 'en';
  load();
})();
