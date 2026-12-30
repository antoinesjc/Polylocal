// Realistic examples of the work, one per service: what an education company, a learner or a parent would really see.
// The companies are invented, web addresses end in .example, and each one is labelled as an example.
// The words a learner reads stay in the learner's language; the caption explains them.
const NOTE = {
  en: { ex: 'Example, with invented companies.',
    cols: ['Post', 'For whom', 'What it should do'], file: 'Posts for a new maths book, four weeks before it comes out',
    rows: [['One page, explained', 'Short video', 'Parents', 'Show how the book teaches'], ['Three mistakes in fractions', 'Photo series', 'Teachers', 'Give them something to use tomorrow'], ['How a page is made', 'Short video', 'Parents and teachers', 'Show the care behind it'], ['Read the first chapter', 'Single post', 'People who follow us', 'Lead to the free chapter']],
    cap: ['A language school in Lyon, before and after. A family in Taipei now reads in Chinese how long the course is, who is in the class and where students live.', 'Each post has a reader and a job, and the plan follows the launch date.', 'A French newsletter from a publisher of Chinese readers, and the emails every new subscriber receives by themselves.', 'Someone in Germany looks for easy Chinese books. Your series is named in the AI answer and comes first in the results.', 'A Spanish ad for an app to learn Chinese, and the page behind it: one product, one button to try it.', 'A half-day workshop on social media, planned around the products of one company.'],
    was: 'Before', now: 'After', day: ['Social media for our team', 'Half a day, 8 people, at your office', [['9:00', 'What people see when they look you up'], ['9:45', 'Choose three themes for your account'], ['11:00', 'Make a first post, with feedback'], ['12:15', 'A plan for the next four weeks']]], flow: [['Day 0', 'Welcome'], ['Day 4', 'Free chapter'], ['Every month', 'Newsletter']] },
  'zh-TW': { ex: '範例，公司皆為虛構。',
    cols: ['貼文', '寫給誰', '目的'], file: '數學新書貼文，上市前四週',
    rows: [['一頁內容，一次講懂', '短影音', '家長', '讓人看見這本書怎麼教'], ['分數最常見的三個錯誤', '系列圖片', '老師', '給他們明天就能用的內容'], ['一頁是怎麼做出來的', '短影音', '家長與老師', '呈現背後的用心'], ['先讀第一章', '單篇貼文', '已經追蹤我們的人', '帶到免費試閱']],
    cap: ['一間里昂語言學校，改寫前後。台北的家庭現在可以用中文看到課程多長、班上有多少人、學生住在哪裡。', '每篇貼文都有明確的讀者與任務，整份計畫配合上市日期。', '一家中文讀物出版社的法文電子報，以及每位新訂閱者會自動收到的郵件。', '有人在德國搜尋簡單的中文讀物：AI 的回答提到你的系列，搜尋結果第一名也是你。', '西班牙文的中文學習 App 廣告與它連到的頁面：一項產品，一個免費試用的按鈕。', '半天的社群經營工作坊，依照一家公司的產品設計。'],
    was: '改寫前', now: '改寫後', day: ['團隊的社群經營工作坊', '半天，8 人，在你的公司進行', [['9:00', '大家查你時看到什麼'], ['9:45', '為帳號選定三個主題'], ['11:00', '做出第一篇貼文並當場回饋'], ['12:15', '訂出接下來四週的計畫']]], flow: [['當天', '歡迎信'], ['第 4 天', '免費試閱'], ['每個月', '電子報']] },
  'zh-CN': { ex: '示例，公司均为虚构。',
    cols: ['帖子', '写给谁', '目的'], file: '数学新书帖子，上市前四周',
    rows: [['一页内容，一次讲懂', '短视频', '家长', '让人看见这本书怎么教'], ['分数最常见的三个错误', '系列图片', '老师', '给他们明天就能用的内容'], ['一页是怎么做出来的', '短视频', '家长和老师', '呈现背后的用心'], ['先读第一章', '单篇帖子', '已经关注我们的人', '带到免费试读']],
    cap: ['一所里昂语言学校，改写前后。说中文的家庭现在可以直接看到课程多长、班上有多少人、学生住在哪里。', '每篇帖子都有明确的读者和任务，整份计划配合上市日期。', '一家中文读物出版社的法语电子报，以及每位新订阅者会自动收到的邮件。', '有人在德国搜索简单的中文读物：AI 的回答提到你的系列，搜索结果第一名也是你。', '西班牙语的中文学习 App 广告和它链接到的页面：一个产品，一个免费试用的按钮。', '半天的社交媒体工作坊，按照一家公司的产品设计。'],
    was: '改写前', now: '改写后', day: ['团队的社交媒体工作坊', '半天，8 人，在你的公司进行', [['9:00', '大家查你时看到什么'], ['9:45', '为账号选定三个主题'], ['11:00', '做出第一篇帖子并当场反馈'], ['12:15', '定出接下来四周的计划']]], flow: [['当天', '欢迎邮件'], ['第 4 天', '免费试读'], ['每个月', '电子报']] },
};
const face = (a, c) => `<i class="e-face" style="background:${c}">${a}</i>`;

