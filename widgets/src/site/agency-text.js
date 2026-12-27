// Homepage text for the marketing-agency version of polylocal.eu, in three languages.
// Each Chinese version is written for its own readers (Traditional / Simplified Chinese),
// not translated from the English. No em dashes. Edit here, then `npm run site`.

const CASE = '/blog/case-studies-11/case-study-building-a-digital-education-brand-from-scratch-mandarin-zest-29';

export const AGENCY = {
  en: {
    seo: ['Polylocal | Digital marketing agency for Asian companies in Europe', 'Buyer lists, LinkedIn, cold email, SEO and paid ads for Asian companies selling to Europe, in your buyers’ own language.'],
    nav: { label: 'Main', menu: 'Menu', home: 'Polylocal home', skip: 'Skip to content', langs: 'Language', links: [['Services', '#services'], ['First three months', '#plan'], ['Results', '#results'], ['Team', '#team']], cta: 'Free market audit' },
    hero: {
      title: 'Your next buyer is\u00a0in\u00a0Europe. Let’s\u00a0get\u00a0you\u00a0found.',
      lead: 'Your product is ready for Europe, but buyers there don’t know you yet. Polylocal is the digital marketing agency that introduces Asian companies to European buyers in their own language, and turns interest into sales meetings.',
      primary: 'Get a free market audit', secondary: 'See our services',
      map: 'Map: Taipei connected to Brussels, Asia to Europe',
      cities: { taipei: 'Taipei', brussels: 'Brussels', singapore: 'Singapore' },
    },
    services: {
      title: 'Five ways to reach European buyers, run by one team',
      gets: 'What you get', you: 'You',
      items: [
        ['Buyer lists', 'We find the companies that could buy from you, and the person in each one who makes the decision.', ['Companies filtered by country, industry and size', 'Names, job titles and checked contact details', 'A spreadsheet that is yours to keep']],
        ['LinkedIn optimization', 'Buyers look you up before they answer. We make sure they find a company worth calling.', ['Company page and sales profiles rewritten', 'Banner, photos and product list redesigned', 'Posts aimed at the people who decide']],
        ['Cold email', 'Short, personal emails sent from a properly prepared domain. Interested replies go straight to your sales team.', ['Domain set-up and warm-up', 'Email sequences written for each market', 'Replies sorted and passed on'], 'Some countries, such as Germany, require consent before a marketing email. There, we open with other channels.'],
        ['SEO', 'We get you found for the words European buyers use, which are rarely the ones in your catalogue.', ['Keyword and competitor research per market', 'Technical fixes on your website', 'Pages and articles written for each market, in its language']],
        ['Paid ads', 'Ads on search and social media in the markets you choose, leading to pages your buyers can read.', ['Channel, audience and budget plan', 'Ads and landing pages in the local language', 'Enquiries tracked, campaigns adjusted']],
      ],
    },
    plan: {
      title: 'What the first three months look like',
      body: 'Cold email and ads start the first conversations. SEO begins at the same time, because it takes longest to pay off.',
      months: ['Month 1', 'Month 2', 'Month 3'], week: 'Weeks {a} to {b}', prep: 'Preparing', run: 'Running',
      rows: [
        ['Buyer list', [[1, 2, 'Market audit', 0], [3, 4, 'First list', 0], [5, 12, 'List refined with what we learn', 1]]],
        ['LinkedIn', [[2, 3, 'Profiles', 0], [4, 12, 'Posts and monthly adjustments', 1]]],
        ['Cold email', [[2, 5, 'Domain warm-up', 0], [6, 12, 'Sending and follow-up', 1]]],
        ['Paid ads', [[3, 4, 'Landing page', 0], [5, 12, 'Ads live and adjusted', 1]]],
        ['SEO', [[2, 4, 'Keyword research', 0], [5, 12, 'New pages and articles', 1]]],
      ],
      note: 'A typical plan. Yours depends on your product, your market and what the audit shows.',
    },
    results: {
      title: 'How we grew Mandarin Zest to 80,000 learners in one year',
      body: ['Mandarin Zest teaches Chinese online. We grew their social media, set up their email marketing, and designed their website, their app and the structure of their paid membership.', 'They now reach more than 80,000 learners, and their Instagram following grew sixfold. We use the same methods to make your company known in Europe.'],
      link: ['Read the Mandarin Zest case study', CASE], alt: 'Two parts of the Mandarin Zest Club app',
    },
    team: {
      say: ['You say it in Mandarin.', 'They read it in {x}.'],
      asia: ['Your call with us', 'Meetings, plans and reports in Mandarin, written in Traditional or Simplified Chinese.'],
      europe: ['What your buyer reads', 'Emails, pages and ads written by a native speaker for each market, from Spain to Sweden.'],
      langs: ['German', 'French', 'Spanish', 'Italian', 'Dutch', 'Swedish'],
      press: 'Featured in',
    },
    audit: {
      title: 'See what European buyers find when they look for you',
      body: 'Choose one market. We study it and walk you through the findings in a 30-minute call, in Mandarin or English. It is free.',
      points: ['How visible you are on Google there', 'Which competitors your buyers find instead', 'Which channel to start with, and why'],
      f: { name: 'Name', company: 'Company', email: 'Work email', message: 'What do you sell, and where in Europe?', send: 'Request my free audit', subject: 'Free market audit' },
      privacy: 'We only use your details to reply to you.',
    },
    footer: { line: 'Digital marketing for Asian companies in Europe.', privacy: 'Privacy policy', news: { title: 'Selling in Europe, in your inbox', text: 'Our newsletter, with practical advice on reaching European buyers.', email: 'Your email address', send: 'Subscribe', note: 'By subscribing, you agree to receive emails from Polylocal. You can unsubscribe at any time.' } },
  },

  'zh-TW': {
    seo: ['Polylocal | 協助亞洲企業開拓歐洲市場的數位行銷公司', '買家名單、LinkedIn 優化、開發信、SEO 與廣告投放，用歐洲買家的母語，為你帶來詢問與商務會議。'],
    nav: { label: '主選單', menu: '選單', home: 'Polylocal 首頁', skip: '跳到主要內容', langs: '語言', links: [['服務項目', '#services'], ['前三個月', '#plan'], ['成果', '#results'], ['團隊', '#team']], cta: '免費市場健檢' },
    hero: {
      title: '下一個買家在歐洲，我們讓他們找到你。',
      lead: '產品準備好了，歐洲買家卻還不認識你。Polylocal 是專為亞洲企業服務的歐洲數位行銷公司，用買家的母語把你介紹給他們，把興趣變成商務會議。',
      primary: '預約免費市場健檢', secondary: '看服務項目',
      map: '地圖：從台北連結布魯塞爾，從亞洲連結歐洲',
      cities: { taipei: '台北', brussels: '布魯塞爾', singapore: '新加坡' },
    },
    services: {
      title: '五種接觸歐洲買家的方式，一個團隊全部搞定',
      gets: '你會得到', you: '你',
      items: [
        ['買家名單', '找出可能向你採購的公司，以及每家公司裡真正做決定的人。', ['依國家、產業與規模篩選的公司', '姓名、職稱與查證過的聯絡方式', '整理好的試算表，完全歸你所有']],
        ['LinkedIn 優化', '買家回覆之前，一定會先查你是誰。我們讓他們看到一家值得聯絡的公司。', ['重寫公司專頁與業務個人檔案', '重新設計橫幅、照片與產品介紹', '寫給決策者看的貼文']],
        ['開發信', '簡短、有針對性，從準備妥當的網域寄出。有興趣的回覆，直接轉給你的業務。', ['網域設定與預熱', '為每個市場撰寫的系列信件', '回信分類與轉交'], '德國等國家規定，行銷郵件須事先取得同意。在這些市場，我們會先從其他管道開始。'],
        ['SEO', '歐洲買家搜尋的字，往往不是你型錄上的字。我們讓你出現在他們真正搜尋的結果裡。', ['各市場的關鍵字與競爭對手研究', '網站技術問題修正', '為每個市場、以當地語言撰寫的頁面與文章']],
        ['廣告投放', '在你選定的市場投放搜尋與社群廣告，並導向買家看得懂的頁面。', ['管道、受眾與預算規劃', '當地語言的廣告與到達頁面', '追蹤詢問成效，持續調整']],
      ],
    },
    plan: {
      title: '合作的前三個月',
      body: '開發信與廣告先帶來第一批對話。SEO 見效最慢，所以同步起跑。',
      months: ['第 1 個月', '第 2 個月', '第 3 個月'], week: '第 {a} 至 {b} 週', prep: '準備', run: '執行',
      rows: [
        ['買家名單', [[1, 2, '市場健檢', 0], [3, 4, '第一版名單', 0], [5, 12, '依實際回應持續優化名單', 1]]],
        ['LinkedIn', [[2, 3, '整理檔案', 0], [4, 12, '貼文與每月調整', 1]]],
        ['開發信', [[2, 5, '網域預熱', 0], [6, 12, '寄送與跟進', 1]]],
        ['廣告投放', [[3, 4, '到達頁面', 0], [5, 12, '廣告上線並持續調整', 1]]],
        ['SEO', [[2, 4, '關鍵字研究', 0], [5, 12, '新頁面與文章', 1]]],
      ],
      note: '以上為一般情況，實際規劃會依你的產品、市場與健檢結果調整。',
    },
    results: {
      title: '一年內，我們帶 Mandarin\u00a0Zest \u200b累積八萬名學習者',
      body: ['Mandarin Zest 是線上中文學習品牌。我們經營他們的社群媒體、建立電子報行銷，並設計了網站、App 與付費會員制度。', '如今學習者超過八萬人，Instagram 追蹤人數成長六倍。我們用同樣的方法，讓歐洲市場認識你的公司。'],
      link: ['閱讀 Mandarin Zest 案例', CASE], alt: 'Mandarin Zest Club App 的兩個畫面',
    },
    team: {
      say: ['你用中文說，', '買家用{x}讀。'],
      asia: ['你和我們的會議', '會議、企劃與報告全程使用中文。'],
      europe: ['買家收到的訊息', '從西班牙到瑞典，郵件、網頁與廣告都由當地母語寫手撰寫。'],
      langs: ['德文', '法文', '西班牙文', '義大利文', '荷蘭文', '瑞典文'],
      press: '媒體報導',
    },
    audit: {
      title: '看看歐洲買家搜尋時，找到的是誰',
      body: '選一個市場，我們研究之後，用 30 分鐘的線上會議以中文為你說明結果。完全免費。',
      points: ['你在當地 Google 上的能見度', '買家現在找到的是哪些競爭對手', '應該先從哪個管道開始，以及原因'],
      f: { name: '姓名', company: '公司名稱', email: '公司 Email', message: '你的產品是什麼？想進入歐洲哪個市場？', send: '預約免費市場健檢', subject: '免費市場健檢' },
      privacy: '你的資料只會用來回覆你。',
    },
    footer: { line: '協助亞洲企業開拓歐洲市場的數位行銷公司。', privacy: '隱私權政策', news: { title: '訂閱歐洲市場電子報', text: '與歐洲買家往來的實用建議，直接寄到你的信箱。', email: '你的電子郵件', send: '訂閱', note: '訂閱即表示你同意接收 Polylocal 的電子郵件，你可以隨時取消訂閱。' } },
  },

  'zh-CN': {
    seo: ['Polylocal | 帮助亚洲企业开拓欧洲市场的数字营销公司', '买家名单、LinkedIn 优化、开发信、谷歌 SEO 与广告投放，用欧洲买家的母语，为你带来询盘和商务会议。'],
    nav: { label: '主菜单', menu: '菜单', home: 'Polylocal 首页', skip: '跳到主要内容', langs: '语言', links: [['服务内容', '#services'], ['前三个月', '#plan'], ['成果', '#results'], ['团队', '#team']], cta: '免费市场诊断' },
    hero: {
      title: '下一个买家在欧洲，我们让他们找到你。',
      lead: '产品准备好了，欧洲买家却还不认识你。Polylocal 是专为亚洲企业服务的欧洲数字营销公司，用买家的母语把你介绍给他们，把兴趣变成商务会议。',
      primary: '预约免费市场诊断', secondary: '查看服务内容',
      map: '地图：从台北连接布鲁塞尔，从亚洲连接欧洲',
      cities: { taipei: '台北', brussels: '布鲁塞尔', singapore: '新加坡' },
    },
    services: {
      title: '五种触达欧洲买家的方式，一个团队全部负责',
      gets: '你会得到', you: '你',
      items: [
        ['买家名单', '找出可能向你采购的公司，以及每家公司里真正拍板的人。', ['按国家、行业和规模筛选的公司', '姓名、职位和核实过的联系方式', '整理好的表格，完全归你所有']],
        ['LinkedIn 优化', '买家回复之前，一定会先查你是谁。我们让他们看到一家值得联系的公司。', ['重写公司主页和业务员个人主页', '重新设计横幅、照片和产品介绍', '写给决策人看的帖子']],
        ['开发信', '简短、有针对性，从准备妥当的域名发出。有意向的回复，直接转给你的业务团队。', ['域名设置与预热', '为每个市场撰写的系列邮件', '回复分类与转交'], '德国等国家规定，营销邮件须事先征得同意。在这些市场，我们会先从其他渠道入手。'],
        ['谷歌 SEO', '欧洲买家搜索的词，往往不是你产品目录上的词。我们让你出现在他们真正搜索的结果里。', ['各市场的关键词与竞争对手研究', '独立站技术问题修复', '为每个市场、以当地语言撰写的页面和文章']],
        ['广告投放', '在你选定的市场投放搜索和社交媒体广告，并引导到买家看得懂的页面。', ['渠道、受众与预算规划', '当地语言的广告和落地页', '跟踪询盘效果，持续优化']],
      ],
    },
    plan: {
      title: '合作的前三个月',
      body: '开发信和广告先带来第一批对话。SEO 见效最慢，所以同步启动。',
      months: ['第 1 个月', '第 2 个月', '第 3 个月'], week: '第 {a} 至 {b} 周', prep: '准备', run: '执行',
      rows: [
        ['买家名单', [[1, 2, '市场诊断', 0], [3, 4, '第一版名单', 0], [5, 12, '根据实际反馈持续优化名单', 1]]],
        ['LinkedIn', [[2, 3, '优化主页', 0], [4, 12, '帖子与每月调整', 1]]],
        ['开发信', [[2, 5, '域名预热', 0], [6, 12, '发送与跟进', 1]]],
        ['广告投放', [[3, 4, '落地页', 0], [5, 12, '广告上线并持续优化', 1]]],
        ['谷歌 SEO', [[2, 4, '关键词研究', 0], [5, 12, '新页面和文章', 1]]],
      ],
      note: '以上为一般情况，实际方案会根据你的产品、市场和诊断结果调整。',
    },
    results: {
      title: '一年内，我们带 Mandarin\u00a0Zest \u200b积累八万名学习者',
      body: ['Mandarin Zest 是在线中文学习品牌。我们运营他们的社交媒体、搭建邮件营销，并设计了网站、App 和付费会员体系。', '如今学习者超过八万人，Instagram 粉丝增长六倍。我们用同样的方法，让欧洲市场认识你的公司。'],
      link: ['阅读 Mandarin Zest 案例', CASE], alt: 'Mandarin Zest Club App 的两个界面',
    },
    team: {
      say: ['你用中文说，', '买家用{x}读。'],
      asia: ['你和我们的会议', '会议、方案和报告全程使用中文。'],
      europe: ['买家收到的信息', '从西班牙到瑞典，邮件、网页和广告都由当地母语写手撰写。'],
      langs: ['德语', '法语', '西班牙语', '意大利语', '荷兰语', '瑞典语'],
      press: '媒体报道',
    },
    audit: {
      title: '看看欧洲买家搜索时，找到的是谁',
      body: '选一个市场，我们研究之后，用 30 分钟的线上会议以中文为你讲解结果。完全免费。',
      points: ['你在当地谷歌上的可见度', '买家现在找到的是哪些竞争对手', '应该先从哪个渠道开始，以及原因'],
      f: { name: '姓名', company: '公司名称', email: '公司邮箱', message: '你的产品是什么？想进入欧洲哪个市场？', send: '预约免费市场诊断', subject: '免费市场诊断' },
      privacy: '你的信息只会用来回复你。',
    },
    footer: { line: '帮助亚洲企业开拓欧洲市场的数字营销公司。', privacy: '隐私政策', news: { title: '订阅欧洲市场电子报', text: '与欧洲买家打交道的实用建议，直接发到你的邮箱。', email: '你的邮箱', send: '订阅', note: '订阅即表示你同意接收 Polylocal 的邮件，你可以随时取消订阅。' } },
  },
};

// One sentence, shown in Chinese and in each buyer language on the homepage (same order as team.langs).
// The Chinese sentence is written the same way in Traditional and Simplified.
export const SAMPLE = {
  zh: '十天就可以交付。',
  eu: [['de', 'Lieferung in zehn\u00a0Tagen.'], ['fr', 'Livraison en dix\u00a0jours.'], ['es', 'Entrega en diez\u00a0días.'], ['it', 'Consegna in dieci\u00a0giorni.'], ['nl', 'Levering in tien\u00a0dagen.'], ['sv', 'Leverans inom tio\u00a0dagar.']],
};
