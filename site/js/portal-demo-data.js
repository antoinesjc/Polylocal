// Sample data for the portal demo. t(en, tw, cn) is text a client reads in their own language.
window.PORTAL = (function () {
  function t(en, tw, cn) { return { en: en, tw: tw, cn: cn }; }
  return {
    today: '2027-02-10',
    channels: {
      plan: t('Strategy', '策略', '策略'), list: t('Buyer list', '買家名單', '买家名单'), linkedin: t('LinkedIn', 'LinkedIn', 'LinkedIn'),
      email: t('Email marketing', '電子報行銷', '邮件营销'), seo: t('SEO', 'SEO', '谷歌 SEO'), ads: t('Paid ads', '廣告投放', '广告投放'),
    },
    client: {
        id: 'tools', name: 'Sample Tools', market: t('Germany', '德國', '德国'),
        goal: t('Ten sales meetings with German industrial buyers by the end of April.', '在四月底前，與德國工業買家進行十場商務會議。', '在四月底前，与德国工业买家进行十场商务会议。'),
        plan: [
          { id: 'm1', ch: 'plan', due: '2027-01-15', done: true, name: t('Market audit presented', '市場健檢報告', '市场诊断报告') },
          { id: 'm2', ch: 'list', due: '2027-01-29', done: true, name: t('First list of 150 buyers', '第一版名單：150 家買家', '第一版名单：150 家买家') },
          { id: 'm3', ch: 'linkedin', due: '2027-02-05', done: true, name: t('Company page and profiles rewritten', '公司專頁與個人檔案改寫完成', '公司主页和个人主页改写完成') },
          { id: 'm4', ch: 'ads', due: '2027-02-17', done: false, name: t('German landing page online', '德文到達頁面上線', '德语落地页上线') },
          { id: 'm5', ch: 'seo', due: '2027-02-26', done: false, name: t('Ten product pages in German', '十個德文產品頁面', '十个德语产品页面') },
          { id: 'm6', ch: 'ads', due: '2027-03-03', done: false, name: t('Search ads live', '搜尋廣告上線', '搜索广告上线') },
          { id: 'm7', ch: 'linkedin', due: '2027-03-31', done: false, name: t('Eight posts for purchasing managers', '八篇寫給採購主管的貼文', '八篇写给采购主管的帖子') },
        ],
        approvals: [
          { id: 'a1', state: 'open', name: t('Text of the German landing page', '德文到達頁面文案', '德语落地页文案'), why: t('We need your yes by 12 February to go online on the 17th.', '請在 2 月 12 日前確認，才能於 17 日上線。', '请在 2 月 12 日前确认，才能于 17 日上线。') },
        ],
        updates: [
          { date: '2027-02-09', ch: 'linkedin', text: t('Your new banner is online and the first two posts are published.', '新的橫幅已上線，前兩篇貼文也已發布。', '新的横幅已上线，前两篇帖子也已发布。') },
          { date: '2027-02-05', ch: 'linkedin', text: t('Your company page is rewritten in German and English.', '公司專頁已改寫為德文與英文版本。', '公司主页已改写为德语和英语版本。') },
          { date: '2027-01-29', ch: 'list', text: t('The first list is ready: 150 companies, with a named contact for each.', '第一版名單已完成：150 家公司，每家都有具名聯絡人。', '第一版名单已完成：150 家公司，每家都有具体联系人。') },
        ],
        weeks: ['2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25', '2027-02-01', '2027-02-08'],
        stats: { visits: [38, 41, 55, 72, 96, 124], replies: [0, 0, 2, 5, 9, 14], meetings: [0, 0, 0, 1, 1, 2] },
        report: t('January was about preparation: the audit, the first list and your LinkedIn page. The first enquiries came in the third week. In February we add the German landing page, so that people who hear about you have somewhere to go.', '一月以準備工作為主：市場健檢、第一版名單與 LinkedIn 專頁。第三週收到第一批詢問。二月我們會推出德文到達頁面，讓認識你的人有地方深入了解。', '一月以准备工作为主：市场诊断、第一版名单和 LinkedIn 主页。第三周收到第一批询盘。二月我们会推出德语落地页，让认识你的人有地方深入了解。'),
    },
  };
})();