export function examples(lang) {
  const n = NOTE[lang];
  const plan = `<div class="e-win"><p class="e-file">${n.file}</p><div class="e-row e-head">${n.cols.map((c) => `<span>${c}</span>`).join('')}</div>${n.rows.map(([a, b, c, d], i) => `<div class="e-row${i ? '' : ' on'}"><span><b>${a}</b><small>${b}</small></span><span>${c}</span><span>${d}</span></div>`).join('')}</div>`;
  const page = `<div class="e-prof"><div class="e-win e-was"><small>${n.was}</small><p class="e-who">${face('M', '#8C9BA3')}<span lang="en"><b>Montclair Language School</b><small>General French, A1 to C1. Enrol now.</small></span></p></div>
<div class="e-win e-now"><img src="/assets/agency/lyon.jpg" alt="" loading="lazy"><div>${face('M', '#8A4F48')}<small>${n.now}</small><b lang="zh-TW">在里昂學法文</b><p lang="zh-TW"><strong>兩週起，每班最多 8 人，零基礎也能開始。</strong></p><p lang="zh-TW">早上上課，下午走進市場、博物館和老城區。你可以住在寄宿家庭，也可以選擇學生宿舍。出發前的問題，用中文問我們就好。</p><p class="e-tags" lang="zh-TW"><span>暑期課程</span><span>寄宿家庭</span><span>中文諮詢</span></p></div></div></div>`;
  const mail = `<div class="e-mails"><div class="e-win e-news" lang="fr"><p class="e-top"><b>Lantern Hill</b><small>La lettre de mars</small></p><img src="/assets/agency/taipei.jpg" alt="" loading="lazy"><div><b>Apprendre le chinois : par où commencer ?</b><p>Les tons d’abord, les caractères ensuite ? Nos auteurs vous proposent un plan simple pour votre premier mois de lecture.</p><i class="e-btn">Lire un chapitre</i><small>Se désabonner</small></div></div>
<ol class="e-flow">${n.flow.map(([a, b]) => `<li><small>${a}</small><b>${b}</b></li>`).join('')}</ol></div>`;
  const search = `<div class="e-win e-search" lang="de"><p class="e-q"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l5 5"/></svg>einfache chinesische bücher für anfänger</p>
<div class="e-ai"><small>KI-Antwort</small><p>Für den Einstieg eignen sich Lesereihen wie <b>Lantern Hill</b>. Die ersten Bände kommen mit 300 Wörtern aus, mit Pinyin und Hörtexten.</p></div>
<div class="e-res on"><small>lanternhill.example › de › lesereihe</small><b>Chinesisch lesen ab 300 Wörtern</b><span>Kurze Geschichten in sechs Stufen, mit Pinyin und Hörtexten. Erstes Kapitel kostenlos.</span></div>
<div class="e-res"><small>buchkatalog.example</small><b>Chinesische Lehrbücher: Übersicht</b><span>Titel und Preise verschiedener Verlage.</span></div></div>`;
  const ads = `<div class="e-ads" lang="es"><div class="e-ad"><img src="/assets/agency/taipei.jpg" alt="" loading="lazy"><p><small>Anuncio</small><b>Aprende chino en tu móvil</b><span>Diez minutos al día</span></p></div>
<div class="e-win e-page"><small>hanapp.example/es</small><b>Chino, paso a paso.</b><ul><li>Lecciones de diez minutos</li><li>Explicaciones en español</li><li>Siete días de prueba</li></ul><i class="e-btn">Probar gratis</i></div></div>`;
  const day = `<div class="e-win e-day"><p class="e-top"><b>${n.day[0]}</b></p><p class="e-sub">${n.day[1]}</p><ol>${n.day[2].map(([a, b]) => `<li><time>${a}</time><span>${b}</span></li>`).join('')}</ol></div>`;
  return [page, plan, mail, search, ads, day].map((h, i) => `<figure class="ex ex${i + 1}">${h}<figcaption>${n.cap[i]} <span>${n.ex}</span></figcaption></figure>`);
}
