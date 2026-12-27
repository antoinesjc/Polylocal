// Sample data for the portal demo. t(en, tw, cn) is text a client reads in their own language.
window.PORTAL = (function () {
  function t(en, tw, cn) { return { en: en, tw: tw, cn: cn }; }
  return {
    today: '2027-02-10',
    channels: {
      plan: t('Strategy', '策略', '策略'), list: t('Buyer list', '買家名單', '买家名单'), linkedin: t('LinkedIn', 'LinkedIn', 'LinkedIn'),
      email: t('Cold email', '開發信', '开发信'), seo: t('SEO', 'SEO', '谷歌 SEO'), ads: t('Paid ads', '廣告投放', '广告投放'),
    },
    people: [
      { id: 'lena', name: 'Lena', langs: 'German', does: 'Copy, LinkedIn' },
      { id: 'marco', name: 'Marco', langs: 'Italian', does: 'SEO, articles' },
      { id: 'sofie', name: 'Sofie', langs: 'Dutch, German', does: 'Ads, landing pages' },
    ],
    clients: [
      {
        id: 'tools', name: 'Sample Tools', market: t('Germany', '德國', '德国'),
        goal: t('Ten sales meetings with German industrial buyers by the end of April.', '在四月底前，與德國工業買家進行十場商務會議。', '在四月底前，与德国工业买家进行十场商务会议。'),
        plan: [
          { id: 'm1', ch: 'plan', due: '2027-01-15', done: true, name: t('Market audit presented', '市場健檢報告', '市场诊断报告') },
          { id: 'm2', ch: 'list', due: '2027-01-29', done: true, name: t('First list of 150 buyers', '第一版名單：150 家買家', '第一版名单：150 家买家') },
          { id: 'm3', ch: 'linkedin', due: '2027-02-05', done: true, name: t('Company page and profiles rewritten', '公司專頁與個人檔案改寫完成', '公司主页和个人主页改写完成') },
          { id: 'm4', ch: 'ads', due: '2027-02-17', done: false, name: t('German landing page online', '德文到達頁面上線', '德语落地页上线') },
          { id: 'm5', ch: 'seo', due: '2027-02-26', done: false, name: t('Ten product pages in German', '十個德文產品頁面', '十个德语产品页面') },
          { id: 'm6', ch: 'ads', due: '2027-03-03', done: false, name: t('Search ads live', '搜尋廣告上線', '搜索广告上线') },
          { id: 'm7', ch: 'linkedin', due: '2027-03-31', done: false, name: t('300 buyers contacted', '完成聯繫 300 位買家', '完成联系 300 位买家') },
        ],
        approvals: [
          { id: 'a1', state: 'open', name: t('Text of the German landing page', '德文到達頁面文案', '德语落地页文案'), why: t('We need your yes by 12 February to go online on the 17th.', '請在 2 月 12 日前確認，才能於 17 日上線。', '请在 2 月 12 日前确认，才能于 17 日上线。') },
        ],
        updates: [
          { date: '2027-02-09', ch: 'linkedin', text: t('62 invitations accepted so far. Two purchasing managers asked for your catalogue.', '目前已有 62 人接受邀請，其中兩位採購經理索取了型錄。', '目前已有 62 人接受邀请，其中两位采购经理索取了产品目录。') },
          { date: '2027-02-05', ch: 'linkedin', text: t('Your company page is rewritten in German and English.', '公司專頁已改寫為德文與英文版本。', '公司主页已改写为德语和英语版本。') },
          { date: '2027-01-29', ch: 'list', text: t('The first list is ready: 150 companies, with a named contact for each.', '第一版名單已完成：150 家公司，每家都有具名聯絡人。', '第一版名单已完成：150 家公司，每家都有具体联系人。') },
        ],
        weeks: ['2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25', '2027-02-01', '2027-02-08'],
        stats: { visits: [38, 41, 55, 72, 96, 124], replies: [0, 0, 2, 5, 9, 14], meetings: [0, 0, 0, 1, 1, 2] },
        report: t('January was about preparation: the audit, the first list and your LinkedIn page. Replies started in the third week. In February we add the German landing page, so that people who hear about you have somewhere to go.', '一月以準備工作為主：市場健檢、第一版名單與 LinkedIn 專頁。第三週開始收到回覆。二月我們會推出德文到達頁面，讓認識你的人有地方深入了解。', '一月以准备工作为主：市场诊断、第一版名单和 LinkedIn 主页。第三周开始收到回复。二月我们会推出德语落地页，让认识你的人有地方深入了解。'),
      },
      {
        id: 'bikes', name: 'Sample Bikes', market: t('Italy', '義大利', '意大利'),
        goal: t('Find three Italian distributors before the summer.', '在夏季前找到三家義大利經銷商。', '在夏季前找到三家意大利经销商。'),
        plan: [
          { id: 'n1', ch: 'plan', due: '2027-02-05', done: true, name: t('Market audit presented', '市場健檢報告', '市场诊断报告') },
          { id: 'n2', ch: 'list', due: '2027-02-08', done: false, name: t('First list of 80 distributors', '第一版名單：80 家經銷商', '第一版名单：80 家经销商') },
          { id: 'n3', ch: 'seo', due: '2027-03-05', done: false, name: t('Keyword plan for Italy', '義大利關鍵字規劃', '意大利关键词规划') },
        ],
        approvals: [],
        updates: [{ date: '2027-02-05', ch: 'plan', text: t('We presented the market audit. Northern Italy comes first.', '已完成市場健檢報告，優先從義大利北部開始。', '已完成市场诊断报告，优先从意大利北部开始。') }],
        weeks: ['2027-01-25', '2027-02-01', '2027-02-08'],
        stats: { visits: [12, 15, 19], replies: [0, 0, 0], meetings: [0, 0, 0] },
        report: t('The project started at the end of January. The first full report comes at the end of February.', '專案於一月底啟動，第一份完整報告將於二月底提供。', '项目于一月底启动，第一份完整报告将于二月底提供。'),
      },
    ],
    tasks: [
      { id: 't1', client: 'tools', ch: 'linkedin', who: 'lena', due: '2027-02-12', state: 'doing', name: 'Follow up with 40 buyers on LinkedIn', brief: 'Second message to everyone who accepted but did not answer. Use the approved text and adapt the first line to the person.', log: [{ by: 'Polylocal', text: 'Start with the machine builders in the south.' }] },
      { id: 't2', client: 'tools', ch: 'ads', who: 'sofie', due: '2027-02-12', state: 'review', name: 'German landing page, final text', brief: 'One page, one offer: free samples. Keep it under 300 words.', log: [{ by: 'Sofie', text: 'Final version is in the shared folder.' }] },
      { id: 't3', client: 'tools', ch: 'seo', who: 'lena', due: '2027-02-24', state: 'todo', name: 'Translate five product pages', brief: 'Pages 1 to 5 of the catalogue. Use the keyword list, and ask if a technical term is unclear.', log: [] },
      { id: 't4', client: 'tools', ch: 'seo', who: '', due: '2027-02-25', state: 'todo', name: 'Translate product pages 6 to 10', brief: 'Same instructions as pages 1 to 5.', log: [] },
      { id: 't5', client: 'bikes', ch: 'list', who: 'marco', due: '2027-02-08', state: 'doing', name: 'Check contacts for 80 distributors', brief: 'Confirm the company still trades, and find the name of the buyer.', log: [{ by: 'Marco', text: '55 done. Many have changed owner, so it takes longer.' }] },
      { id: 't6', client: 'bikes', ch: 'seo', who: 'marco', due: '2027-02-26', state: 'todo', name: 'Keyword research for Italy', brief: 'What do bicycle shops and distributors type when they look for parts?', log: [] },
      { id: 't7', client: 'tools', ch: 'linkedin', who: 'lena', due: '2027-02-04', state: 'done', name: 'Rewrite company page in German', brief: 'Short, factual, no slogans.', log: [] },
    ],
    queue: [
      { id: 'q1', task: 't5', who: 'marco', date: '2027-02-09', text: '55 of 80 distributors checked. 12 were closed or sold, so I am replacing them. I need until Friday.' },
    ],
  };
})();
