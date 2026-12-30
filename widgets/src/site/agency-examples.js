// Realistic examples of the work, one per service: what a school, a student or a parent would really see.
// The schools are invented, web addresses end in .example, and each one is labelled as an example.
// The words a student reads stay in the student's language; the caption explains them.
const NOTE = {
  en: { ex: 'Example, with invented schools.',
    cols: ['Post', 'For whom', 'What it should do'], file: 'Posts for the summer course, four weeks before enrolment closes',
    rows: [['A morning in class', 'Short video', 'Students, 18 to 25', 'Show how a lesson feels'], ['Where you will live', 'Photo series', 'Parents', 'Answer the first question they ask'], ['My first week here', 'Short video', 'Students, 18 to 25', 'Let a former student tell it'], ['Five places left', 'Single post', 'People who wrote to us', 'Lead to the enrolment page']],
    cap: ['A language school in Lyon, before and after. A family in Taipei now reads in Chinese how long the course is, who is in the class and where students live.', 'Each post has a reader and a job, and the plan follows your enrolment dates.', 'A French newsletter with one useful topic, and the emails every new subscriber receives by themselves.', 'Someone in Germany looks for a Chinese course in Taipei. Your school is named in the AI answer and comes first in the results.', 'A Spanish ad for a Chinese course in Taipei, and the page behind it: one course, one button to book a trial lesson.', 'A half-day workshop on social media, planned around the work of one school.'],
    was: 'Before', now: 'After', day: ['Social media for our school', 'Half a day, 8 people, at your school', [['9:00', 'What students see when they look you up'], ['9:45', 'Choose three themes for your account'], ['11:00', 'Make a first post, with feedback'], ['12:15', 'A plan for the next four weeks']]], flow: [['Day 0', 'Welcome'], ['Day 4', 'Offer a trial lesson'], ['Every month', 'Newsletter']] },
  'zh-TW': { ex: '範例，學校皆為虛構。',
    cols: ['貼文', '寫給誰', '目的'], file: '暑期課程貼文，報名截止前四週',
    rows: [['課堂上的一個早晨', '短影音', '18 至 25 歲學生', '讓人感受上課的氣氛'], ['你會住在哪裡', '系列照片', '家長', '回答他們最先問的問題'], ['我在這裡的第一週', '短影音', '18 至 25 歲學生', '由以前的學生親自說'], ['還有五個名額', '單篇貼文', '曾經來信詢問的人', '帶到報名頁面']],
    cap: ['一間里昂語言學校，改寫前後。台北的家庭現在可以用中文看到課程多長、班上有多少人、學生住在哪裡。', '每篇貼文都有明確的讀者與任務，整份計畫配合你的招生時程。', '一封法文電子報，只談一個實用主題，以及每位新訂閱者會自動收到的郵件。', '有人在德國搜尋「在台北學中文」：AI 的回答提到你的學校，搜尋結果第一名也是你。', '西班牙文的台北中文課程廣告與它連到的頁面：一門課程，一個預約試聽的按鈕。', '半天的社群經營工作坊，依照一間學校的日常工作設計。'],
    was: '改寫前', now: '改寫後', day: ['學校的社群經營工作坊', '半天，8 人，在你的學校進行', [['9:00', '學生查你時看到什麼'], ['9:45', '為帳號選定三個主題'], ['11:00', '做出第一篇貼文並當場回饋'], ['12:15', '訂出接下來四週的計畫']]], flow: [['當天', '歡迎信'], ['第 4 天', '邀請試聽'], ['每個月', '電子報']] },
  'zh-CN': { ex: '示例，学校均为虚构。',
    cols: ['帖子', '写给谁', '目的'], file: '暑期课程帖子，报名截止前四周',
    rows: [['课堂上的一个早晨', '短视频', '18 至 25 岁学生', '让人感受上课的气氛'], ['你会住在哪里', '系列照片', '家长', '回答他们最先问的问题'], ['我在这里的第一周', '短视频', '18 至 25 岁学生', '由以前的学生亲自说'], ['还有五个名额', '单篇帖子', '曾经来信咨询的人', '带到报名页面']],
    cap: ['一所里昂语言学校，改写前后。说中文的家庭现在可以直接看到课程多长、班上有多少人、学生住在哪里。', '每篇帖子都有明确的读者和任务，整份计划配合你的招生时间。', '一封法语电子报，只谈一个实用主题，以及每位新订阅者会自动收到的邮件。', '有人在德国搜索“在台北学中文”：AI 的回答提到你的学校，搜索结果第一名也是你。', '西班牙语的台北中文课程广告和它链接到的页面：一门课程，一个预约试听的按钮。', '半天的社交媒体工作坊，按照一所学校的日常工作设计。'],
    was: '改写前', now: '改写后', day: ['学校的社交媒体工作坊', '半天，8 人，在你的学校进行', [['9:00', '学生查你时看到什么'], ['9:45', '为账号选定三个主题'], ['11:00', '做出第一篇帖子并当场反馈'], ['12:15', '定出接下来四周的计划']]], flow: [['当天', '欢迎邮件'], ['第 4 天', '邀请试听'], ['每个月', '电子报']] },
};
const face = (a, c) => `<i class="e-face" style="background:${c}">${a}</i>`;

