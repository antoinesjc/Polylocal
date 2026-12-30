// Homepage text for the marketing-agency version of polylocal.eu, in three languages.
// Each Chinese version is written for its own readers (Traditional / Simplified Chinese),
// not translated from the English. No em dashes. Edit here, then `npm run site`.

const CASE = '/blog/case-studies-11/case-study-building-a-digital-education-brand-from-scratch-mandarin-zest-29';

export const AGENCY = {
  en: {
    seo: ['Polylocal | Digital marketing agency for education companies', 'We help publishers, curriculum makers, learning apps, schools and course providers reach learners in Europe and Taiwan, with websites, social media, email, SEO and ads in their own language.'],
    nav: { label: 'Main', menu: 'Menu', home: 'Polylocal home', skip: 'Skip to content', langs: 'Language', links: [['Services', '#services'], ['First three months', '#plan'], ['Results', '#results']], cta: 'Free market audit' },
    hero: {
      title: 'Your next learners live abroad. Let’s\u00a0get\u00a0you\u00a0found.',
      lead: 'Polylocal is a digital marketing agency for education. We help publishers, curriculum makers, learning apps and schools become known in another country. From Asia to Europe or from Europe to Taiwan, always in the language people speak at home.',
      primary: 'Get a free market audit', secondary: 'See our services',
      map: 'Map: Taipei connected to Brussels, Asia to Europe',
      cities: { taipei: 'Taipei', brussels: 'Brussels', singapore: 'Singapore' },
    },
    services: {
      title: 'Six ways to reach learners abroad, run by one team',
      gets: 'What you get', you: 'You',
      items: [
        ['Website content', 'Learners, parents and teachers want to read about your product in their own language. We write the pages they need before they buy or sign up.', ['Product and course pages written for one market', 'Prices, levels and practical questions made clear', 'A simple way to ask, try or buy']],
        ['Social media', 'People follow a brand long before they learn with it. We plan and make the posts that show them how your book, app or course works.', ['A plan for the right platforms', 'Posts and short videos in the local language', 'A clear next step for people who follow you']],
        ['Email marketing', 'People rarely choose a new way to learn on the first visit. A newsletter and a few automatic emails keep you in mind until they do.', ['Sign-up form and email tool set up', 'Welcome emails that go out by themselves', 'A regular newsletter in each language']],
        ['SEO and AI search', 'Learners, parents and teachers ask Google, and more and more often an AI assistant. We make sure you can be found in both.', ['Keywords and questions researched per market', 'A website that Google and AI assistants can read', 'Pages that answer real questions, in the local language']],
        ['Paid ads', 'Ads on search and social media for a launch, a new school year or a course date, leading to a page people can read.', ['Channel, audience and budget plan', 'Ads and landing pages in the local language', 'Enquiries tracked, campaigns adjusted']],
        ['Workshops and training', 'Open workshops on fixed dates, or a trainer who comes to your office and works with your team on your own products.', ['Open workshops you can join alone', 'Training for your team at your office', 'Materials in Chinese or English']],
      ],
    },
    plan: {
      title: 'Your first three months with us',
      months: [
        ['Month 1', 'We prepare', ['Study your market and your competitors', 'Write your pages, posts and ads', 'You approve the texts']],
        ['Month 2', 'We launch', ['Ads and new pages go online', 'The first newsletter goes out', 'You see how people react']],
        ['Month 3', 'We improve', ['Look at what brings enquiries', 'Do more of it and stop the rest', 'Agree on the next steps with you']],
      ],
      note: 'An example. Your plan depends on the services you choose and on your launch or course dates. Ads work fastest, and SEO needs longer than three months.',
    },
    results: {
      title: 'How we grew Mandarin Zest to 100,000 learners',
      body: ['Mandarin Zest teaches Chinese online. We grew their social media, set up their email marketing, and designed their website, their app and the structure of their paid membership.', 'More than 100,000 learners follow them today, and their Instagram following grew sixfold. We also manage the marketing of Asiaglot, a multilingual conference in Taipei.'],
      link: ['Read the Mandarin Zest case study', CASE], alt: 'Two parts of the Mandarin Zest Club app',
    },
    press: 'Featured in',
    audit: {
      title: 'See what learners abroad find when they look for something like yours',
      body: 'Answer a few questions. We write a short report on one market and walk you through it in a 30-minute call, in Mandarin or English. It is free.',
      points: ['How visible you are on Google there', 'Which competitors they find instead', 'Which channel to start with, and why'],
    },
    footer: { line: 'Digital marketing for education companies, between Asia and Europe.', privacy: 'Privacy policy', news: { title: 'Education marketing, in your inbox', text: 'Our newsletter, with practical advice on reaching learners in other countries.', email: 'Your email address', send: 'Subscribe', note: 'By subscribing, you agree to receive emails from Polylocal. You can unsubscribe at any time.', pop: ['Reach more learners abroad', 'Our newsletter tells you what is changing on Google, on social media and in email, and how education companies can use it to reach learners in other countries.', 'No thanks', 'Close'] } },
  },

  'zh-TW': {
    seo: ['Polylocal | 專為教育產業服務的數位行銷公司', '協助出版社、教材開發商、學習 App 與語言學校接觸歐洲學習者：當地語言網站、社群經營、電子報、SEO 與廣告投放，用學習者的母語帶來詢問、訂單與報名。'],
    nav: { label: '主選單', menu: '選單', home: 'Polylocal 首頁', skip: '跳到主要內容', langs: '語言', links: [['服務項目', '#services'], ['前三個月', '#plan'], ['成果', '#results']], cta: '免費市場健檢' },
    hero: {
      title: '下一批學習者在歐洲，我們讓他們找到你。',
      lead: '教材、App 或課程都準備好了，歐洲的學習者卻還不認識你。Polylocal 是專注於教育領域的數位行銷公司，協助出版社、教材開發商、學習 App 與學校，用當地人的母語介紹自己，把興趣變成訂單與報名。',
      primary: '預約免費市場健檢', secondary: '看服務項目',
      map: '地圖：從台北連結布魯塞爾，從亞洲連結歐洲',
      cities: { taipei: '台北', brussels: '布魯塞爾', singapore: '新加坡' },
    },
    services: {
      title: '六種方式接觸海外學習者，\u200b一個團隊全部搞定',
      gets: '你會得到', you: '你',
      items: [
        ['當地語言網站', '學習者、家長和老師都想用自己的語言了解你的產品。我們為你撰寫他們購買或報名前需要看到的頁面。', ['針對單一市場撰寫的產品與課程頁面', '價格、程度與常見疑問一次說清楚', '簡單的詢問、試用或購買方式']],
        ['社群經營', '在開始使用一個教育品牌之前，大家往往已經追蹤它很久了。我們規劃並製作內容，讓他們看見你的書、App 或課程怎麼幫助學習。', ['適合你的平台規劃', '當地語言的貼文與短影音', '讓追蹤者知道下一步該做什麼']],
        ['電子報行銷', '很少有人第一次造訪就換一種學習方式。電子報與幾封自動郵件，讓他們在做決定時想起你。', ['建置訂閱表單與郵件工具', '自動寄出的歡迎信', '各語言的定期電子報']],
        ['SEO 與 AI 搜尋', '學習者、家長和老師會問 Google，也越來越常直接問 AI 助理。我們讓你在兩邊都找得到。', ['研究各市場的關鍵字與常見問題', '讓 Google 與 AI 助理都讀得懂的網站', '用當地語言回答真實問題的頁面']],
        ['廣告投放', '配合新品上市、開學季或開課日期投放搜尋與社群廣告，並導向當地人看得懂的頁面。', ['管道、受眾與預算規劃', '當地語言的廣告與到達頁面', '追蹤詢問成效，持續調整']],
        ['工作坊與團隊培訓', '固定日期的公開工作坊，或由講師到你的公司，用你們自己的產品帶團隊實作。', ['個人也能報名的公開工作坊', '到府團隊培訓', '中文或英文教材']],
      ],
    },
    plan: {
      title: '合作的前三個月',
      months: [
        ['第 1 個月', '準備', ['研究你的市場與競爭對手', '撰寫網頁、貼文與廣告', '內容由你確認']],
        ['第 2 個月', '上線', ['廣告與新頁面上線', '寄出第一封電子報', '看到市場的第一波反應']],
        ['第 3 個月', '改進', ['檢視哪些做法帶來詢問', '有效的多做，沒效的停掉', '和你一起決定下一步']],
      ],
      note: '以上為範例，實際計畫依你選擇的服務與上市或開課時程而定。廣告見效最快，SEO 則需要三個月以上。',
    },
    results: {
      title: '我們帶 Mandarin\u00a0Zest \u200b累積十萬名學習者',
      body: ['Mandarin Zest 是線上中文學習品牌。我們經營他們的社群媒體、建立電子報行銷，並設計了網站、App 與付費會員制度。', '如今有超過十萬名學習者關注他們，Instagram 追蹤人數成長六倍。我們也負責 Asiaglot 的行銷，這是在台北舉辦的多語言研討會。'],
      link: ['閱讀 Mandarin Zest 案例', CASE], alt: 'Mandarin Zest Club App 的兩個畫面',
    },
    press: '媒體報導',
    audit: {
      title: '看看歐洲學習者搜尋時，找到的是誰',
      body: '回答幾個問題，我們就為你準備一份簡短的市場報告，並用 30 分鐘的線上會議以中文說明。完全免費。',
      points: ['你在當地 Google 上的能見度', '他們現在找到的是哪些競爭對手', '應該先從哪個管道開始，以及原因'],
    },
    footer: { line: '專為教育產業服務的數位行銷公司，連結亞洲與歐洲。', privacy: '隱私權政策', news: { title: '訂閱教育行銷電子報', text: '接觸海外學習者的實用建議，直接寄到你的信箱。', email: '你的電子郵件', send: '訂閱', note: '訂閱即表示你同意接收 Polylocal 的電子郵件，你可以隨時取消訂閱。', pop: ['接觸更多海外學習者', 'Google、社群媒體與電子郵件行銷有哪些新變化？我們的電子報為你整理重點，並告訴你教育品牌可以如何運用。', '不用了，謝謝', '關閉'] } },
  },

  'zh-CN': {
    seo: ['Polylocal | 专为教育行业服务的数字营销公司', '帮助出版社、教材开发商、学习 App 和语言学校接触欧洲学习者：当地语言网站、社交媒体运营、邮件营销、谷歌 SEO 与广告投放，用学习者的母语带来咨询、订单和报名。'],
    nav: { label: '主菜单', menu: '菜单', home: 'Polylocal 首页', skip: '跳到主要内容', langs: '语言', links: [['服务内容', '#services'], ['前三个月', '#plan'], ['成果', '#results']], cta: '免费市场诊断' },
    hero: {
      title: '下一批学习者在欧洲，我们让他们找到你。',
      lead: '教材、App 或课程都准备好了，欧洲的学习者却还不认识你。Polylocal 是专注于教育领域的数字营销公司，帮助出版社、教材开发商、学习 App 和学校，用当地人的母语介绍自己，把兴趣变成订单和报名。',
      primary: '预约免费市场诊断', secondary: '查看服务内容',
      map: '地图：从台北连接布鲁塞尔，从亚洲连接欧洲',
      cities: { taipei: '台北', brussels: '布鲁塞尔', singapore: '新加坡' },
    },
    services: {
      title: '六种方式接触海外学习者，\u200b一个团队全部负责',
      gets: '你会得到', you: '你',
      items: [
        ['当地语言网站', '学习者、家长和老师都想用自己的语言了解你的产品。我们为你撰写他们购买或报名前需要看到的页面。', ['针对单一市场撰写的产品和课程页面', '价格、程度和常见疑问一次说清楚', '简单的咨询、试用或购买方式']],
        ['社交媒体运营', '在开始使用一个教育品牌之前，大家往往已经关注它很久了。我们策划并制作内容，让他们看见你的书、App 或课程怎么帮助学习。', ['适合你的平台规划', '当地语言的帖子和短视频', '让粉丝知道下一步该做什么']],
        ['邮件营销', '很少有人第一次访问就换一种学习方式。电子报和几封自动邮件，让他们在做决定时想起你。', ['搭建订阅表单和邮件工具', '自动发出的欢迎邮件', '各语言的定期电子报']],
        ['SEO 与 AI 搜索', '学习者、家长和老师会问谷歌，也越来越常直接问 AI 助手。我们让你在两边都找得到。', ['研究各市场的关键词与常见问题', '让谷歌和 AI 助手都读得懂的网站', '用当地语言回答真实问题的页面']],
        ['广告投放', '配合新品上市、开学季或开课日期投放搜索和社交媒体广告，并引导到当地人看得懂的页面。', ['渠道、受众与预算规划', '当地语言的广告和落地页', '跟踪咨询效果，持续优化']],
        ['工作坊与团队培训', '固定日期的公开工作坊，或由讲师到你的公司，用你们自己的产品带团队实操。', ['个人也能报名的公开工作坊', '上门团队培训', '中文或英语教材']],
      ],
    },
    plan: {
      title: '合作的前三个月',
      months: [
        ['第 1 个月', '准备', ['研究你的市场和竞争对手', '撰写网页、帖子和广告', '内容由你确认']],
        ['第 2 个月', '上线', ['广告和新页面上线', '发出第一封电子报', '看到市场的第一波反应']],
        ['第 3 个月', '改进', ['查看哪些做法带来咨询', '有效的多做，没效的停掉', '和你一起决定下一步']],
      ],
      note: '以上为示例，实际计划取决于你选择的服务和上市或开课时间。广告见效最快，SEO 则需要三个月以上。',
    },
    results: {
      title: '我们带 Mandarin\u00a0Zest \u200b积累十万名学习者',
      body: ['Mandarin Zest 是在线中文学习品牌。我们运营他们的社交媒体、搭建邮件营销，并设计了网站、App 和付费会员体系。', '如今有超过十万名学习者关注他们，Instagram 粉丝增长六倍。我们也负责 Asiaglot 的营销，这是在台北举办的多语言研讨会。'],
      link: ['阅读 Mandarin Zest 案例', CASE], alt: 'Mandarin Zest Club App 的两个界面',
    },
    press: '媒体报道',
    audit: {
      title: '看看欧洲学习者搜索时，找到的是谁',
      body: '回答几个问题，我们就为你准备一份简短的市场报告，并用 30 分钟的线上会议以中文讲解。完全免费。',
      points: ['你在当地谷歌上的可见度', '他们现在找到的是哪些竞争对手', '应该先从哪个渠道开始，以及原因'],
    },
    footer: { line: '专为教育行业服务的数字营销公司，连接亚洲与欧洲。', privacy: '隐私政策', news: { title: '订阅教育营销电子报', text: '接触海外学习者的实用建议，直接发到你的邮箱。', email: '你的邮箱', send: '订阅', note: '订阅即表示你同意接收 Polylocal 的邮件，你可以随时取消订阅。', pop: ['接触更多海外学习者', '谷歌、社交媒体和邮件营销有哪些新变化？我们的电子报为你整理重点，并告诉你教育品牌可以如何利用。', '不用了，谢谢', '关闭'] } },
  },
};

