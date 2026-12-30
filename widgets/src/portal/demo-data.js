// Sample data for the portal demo. t(en, tw, cn) is text a client reads in their own language.
window.PORTAL = (function () {
  function t(en, tw, cn) { return { en: en, tw: tw, cn: cn }; }
  return {
    today: '2027-02-10',
    channels: {
      plan: t('Strategy', '策略', '策略'), site: t('Website', '網站', '网站'), social: t('Social media', '社群經營', '社交媒体'),
      email: t('Email marketing', '電子報行銷', '邮件营销'), seo: t('SEO', 'SEO', '谷歌 SEO'), ads: t('Paid ads', '廣告投放', '广告投放'),
    },
    client: {
        id: 'readers', name: 'Sample Learning', market: t('Germany', '德國', '德国'),
        goal: t('A hundred free trials of the learning app from Germany, by the end of April.', '在四月底前，在德國累積一百位學習 App 免費試用者。', '在四月底前，在德国累积一百位学习 App 免费试用者。'),
        plan: [
          { id: 'm1', ch: 'plan', due: '2027-01-15', done: true, name: t('Market audit presented', '市場健檢報告', '市场诊断报告') },
          { id: 'm2', ch: 'site', due: '2027-01-29', done: true, name: t('App page in German', 'App 德文頁面', 'App 德语页面') },
          { id: 'm3', ch: 'social', due: '2027-02-05', done: true, name: t('Themes and calendar for Instagram', 'Instagram 主題與發文計畫', 'Instagram 主题与发帖计划') },
          { id: 'm4', ch: 'ads', due: '2027-02-17', done: false, name: t('Landing page for the free trial', '免費試用到達頁面', '免费试用落地页') },
          { id: 'm5', ch: 'seo', due: '2027-02-26', done: false, name: t('Six pages that answer common questions', '六個回答常見問題的頁面', '六个回答常见问题的页面') },
          { id: 'm6', ch: 'ads', due: '2027-03-03', done: false, name: t('Search ads live', '搜尋廣告上線', '搜索广告上线') },
          { id: 'm7', ch: 'social', due: '2027-03-31', done: false, name: t('Eight posts that teach something', '八篇教學貼文', '八篇教学帖子') },
        ],
        approvals: [
          { id: 'a1', state: 'open', name: t('Text of the free trial page', '免費試用頁面文案', '免费试用页面文案'), why: t('We need your yes by 12 February to go online on the 17th.', '請在 2 月 12 日前確認，才能於 17 日上線。', '请在 2 月 12 日前确认，才能于 17 日上线。') },
        ],
        updates: [
          { date: '2027-02-09', ch: 'social', text: t('The first two posts are published, both in German.', '前兩篇德文貼文已發布。', '前两篇德语帖子已发布。') },
          { date: '2027-02-05', ch: 'social', text: t('The calendar until the end of March is ready. It follows your launch date.', '到三月底的發文計畫已完成，並配合你的上市日期。', '到三月底的发帖计划已完成，并配合你的上市日期。') },
          { date: '2027-01-29', ch: 'site', text: t('Your app page is online in German, with levels, prices and screenshots.', 'App 的德文頁面已上線，包含程度、價格與畫面截圖。', 'App 的德语页面已上线，包含程度、价格和界面截图。') },
        ],
        weeks: ['2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25', '2027-02-01', '2027-02-08'],
        stats: { visits: [38, 41, 55, 72, 96, 124], replies: [0, 0, 2, 5, 9, 14], meetings: [0, 0, 2, 4, 7, 11] },
        report: t('January was about preparation: the audit, the plan and your app page in German. The first enquiries came in the third week. In February we add a page for the free trial, so that people who hear about you have an easy first step.', '一月以準備工作為主：市場健檢、計畫與App 的德文頁面。第三週收到第一批詢問。二月我們會推出免費試用頁面，讓認識你的人能輕鬆踏出第一步。', '一月以准备工作为主：市场诊断、计划和App 的德语页面。第三周收到第一批咨询。二月我们会推出免费试用页面，让认识你的人能轻松迈出第一步。'),
    },
  };
})();
