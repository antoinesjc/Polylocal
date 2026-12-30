// Case study Mandarin Zest: text in three languages and layout. Pictures and recordings: assets/mz (from the new website and app, Dec 2026).
// Rules (Antoine, 27 Dec 2026): never say that it is Polylocal's own brand, and don't call it a client either. Say what was done: grew the
// social media, set up the email marketing, designed the website, the app and the membership. No names or faces of the team or students.
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const T = {
  en: {
    startT: 'Where it started', start: ['People who learn Chinese are surrounded by content. Very little of it is structured, and even less is written by people who have gone through the long road to fluency themselves. Mandarin Zest set out to fill that gap.', 'The idea was strong, but the pieces around it were missing. A clear identity, an audience, a place to learn and a reason to pay all had to grow at the same time, so that attention could turn into a business and not just into a busy feed.'],
    webT: 'A website where every page has a next step', web: ['We designed the site around one question: what should a visitor do next? The blog, the free tools and the zodiac pages bring people in from search. Each of them leads to the app, the Club or the newsletter.', 'One mascot, two colours and big friendly type keep everything together, from the homepage to a page about the Year of the Dragon.'],
    tabs: [['home', 'Homepage'], ['app', 'The app'], ['blog', 'Blog'], ['tools', 'Free tools'], ['zodiac', 'Chinese zodiac']], shot: 'The Mandarin Zest website: ',
    appT: 'An app that feels like a place', app: ['Most language apps are a list of lessons. We designed a small pixel town instead. Every building is something to practise: the Library for stories, the Temple for vocabulary, the University for courses.', 'A daily plan tells learners what to do today, from five minutes to an hour. Their house and their tree grow with them, so there is a reason to come back tomorrow.'], town: 'Zest Town, the home screen of the app',
    feats: [['minilesson', 'Mini lessons', 'Short steps of about three minutes. Each one opens the next.'], ['flashcards', 'Flashcards', 'Words come back just before the learner forgets them.'], ['callig', 'Character writing', 'Watch each stroke, then write it with a finger.'], ['grammar', 'Grammar', 'Every pattern drawn block by block, with examples.'], ['library', 'Graded stories', 'Tap a word to see what it means. Pinyin on or off.']],
    mailT: 'Emails that continue the conversation', mail: ['A follower can disappear when an algorithm changes. An email address stays. So we set up a simple exchange: a free vocabulary list or guide in return for an address.', 'The email that delivers it does more than send a file. It shows, with real screens, what the learner can do next. Later emails follow what people do in the app, for example a reminder when a session is about to start.'], mailA: 'Email with a free vocabulary list and three ways to go on learning',
    socT: 'One promise on social media', soc: 'We chose one promise and one tone of voice, honest and practical, and kept to them in every post. On Instagram, the account grew from 10,000 to more than 60,000 followers. Discord gives learners a place to talk, and Substack gives them something longer to read.',
    pathT: 'From a first post to a member', path: [['They find a post, an article or a tool', 'Social media and search'], ['They leave their address', 'Free lists and guides'], ['They learn every day', 'The app, free for seven days'], ['They speak with others', 'The Club: live sessions in small groups']], pathN: 'The membership has two levels. Learners can start with the app alone and add live speaking sessions when they feel ready.',
    whyT: 'Why it worked', why: 'Three things were in place early: a consistent identity, a real product behind the audience, and the tools to keep people’s attention before it disappeared in the feed. The audience and the business grew together, not one after the other.', quote: 'Growth like this doesn’t come from posting more often. It comes from giving people a reason to come back.',
  },
  'zh-TW': {
    startT: '一開始的樣子', start: ['學中文的人身邊充滿內容，但有系統的很少，由真正走過漫長學習之路的人所寫的更少。Mandarin Zest 想填補這個空缺。', '想法很好，周邊卻什麼都還沒有。清楚的品牌識別、受眾、學習的地方，以及付費的理由，必須同時成長，注意力才能轉化為一門生意，而不只是熱鬧的動態。'],
    webT: '每一頁都有下一步的網站', web: ['整個網站圍繞一個問題設計：訪客下一步該做什麼？部落格、免費工具與生肖頁面，從搜尋帶來訪客，每一頁再引導他們前往 App、Club 或電子報。', '一個吉祥物、兩種主色，加上大而親切的字體，讓首頁到「龍年」介紹頁都有一致的樣貌。'],
    tabs: [['home', '首頁'], ['app', 'App'], ['blog', '部落格'], ['tools', '免費工具'], ['zodiac', '十二生肖']], shot: 'Mandarin Zest 網站：',
    appT: '像一座小鎮的 App', app: ['多數語言 App 就是一長串課程。我們設計的是一座像素小鎮，每棟建築都是一種練習：圖書館讀故事、漢語廟學詞彙、大學上課程。', '每日計畫會告訴學習者今天該做什麼，從五分鐘到一小時都可以。他們的房子和樹會跟著一起成長，明天就有理由再回來。'], town: 'App 首頁：Zest Town 小鎮',
    feats: [['minilesson', '迷你課程', '每一步大約三分鐘，完成後解鎖下一步。'], ['flashcards', '字卡', '在快要忘記之前，單字會再次出現。'], ['callig', '寫漢字', '先看每一筆的順序，再用手指寫。'], ['grammar', '文法', '每個句型都用方塊拆解，並附上例句。'], ['library', '分級故事', '點一下就能看懂生詞，拼音可開可關。']],
    mailT: '延續對話的電子郵件', mail: ['演算法一改，追蹤者就可能看不到你，但電子郵件地址會留下來。因此我們設計了簡單的交換：留下信箱，就能免費取得詞彙表或學習指南。', '寄送檔案的那封信，不只是附件。它用真實畫面告訴學習者接下來可以做什麼。之後的郵件會配合他們在 App 裡的動作，例如課程快開始時的提醒。'], mailA: '附上免費詞彙表，並介紹後續學習方式的電子郵件',
    socT: '社群媒體上，只說一個承諾', soc: '我們選定一個承諾、一種語氣，誠實而實用，並在每篇貼文保持一致。Instagram 帳號從一萬名追蹤者成長到六萬多名。Discord 讓學習者有地方交流，Substack 則提供更長的閱讀內容。',
    pathT: '從第一篇貼文，到成為會員', path: [['看到貼文、文章或工具', '社群媒體與搜尋'], ['留下電子郵件', '免費詞彙表與指南'], ['每天學一點', 'App，免費試用七天'], ['開口和別人說', 'Club：小組真人口說課']], pathN: '會員制度分為兩個層級。學習者可以先只用 App，準備好之後再加入真人口說課。',
    whyT: '為什麼有效', why: '有三件事很早就到位：一致的品牌識別、受眾背後有真正的產品，以及在注意力消失於動態之前，把人留下來的工具。受眾與生意同時成長，而不是一前一後。', quote: '這樣的成長，不是靠發更多貼文，而是給人一個回來的理由。',
  },
  'zh-CN': {
    startT: '一开始的样子', start: ['学中文的人身边充满内容，但有系统的很少，由真正走过漫长学习之路的人所写的更少。Mandarin Zest 想填补这个空缺。', '想法很好，周边却什么都还没有。清楚的品牌识别、受众、学习的地方，以及付费的理由，必须同时成长，注意力才能转化为一门生意，而不只是热闹的动态。'],
    webT: '每一页都有下一步的网站', web: ['整个网站围绕一个问题设计：访客下一步该做什么？博客、免费工具和生肖页面，从搜索带来访客，每一页再引导他们前往 App、Club 或邮件订阅。', '一个吉祥物、两种主色，加上大而亲切的字体，让首页到“龙年”介绍页都有一致的样貌。'],
    tabs: [['home', '首页'], ['app', 'App'], ['blog', '博客'], ['tools', '免费工具'], ['zodiac', '十二生肖']], shot: 'Mandarin Zest 网站：',
    appT: '像一座小镇的 App', app: ['多数语言 App 就是一长串课程。我们设计的是一座像素小镇，每栋建筑都是一种练习：图书馆读故事、汉语庙学词汇、大学上课程。', '每日计划会告诉学习者今天该做什么，从五分钟到一小时都可以。他们的房子和树会跟着一起成长，明天就有理由再回来。'], town: 'App 首页：Zest Town 小镇',
    feats: [['minilesson', '迷你课程', '每一步大约三分钟，完成后解锁下一步。'], ['flashcards', '字卡', '在快要忘记之前，单词会再次出现。'], ['callig', '写汉字', '先看每一笔的顺序，再用手指写。'], ['grammar', '语法', '每个句型都用方块拆解，并附上例句。'], ['library', '分级故事', '点一下就能看懂生词，拼音可开可关。']],
    mailT: '延续对话的邮件', mail: ['算法一改，粉丝就可能看不到你，但邮箱地址会留下来。因此我们设计了简单的交换：留下邮箱，就能免费获得词汇表或学习指南。', '发送文件的那封邮件，不只是附件。它用真实画面告诉学习者接下来可以做什么。之后的邮件会配合他们在 App 里的动作，例如课程快开始时的提醒。'], mailA: '附上免费词汇表，并介绍后续学习方式的邮件',
    socT: '社交媒体上，只说一个承诺', soc: '我们选定一个承诺、一种语气，诚实而实用，并在每篇帖子里保持一致。Instagram 账号从一万名粉丝增长到六万多名。Discord 让学习者有地方交流，Substack 则提供更长的阅读内容。',
    pathT: '从第一篇帖子，到成为会员', path: [['看到帖子、文章或工具', '社交媒体与搜索'], ['留下邮箱', '免费词汇表与指南'], ['每天学一点', 'App，免费试用七天'], ['开口和别人说', 'Club：小组真人口语课']], pathN: '会员体系分为两个层级。学习者可以先只用 App，准备好之后再加入真人口语课。',
    whyT: '为什么有效', why: '有三件事很早就到位：一致的品牌识别、受众背后有真正的产品，以及在注意力消失于动态之前，把人留下来的工具。受众与生意同时成长，而不是一前一后。', quote: '这样的增长，不是靠发更多帖子，而是给人一个回来的理由。',
  },
};
const ps = (a) => a.map((x) => `<p>${esc(x)}</p>`).join('');
const phone = (v, label, cls = '') => `<div class="mz-phone ${cls}"><video data-play muted loop playsinline preload="none" poster="/assets/mz/${v}.webp" width="584" height="1264" aria-label="${esc(label)}"><source src="/assets/mz/${v}.mp4" type="video/mp4"></video></div>`;
const bar = '<div class="mz-bar" aria-hidden="true"><i></i><i></i><i></i><span>mandarinzest.com</span></div>';