export function examples(lang) {
  const n = NOTE[lang];
  const plan = `<div class="e-win"><p class="e-file">${n.file}</p><div class="e-row e-head">${n.cols.map((c) => `<span>${c}</span>`).join('')}</div>${n.rows.map(([a, b, c, d], i) => `<div class="e-row${i ? '' : ' on'}"><span><b>${a}</b><small>${b}</small></span><span>${c}</span><span>${d}</span></div>`).join('')}</div>`;
  const page = `<div class="e-prof"><div class="e-win e-was"><small>${n.was}</small><p class="e-who">${face('M', '#8C9BA3')}<span lang="en"><b>Montclair Language School</b><small>General French, A1 to C1. Enrol now.</small></span></p></div>
<div class="e-win e-now"><img src="/assets/agency/lyon.jpg" alt="" loading="lazy"><div>${face('M', '#8A4F48')}<small>${n.now}</small><b lang="zh-TW">在里昂學法文</b><p lang="zh-TW"><strong>兩週起，每班最多 8 人，零基礎也能開始。</strong></p><p lang="zh-TW">早上上課，下午走進市場、博物館和老城區。你可以住在寄宿家庭，也可以選擇學生宿舍。出發前的問題，用中文問我們就好。</p><p class="e-tags" lang="zh-TW"><span>暑期課程</span><span>寄宿家庭</span><span>中文諮詢</span></p></div></div></div>`;
  const mail = `<div class="e-mails"><div class="e-win e-news" lang="fr"><p class="e-top"><b>Lantern Hill</b><small>La lettre de mars</small></p><img src="/assets/agency/taipei.jpg" alt="" loading="lazy"><div><b>Apprendre le chinois : par où commencer ?</b><p>Les tons d’abord, les caractères ensuite ? Nos professeurs vous proposent un plan simple pour votre premier mois.</p><i class="e-btn">Lire le guide</i><small>Se désabonner</small></div></div>
<ol class="e-flow">${n.flow.map(([a, b]) => `<li><small>${a}</small><b>${b}</b></li>`).join('')}</ol></div>`;
  const search = `<div class="e-win e-search" lang="de"><p class="e-q"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l5 5"/></svg>chinesisch lernen in taipeh sprachschule</p>
<div class="e-ai"><small>KI-Antwort</small><p>Für kurze Aufenthalte ab zwei Wochen kommen Schulen wie <b>Lantern Hill</b> infrage. Dort lernen höchstens acht Personen in einer Gruppe.</p></div>
<div class="e-res on"><small>lanternhill.example › de › sprachkurs</small><b>Chinesisch lernen in Taipeh, ab zwei Wochen</b><span>Kleine Gruppen, Unterricht am Vormittag, Hilfe bei der Unterkunft. Beratung auf Deutsch.</span></div>
<div class="e-res"><small>sprachreisen-katalog.example</small><b>Sprachreisen nach Asien: Übersicht</b><span>Kurse und Termine verschiedener Anbieter.</span></div></div>`;
  const ads = `<div class="e-ads" lang="es"><div class="e-ad"><img src="/assets/agency/taipei.jpg" alt="" loading="lazy"><p><small>Anuncio</small><b>Aprende chino en Taipéi</b><span>Cursos desde dos semanas</span></p></div>
<div class="e-win e-page"><small>lanternhill.example/es</small><b>Tu verano en chino.</b><ul><li>Grupos de 8 personas</li><li>Clases por la mañana</li><li>Te respondemos en español</li></ul><i class="e-btn">Reservar una clase de prueba</i></div></div>`;
  const day = `<div class="e-win e-day"><p class="e-top"><b>${n.day[0]}</b></p><p class="e-sub">${n.day[1]}</p><ol>${n.day[2].map(([a, b]) => `<li><time>${a}</time><span>${b}</span></li>`).join('')}</ol></div>`;
  return [page, plan, mail, search, ads, day].map((h, i) => `<figure class="ex ex${i + 1}">${h}<figcaption>${n.cap[i]} <span>${n.ex}</span></figcaption></figure>`);
}
