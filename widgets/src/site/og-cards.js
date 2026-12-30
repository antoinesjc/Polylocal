// Preview pictures for the main pages (LinkedIn, Facebook, LINE and so on). Lines are broken by hand.
// After a change: CHROMIUM=... node scripts/build-og.mjs, then npm run site. art: book, map, mail, search, people, or a scene of agency-dots.js with its time.
const card = (file, art, en, tw, cn) => ({ file, art, en, 'zh-TW': tw, 'zh-CN': cn });
const HOME = card('home', ['book'], ['Your next learners', 'live abroad.', 'Let’s get you found.'], ['下一批學習者', '在歐洲。', '我們讓他們找到你。'], ['下一批学习者', '在欧洲。', '我们让他们找到你。']);
export const OG = {
  '/': HOME,
  '/services': card('services', ['services', 0.7], ['Marketing services', 'for education', 'companies'], ['教育品牌的', '數位行銷服務'], ['教育品牌的', '数字营销服务']),
  '/services/local-websites': card('local-websites', ['sign', 0], ['Website content', 'for education', 'companies'], ['教育品牌的', '當地語言網站'], ['教育品牌的', '当地语言网站']),
  '/services/social-media': card('social-media', ['sign', 1], ['Social media', 'for education', 'companies'], ['教育品牌的', '社群經營'], ['教育品牌的', '社交媒体运营']),
  '/services/email-marketing': card('email-marketing', ['sign', 2], ['Email marketing', 'for education', 'companies'], ['教育品牌的', '電子報行銷'], ['教育品牌的', '邮件营销']),
  '/services/seo': card('seo', ['sign', 3], ['SEO and AI search', 'for education', 'companies'], ['教育品牌的', 'SEO 與 AI 搜尋'], ['教育品牌的', 'SEO 与 AI 搜索']),
  '/services/paid-ads': card('paid-ads', ['sign', 4], ['Paid ads', 'for education', 'companies'], ['教育品牌的', '廣告投放'], ['教育品牌的', '广告投放']),
  '/services/training': card('training', ['sign', 5], ['Marketing training', 'for education', 'companies'], ['教育品牌的', '行銷工作坊與培訓'], ['教育品牌的', '营销工作坊与培训']),
  '/how-we-work': card('how-we-work', ['how', 5.6], ['One plan,', 'one dashboard'], ['一份計畫，', '一個平台'], ['一份计划，', '一个平台']),
  '/events': card('events', ['events', 5.6], ['Events and', 'workshops'], ['活動與工作坊'], ['活动与工作坊']),
  '/insight': card('insight', ['insights', 3.4], ['Education marketing', 'in Europe and Taiwan:', 'our guides'], ['歐洲教育市場', '行銷指南'], ['欧洲教育市场', '营销指南']),
  '/about-us': card('about-us', ['map'], ['Education marketing', 'between Asia', 'and Europe'], ['亞洲與歐洲之間的', '教育行銷'], ['亚洲与欧洲之间的', '教育营销']),
  '/contactus': card('contactus', ['sign', 3], ['Free market audit', 'for education', 'companies'], ['教育品牌的', '免費市場健檢'], ['教育品牌的', '免费市场诊断']),
  '/contact': card('contact', ['sign', 2], ['Contact us'], ['聯絡我們'], ['联系我们']),
  '/work-with-us': card('work-with-us', ['sign', 5], ['Freelance marketers', 'wanted, for every', 'European market'], ['徵求歐洲市場', '自由接案行銷人'], ['招募欧洲市场', '自由职业营销人']),
};