// A picture of the website in layers: its background, the clouds that drift behind the text as on the real site, and the page itself. Which clouds: as on that page.
const CLOUDS = [[1, 1], [2, 3], [3, 2], [4, 1], [5, 2], [6, 3]];
const shot = (k, alt, lazy) => `<div class="mz-shot s-${k}"><div class="mz-clouds" aria-hidden="true">${CLOUDS.slice(0, k === 'blog' ? 2 : 6).map(([n, c]) => `<img class="k${n}" src="/assets/mz/cloud${c}.webp" alt="" loading="lazy">`).join('')}</div><img class="mz-top" src="/assets/mz/site-${k}-page.webp" width="1600" height="1000" alt="${esc(alt)}"${lazy ? ' loading="lazy"' : ''}></div>`;

// The pictures next to the title, and on the cards that link to the case study.
export const mzShow = (lang, lazy) => { const t = T[lang]; return `<div class="mz-show"><div class="mz-win">${bar}${shot('home', t.shot + t.tabs[0][1], lazy)}</div>${phone('town', t.town)}</div>`; };

export function mzCase(lang, m, { crumb, band }) {
  const t = T[lang];
  return `<section class="x-hero x-mz"><div class="wrap"><div>${crumb}<h1>${esc(m.h1)}</h1><p class="x-lead">${esc(m.lead)}</p></div>${mzShow(lang)}</div></section>
<section class="x-sec"><div class="wrap"><dl class="x-nums">${m.nums.map(([a, b]) => `<div><dt>${esc(b)}</dt><dd>${esc(a)}</dd></div>`).join('')}</dl><div class="mz-start"><h2>${esc(t.startT)}</h2><div>${ps(t.start)}</div></div></div></section>
<section class="x-sec x-tint"><div class="wrap"><div class="mz-start"><h2>${esc(t.webT)}</h2><div>${ps(t.web)}</div></div>
<div class="mz-site" data-shots><div class="mz-tabs" role="tablist">${t.tabs.map(([k, l], i) => `<button type="button" role="tab" id="mzt-${k}" aria-controls="mzp-${k}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${esc(l)}</button>`).join('')}</div><div class="mz-win">${bar}<div class="mz-views">${t.tabs.map(([k, l], i) => `<div role="tabpanel" id="mzp-${k}" aria-labelledby="mzt-${k}"${i ? '' : ' class="on"'}>${shot(k, t.shot + l, true)}</div>`).join('')}</div></div></div></div></section>
<section class="x-hero mz-app"><div class="wrap"><div class="mz-town"><div><h2>${esc(t.appT)}</h2>${ps(t.app)}</div>${phone('town', t.town, 'big')}</div><ul class="mz-feats">${t.feats.map(([v, a, b]) => `<li><div class="mz-crop">${phone(v, a)}</div><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join('')}</ul></div></section>
<section class="x-sec"><div class="wrap mz-mail"><div class="mz-letter"><img src="/assets/mz/email.webp" width="1000" height="1219" alt="${esc(t.mailA)}" loading="lazy"></div><div><h2>${esc(t.mailT)}</h2>${ps(t.mail)}<h2 class="mz-2">${esc(t.socT)}</h2><p>${esc(t.soc)}</p></div></div></section>
<section class="x-hero mz-path"><div class="wrap"><h2>${esc(t.pathT)}</h2><ol>${t.path.map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ol><p>${esc(t.pathN)}</p></div></section>
<section class="x-sec"><div class="wrap"><div class="mz-start"><h2>${esc(t.whyT)}</h2><div><p>${esc(t.why)}</p><blockquote>${esc(t.quote)}</blockquote></div></div><h2 class="mz-take">${esc(m.takeT)}</h2><ul class="x-take">${m.take.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></section>${band}`;
}
