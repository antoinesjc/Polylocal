// Homepage text for the marketing-agency version of polylocal.eu, in three languages.
// Each Chinese version is written for its own readers (Taiwan / Mainland China),
// not translated from the English. No em dashes. Edit here, then `npm run site`.

// Hero example: what a buyer types, who we contact, what the ad says. Shared by all languages.
export const MARKETS = ['de', 'fr', 'it', 'es', 'nl'];
export const PRODUCTS = ['tools', 'bike', 'software'];
export const EXAMPLES = {
  de: {
    job: 'Einkaufsleiter',
    tools: ['Hersteller Präzisionswerkzeuge', 'Muster unserer Präzisionswerkzeuge zum Testen'],
    bike: ['Lieferant Fahrradteile', 'Muster unserer Fahrradteile zum Testen'],
    software: ['Software für Produktionsmanagement', 'Demo unserer Software für Produktionsmanagement'],
  },
  fr: {
    job: 'Responsable achats',
    tools: ['fabricant d’outils de précision', 'Échantillons d’outils de précision à tester'],
    bike: ['fournisseur de pièces de vélo', 'Échantillons de pièces de vélo à tester'],
    software: ['logiciel de gestion de production', 'Démo de notre logiciel de gestion de production'],
  },
  es: {
    job: 'Responsable de compras',
    tools: ['fabricante de herramientas de precisión', 'Muestras de herramientas de precisión para probar'],
    bike: ['proveedor de piezas de bicicleta', 'Muestras de piezas de bicicleta para probar'],
    software: ['software de gestión de producción', 'Demo de nuestro software de gestión de producción'],
  },
  it: {
    job: 'Responsabile acquisti',
    tools: ['produttore di utensili di precisione', 'Campioni di utensili di precisione da provare'],
    bike: ['fornitore di componenti per biciclette', 'Campioni di componenti per biciclette da provare'],
    software: ['software di gestione della produzione', 'Demo del nostro software di gestione della produzione'],
  },
  nl: {
    job: 'Inkoopmanager',
    tools: ['fabrikant precisiegereedschap', 'Monsters van precisiegereedschap om te testen'],
    bike: ['leverancier fietsonderdelen', 'Monsters van fietsonderdelen om te testen'],
    software: ['software voor productiebeheer', 'Demo van onze software voor productiebeheer'],
  },
};

const REDAI = '/blog/case-studies-11/redai-two-polish-buyers-in-six-months-37';

export const AGENCY = {
  en: {
    seo: ['Polylocal | Digital marketing agency for Taiwanese and Chinese companies in Europe', 'Buyer lists, LinkedIn, cold email, SEO and paid ads for Taiwanese and Chinese companies selling to Europe, in your buyers’ own language.'],
    nav: { label: 'Main', menu: 'Menu', home: 'Polylocal home', skip: 'Skip to content', langs: 'Language', links: [['Services', '#services'], ['First three months', '#plan'], ['Results', '#results'], ['Team', '#team']], cta: 'Free market audit' },
    hero: {
      title: 'Your next European buyer is searching in {lang}.',
      lead: 'Polylocal is the digital marketing agency for Taiwanese and Chinese companies selling to Europe. We reach your buyers in their own language and turn their interest into sales meetings.',
      primary: 'Get a free market audit', secondary: 'See our services',
      sell: 'You sell', buyer: 'Your buyer is in',
      products: { tools: 'Precision tools', bike: 'Bicycle parts', software: 'Factory software' },
      markets: { de: 'Germany', fr: 'France', it: 'Italy', es: 'Spain', nl: 'Netherlands' },
      langs: { de: 'German', fr: 'French', it: 'Italian', es: 'Spanish', nl: 'Dutch' },
      map: 'Map: your company in Asia, connected to buyers in Europe',
      cities: { taipei: 'Taipei', shanghai: 'Shanghai', shenzhen: 'Shenzhen', de: 'Berlin', fr: 'Paris', it: 'Milan', es: 'Madrid', nl: 'Amsterdam' },
      types: 'What they type into Google', meets: 'Who we contact on LinkedIn', ad: 'What your ad says',
      gloss: { tools: 'precision tools manufacturer', bike: 'bicycle parts supplier', software: 'production management software' },
      job: 'purchasing manager',
      adGloss: { tools: 'Samples of precision tools to test', bike: 'Samples of bicycle parts to test', software: 'A demo of production management software' },
    },
    services: {
      title: 'Five ways to reach European buyers, run by one team',
      gets: 'What you get',
      items: [
        ['Buyer lists', 'We find the companies that could buy from you, and the person in each one who makes the decision.', ['Companies filtered by country, industry and size', 'Names, job titles and checked contact details', 'A spreadsheet that is yours to keep']],
        ['LinkedIn outreach', 'Buyers look you up before they answer. We fix what they see, then start the conversation.', ['Company page and sales profiles rewritten', 'Invitations and follow-ups in the buyer’s language', 'Posts aimed at the people who decide']],
        ['Cold email', 'Short, personal emails sent from a properly prepared domain. Interested replies go straight to your sales team.', ['Domain set-up and warm-up', 'Email sequences written for each market', 'Replies sorted and passed on'], 'Some countries, such as Germany, require consent before a marketing email. There, we open with other channels.'],
        ['SEO', 'We get you found for the words European buyers use, which are rarely the ones in your catalogue.', ['Keyword and competitor research per market', 'Technical fixes on your website', 'Pages and articles written for each market, in its language']],
        ['Paid ads', 'Ads on search and social media in the markets you choose, leading to pages your buyers can read.', ['Channel, audience and budget plan', 'Ads and landing pages in the local language', 'Enquiries tracked, campaigns adjusted']],
      ],
    },
    plan: {
      title: 'What the first three months look like',
      body: 'Outreach and ads start the first conversations. SEO begins at the same time, because it takes longest to pay off.',
      months: ['Month 1', 'Month 2', 'Month 3'], week: 'Weeks {a} to {b}', prep: 'Preparing', run: 'Running',
      rows: [
        ['Buyer list', [[1, 2, 'Market audit', 0], [3, 4, 'First list', 0], [5, 12, 'List refined with what we learn', 1]]],
        ['LinkedIn', [[2, 3, 'Profiles', 0], [4, 12, 'Conversations with buyers', 1]]],
        ['Cold email', [[2, 5, 'Domain warm-up', 0], [6, 12, 'Sending and follow-up', 1]]],
        ['Paid ads', [[3, 4, 'Landing page', 0], [5, 12, 'Ads live and adjusted', 1]]],
        ['SEO', [[2, 4, 'Keyword research', 0], [5, 12, 'New pages and articles', 1]]],
      ],
      note: 'A typical plan. Yours depends on your product, your market and what the audit shows.',
    },
    results: {
      title: 'Redai found two European buyers in six months',
      body: ['Redai makes precision tools in Taiwan. It had a good product, but no contacts in Europe and no sales materials written for European customers.', 'We adapted its website and catalogues, identified potential buyers, contacted them in their own language and followed up until they were ready to talk. The first two buyers, both in Poland, came within six months.'],
      link: ['Read the Redai case study', REDAI], alt: 'Europe on a globe',
      own: 'We also do this for ourselves. Mandarin Zest, our own Chinese-learning brand, went from zero to more than 80,000 learners in one year.',
    },
    team: {
      title: 'You talk to us in Mandarin. Your buyers hear from us in their language.',
      body: 'We know both sides, and we explain each to the other: European buyers to you, and your company to them.',
      cities: [['On your side', 'Calls, plans and reports in Mandarin, written in Traditional or Simplified Chinese.'], ['On your buyers’ side', 'Campaigns written for each market, from Spain to Sweden.']],
      clients: 'We have worked with', press: 'Featured in',
    },
    audit: {
      title: 'See what European buyers find when they look for you',
      body: 'Choose one market. We study it and walk you through the findings in a 30-minute call, in Mandarin or English. It is free.',
      points: ['How visible you are on Google there', 'Which competitors your buyers find instead', 'Which channel to start with, and why'],
      f: { name: 'Name', company: 'Company', email: 'Work email', message: 'What do you sell, and where in Europe?', send: 'Request my free audit', subject: 'Free market audit' },
      privacy: 'We only use your details to reply to you.',
    },
    footer: { line: 'Digital marketing for Taiwanese and Chinese companies in Europe.', privacy: 'Privacy policy' },
  },

  'zh-TW': {
    seo: ['Polylocal | 協助台灣與中國企業開拓歐洲市場的數位行銷公司', '買家名單、LinkedIn 開發、開發信、SEO 與廣告投放，用歐洲買家的母語，為你帶來詢問與商務會議。'],
    nav: { label: '主選單', menu: '選單', home: 'Polylocal 首頁', skip: '跳到主要內容', langs: '語言', links: [['服務項目', '#services'], ['前三個月', '#plan'], ['成果', '#results'], ['團隊', '#team']], cta: '免費市場健檢' },
    hero: {
      title: '你的下一個歐洲買家，正在用{lang}搜尋。',
      lead: 'Polylocal 是專為台灣與中國企業服務的歐洲數位行銷公司。我們用買家的母語找到他們，把興趣變成一場場商務會議。',
      primary: '預約免費市場健檢', secondary: '看服務項目',
      sell: '你的產品', buyer: '買家所在地',
      products: { tools: '精密工具', bike: '自行車零件', software: '工廠管理軟體' },
      markets: { de: '德國', fr: '法國', it: '義大利', es: '西班牙', nl: '荷蘭' },
      langs: { de: '德文', fr: '法文', it: '義大利文', es: '西班牙文', nl: '荷蘭文' },
      map: '地圖：把你在亞洲的公司與歐洲買家連起來',
      cities: { taipei: '台北', shanghai: '上海', shenzhen: '深圳', de: '柏林', fr: '巴黎', it: '米蘭', es: '馬德里', nl: '阿姆斯特丹' },
      types: '他們在 Google 輸入', meets: '我們在 LinkedIn 聯繫', ad: '你的廣告這樣寫',
      gloss: { tools: '精密工具製造商', bike: '自行車零件供應商', software: '生產管理軟體' },
      job: '採購經理',
      adGloss: { tools: '精密工具樣品，歡迎試用', bike: '自行車零件樣品，歡迎試用', software: '生產管理軟體展示' },
    },
    services: {
      title: '五種接觸歐洲買家的方式，一個團隊全部搞定',
      gets: '你會得到',
      items: [
        ['買家名單', '找出可能向你採購的公司，以及每家公司裡真正做決定的人。', ['依國家、產業與規模篩選的公司', '姓名、職稱與查證過的聯絡方式', '整理好的試算表，完全歸你所有']],
        ['LinkedIn 開發', '買家回覆之前，一定會先查你是誰。我們先把門面整理好，再主動開口。', ['重寫公司專頁與業務個人檔案', '用買家的語言發送邀請並持續跟進', '寫給決策者看的貼文']],
        ['開發信', '簡短、有針對性，從準備妥當的網域寄出。有興趣的回覆，直接轉給你的業務。', ['網域設定與預熱', '為每個市場撰寫的系列信件', '回信分類與轉交'], '德國等國家規定，行銷郵件須事先取得同意。在這些市場，我們會先從其他管道開始。'],
        ['SEO', '歐洲買家搜尋的字，往往不是你型錄上的字。我們讓你出現在他們真正搜尋的結果裡。', ['各市場的關鍵字與競爭對手研究', '網站技術問題修正', '為每個市場、以當地語言撰寫的頁面與文章']],
        ['廣告投放', '在你選定的市場投放搜尋與社群廣告，並導向買家看得懂的頁面。', ['管道、受眾與預算規劃', '當地語言的廣告與到達頁面', '追蹤詢問成效，持續調整']],
      ],
    },
    plan: {
      title: '合作的前三個月',
      body: '主動開發與廣告先帶來第一批對話。SEO 見效最慢，所以同步起跑。',
      months: ['第 1 個月', '第 2 個月', '第 3 個月'], week: '第 {a} 至 {b} 週', prep: '準備', run: '執行',
      rows: [
        ['買家名單', [[1, 2, '市場健檢', 0], [3, 4, '第一版名單', 0], [5, 12, '依實際回應持續優化名單', 1]]],
        ['LinkedIn', [[2, 3, '整理檔案', 0], [4, 12, '與買家對話', 1]]],
        ['開發信', [[2, 5, '網域預熱', 0], [6, 12, '寄送與跟進', 1]]],
        ['廣告投放', [[3, 4, '到達頁面', 0], [5, 12, '廣告上線並持續調整', 1]]],
        ['SEO', [[2, 4, '關鍵字研究', 0], [5, 12, '新頁面與文章', 1]]],
      ],
      note: '以上為一般情況，實際規劃會依你的產品、市場與健檢結果調整。',
    },
    results: {
      title: 'Redai 在六個月內\u200b找到兩家歐洲買主',
      body: ['Redai 是台灣的精密工具製造商。產品很好，但在歐洲沒有人脈，也沒有為歐洲客戶準備的銷售資料。', '我們調整了網站與型錄，找出潛在買家，用對方的語言聯繫，並持續跟進到對方願意坐下來談。六個月內，波蘭的前兩家買主就此到位。'],
      link: ['閱讀 Redai 案例', REDAI], alt: '地球儀上的歐洲',
      own: '我們也這樣經營自己的品牌。我們的中文學習品牌 Mandarin Zest，一年內從零成長到超過八萬名學習者。',
    },
    team: {
      title: '你跟我們說中文，我們跟買家說他們的語言',
      body: '我們熟悉兩端的市場與做事方式，幫你把歐洲講清楚，也幫歐洲買家認識你。',
      cities: [['在你這一端', '會議、企劃與報告全程使用中文。'], ['在買家那一端', '從西班牙到瑞典，為每個市場撰寫專屬的行銷內容。']],
      clients: '合作過的企業與組織', press: '媒體報導',
    },
    audit: {
      title: '看看歐洲買家搜尋時，找到的是誰',
      body: '選一個市場，我們研究之後，用 30 分鐘的線上會議以中文為你說明結果。完全免費。',
      points: ['你在當地 Google 上的能見度', '買家現在找到的是哪些競爭對手', '應該先從哪個管道開始，以及原因'],
      f: { name: '姓名', company: '公司名稱', email: '公司 Email', message: '你的產品是什麼？想進入歐洲哪個市場？', send: '預約免費市場健檢', subject: '免費市場健檢' },
      privacy: '你的資料只會用來回覆你。',
    },
    footer: { line: '協助台灣與中國企業開拓歐洲市場的數位行銷公司。', privacy: '隱私權政策' },
  },

  'zh-CN': {
    seo: ['Polylocal | 帮助中国企业开拓欧洲市场的数字营销公司', '买家名单、LinkedIn 开发、开发信、谷歌 SEO 与广告投放，用欧洲买家的母语，为你带来询盘和商务会议。'],
    nav: { label: '主菜单', menu: '菜单', home: 'Polylocal 首页', skip: '跳到主要内容', langs: '语言', links: [['服务内容', '#services'], ['前三个月', '#plan'], ['成果', '#results'], ['团队', '#team']], cta: '免费市场诊断' },
    hero: {
      title: '你的下一个欧洲买家，正在用{lang}搜索。',
      lead: 'Polylocal 是专为中国大陆和台湾企业服务的欧洲数字营销公司。我们用买家的母语找到他们，把兴趣变成一场场商务会议。',
      primary: '预约免费市场诊断', secondary: '查看服务内容',
      sell: '你的产品', buyer: '买家所在地',
      products: { tools: '精密工具', bike: '自行车配件', software: '工厂管理软件' },
      markets: { de: '德国', fr: '法国', it: '意大利', es: '西班牙', nl: '荷兰' },
      langs: { de: '德语', fr: '法语', it: '意大利语', es: '西班牙语', nl: '荷兰语' },
      map: '地图：把你在亚洲的公司与欧洲买家连起来',
      cities: { taipei: '台北', shanghai: '上海', shenzhen: '深圳', de: '柏林', fr: '巴黎', it: '米兰', es: '马德里', nl: '阿姆斯特丹' },
      types: '他们在谷歌输入', meets: '我们在 LinkedIn 联系', ad: '你的广告这样写',
      gloss: { tools: '精密工具制造商', bike: '自行车配件供应商', software: '生产管理软件' },
      job: '采购经理',
      adGloss: { tools: '精密工具样品，欢迎试用', bike: '自行车配件样品，欢迎试用', software: '生产管理软件演示' },
    },
    services: {
      title: '五种触达欧洲买家的方式，一个团队全部负责',
      gets: '你会得到',
      items: [
        ['买家名单', '找出可能向你采购的公司，以及每家公司里真正拍板的人。', ['按国家、行业和规模筛选的公司', '姓名、职位和核实过的联系方式', '整理好的表格，完全归你所有']],
        ['LinkedIn 开发', '买家回复之前，一定会先查你是谁。我们先把主页做好，再主动开口。', ['重写公司主页和业务员个人主页', '用买家的语言发送邀请并持续跟进', '写给决策人看的帖子']],
        ['开发信', '简短、有针对性，从准备妥当的域名发出。有意向的回复，直接转给你的业务团队。', ['域名设置与预热', '为每个市场撰写的系列邮件', '回复分类与转交'], '德国等国家规定，营销邮件须事先征得同意。在这些市场，我们会先从其他渠道入手。'],
        ['谷歌 SEO', '欧洲买家搜索的词，往往不是你产品目录上的词。我们让你出现在他们真正搜索的结果里。', ['各市场的关键词与竞争对手研究', '独立站技术问题修复', '为每个市场、以当地语言撰写的页面和文章']],
        ['广告投放', '在你选定的市场投放搜索和社交媒体广告，并引导到买家看得懂的页面。', ['渠道、受众与预算规划', '当地语言的广告和落地页', '跟踪询盘效果，持续优化']],
      ],
    },
    plan: {
      title: '合作的前三个月',
      body: '主动开发和广告先带来第一批对话。SEO 见效最慢，所以同步启动。',
      months: ['第 1 个月', '第 2 个月', '第 3 个月'], week: '第 {a} 至 {b} 周', prep: '准备', run: '执行',
      rows: [
        ['买家名单', [[1, 2, '市场诊断', 0], [3, 4, '第一版名单', 0], [5, 12, '根据实际反馈持续优化名单', 1]]],
        ['LinkedIn', [[2, 3, '优化主页', 0], [4, 12, '与买家对话', 1]]],
        ['开发信', [[2, 5, '域名预热', 0], [6, 12, '发送与跟进', 1]]],
        ['广告投放', [[3, 4, '落地页', 0], [5, 12, '广告上线并持续优化', 1]]],
        ['谷歌 SEO', [[2, 4, '关键词研究', 0], [5, 12, '新页面和文章', 1]]],
      ],
      note: '以上为一般情况，实际方案会根据你的产品、市场和诊断结果调整。',
    },
    results: {
      title: 'Redai 在六个月内\u200b找到两家欧洲买家',
      body: ['Redai 是台湾的精密工具制造商。产品很好，但在欧洲没有人脉，也没有为欧洲客户准备的销售资料。', '我们调整了网站和产品目录，找出潜在买家，用对方的语言联系，并持续跟进到对方愿意坐下来谈。六个月内，波兰的前两家买家就此到位。'],
      link: ['阅读 Redai 案例（繁体中文）', `/zh_TW${REDAI}`], alt: '地球仪上的欧洲',
      own: '我们也这样经营自己的品牌。我们的中文学习品牌 Mandarin Zest，一年内从零增长到超过八万名学习者。',
    },
    team: {
      title: '你跟我们说中文，我们跟买家说他们的语言',
      body: '我们熟悉两端的市场和做事方式，帮你把欧洲讲清楚，也帮欧洲买家认识你。',
      cities: [['在你这一端', '会议、方案和报告全程使用中文。'], ['在买家那一端', '从西班牙到瑞典，为每个市场撰写专属的营销内容。']],
      clients: '合作过的企业与组织', press: '媒体报道',
    },
    audit: {
      title: '看看欧洲买家搜索时，找到的是谁',
      body: '选一个市场，我们研究之后，用 30 分钟的线上会议以中文为你讲解结果。完全免费。',
      points: ['你在当地谷歌上的可见度', '买家现在找到的是哪些竞争对手', '应该先从哪个渠道开始，以及原因'],
      f: { name: '姓名', company: '公司名称', email: '公司邮箱', message: '你的产品是什么？想进入欧洲哪个市场？', send: '预约免费市场诊断', subject: '免费市场诊断' },
      privacy: '你的信息只会用来回复你。',
    },
    footer: { line: '帮助中国大陆和台湾企业开拓欧洲市场的数字营销公司。', privacy: '隐私政策' },
  },
};
