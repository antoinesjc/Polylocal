// The free market audit form (homepage and contact page): four short steps. Answers go to /api/audit (worker/audit.js),
// which knows the same codes. Behaviour: agency-client.js. Without JavaScript all steps are visible.
import { OPTIONS } from '../../../worker/audit.js';

const T = {
  en: {
    step: 'Step {a} of {b}', next: 'Continue', back: 'Back', send: 'Request my free audit', opt: 'optional', many: 'Choose one or more.',
    heads: ['Your product', 'Your market', 'Your plan', 'About you'],
    product: ['What do you offer?', 'For example: a series of French readers, a maths app or language courses for adults.'], website: 'Your website',
    selling: ['Do you already have customers abroad?', { none: 'Not yet', some: 'A few', regular: 'Regularly' }],
    markets: ['Which market interests you?', { tw: 'Taiwan', de: 'Germany', fr: 'France', nl: 'Netherlands', be: 'Belgium', it: 'Italy', es: 'Spain', nordic: 'Nordic countries', central: 'Central Europe', uk: 'United Kingdom', unsure: 'Not sure, advise me' }],
    buyers: ['Who is it for?', { adults: 'Adults', students: 'University students', teens: 'Teenagers', kids: 'Children', teachers: 'Teachers', teams: 'Schools and companies' }],
    rivals: ['Competitors you know', 'Names or websites'],
    goal: ['What is your main goal?', { begin: 'Find first customers there', more: 'Get more enquiries', known: 'Become better known', launch: 'Launch a product or course', test: 'Test the market' }],
    services: ['Which services interest you?', { site: 'Local-language website', social: 'Social media', email: 'Email marketing', seo: 'SEO and AI search', ads: 'Paid ads', training: 'Training', unsure: 'Not sure, advise me' }],
    budget: ['Monthly budget, without advertising costs', { a: 'Under €1,000', b: '€1,000 to €2,500', c: '€2,500 to €5,000', d: 'Over €5,000', unsure: 'Not decided yet' }],
    start: ['When would you like to start?', { now: 'As soon as possible', soon: 'In 1 to 3 months', later: 'Later', looking: 'Just looking' }],
    name: 'Name', company: 'Company or organisation', email: 'Work email', contact: ['Phone, LINE or WeChat', ''], call: ['Language of our call', { zh: 'Mandarin', en: 'English' }], extra: 'Anything else we should know?',
    privacy: 'We only use your answers to prepare your audit and reply to you.', policy: 'Privacy policy',
    need: { product: 'Please tell us what you offer.', markets: 'Please choose a market, or “Not sure, advise me”.', goal: 'Please choose your main goal.', services: 'Please choose a service, or “Not sure, advise me”.', name: 'Please add your name.', company: 'Please add your company or organisation.', email: 'Please add a valid email address.' },
    fail: 'Something went wrong and your answers were not sent. Please try again, or write to contact@polylocal.eu.', slow: 'You have sent several requests already. Please try again in an hour, or write to contact@polylocal.eu.',
    done: ['Thank you, we have your answers', 'We study your market first. Then we email you to plan the call.'],
  },
  'zh-TW': {
    step: '第 {a} 步，共 {b} 步', next: '下一步', back: '上一步', send: '預約免費市場健檢', opt: '選填', many: '可複選。',
    heads: ['你的產品', '你的市場', '你的計畫', '聯絡方式'],
    product: ['你提供什麼產品或課程？', '例如：中文分級讀物、數學學習 App，或成人語言課程。'], website: '網站',
    selling: ['目前有海外客戶嗎？', { none: '還沒有', some: '有一些', regular: '一直都有' }],
    markets: ['你對哪個市場感興趣？', { tw: '台灣', de: '德國', fr: '法國', nl: '荷蘭', be: '比利時', it: '義大利', es: '西班牙', nordic: '北歐', central: '中歐', uk: '英國', unsure: '不確定，請給我建議' }],
    buyers: ['是為誰設計的？', { adults: '成人', students: '大學生', teens: '青少年', kids: '兒童', teachers: '老師', teams: '學校與企業' }],
    rivals: ['你知道的競爭對手', '名稱或網站'],
    goal: ['你最主要的目標是什麼？', { begin: '找到當地第一批客戶', more: '增加詢問', known: '提高知名度', launch: '推出新產品或課程', test: '測試市場' }],
    services: ['你對哪些服務感興趣？', { site: '當地語言網站', social: '社群經營', email: '電子報行銷', seo: 'SEO 與 AI 搜尋', ads: '廣告投放', training: '團隊培訓', unsure: '不確定，請給我建議' }],
    budget: ['每月預算（不含廣告費）', { a: 'US$1,000 以下（約 NT$3.2 萬）', b: 'US$1,000 至 2,500（約 NT$3.2 至 8 萬）', c: 'US$2,500 至 5,000（約 NT$8 至 16 萬）', d: 'US$5,000 以上（約 NT$16 萬）', unsure: '尚未決定' }],
    start: ['希望什麼時候開始？', { now: '越快越好', soon: '一到三個月內', later: '更晚', looking: '先了解看看' }],
    name: '姓名', company: '公司或單位名稱', email: '工作 Email', contact: ['電話、LINE 或微信', ''], call: ['會議語言', { zh: '中文', en: '英文' }], extra: '還有什麼想告訴我們的嗎？',
    privacy: '你的回答只會用來準備健檢並回覆你。', policy: '隱私權政策',
    need: { product: '請告訴我們你提供什麼。', markets: '請選擇市場，或選「不確定，請給我建議」。', goal: '請選擇主要目標。', services: '請選擇服務，或選「不確定，請給我建議」。', name: '請填寫姓名。', company: '請填寫公司或單位名稱。', email: '請填寫有效的 Email。' },
    fail: '發生錯誤，你的回答沒有送出。請再試一次，或寫信至 contact@polylocal.eu。', slow: '你已經送出多次申請。請一小時後再試，或寫信至 contact@polylocal.eu。',
    done: ['謝謝你，我們收到了', '我們會先研究你的市場，再寫信與你約定會議時間。'],
  },
  'zh-CN': {
    step: '第 {a} 步，共 {b} 步', next: '下一步', back: '上一步', send: '预约免费市场诊断', opt: '选填', many: '可多选。',
    heads: ['你的产品', '你的市场', '你的计划', '联系方式'],
    product: ['你提供什么产品或课程？', '例如：中文分级读物、数学学习 App，或成人语言课程。'], website: '网站',
    selling: ['目前有海外客户吗？', { none: '还没有', some: '有一些', regular: '一直都有' }],
    markets: ['你对哪个市场感兴趣？', { tw: '台湾', de: '德国', fr: '法国', nl: '荷兰', be: '比利时', it: '意大利', es: '西班牙', nordic: '北欧', central: '中欧', uk: '英国', unsure: '不确定，请给我建议' }],
    buyers: ['是为谁设计的？', { adults: '成人', students: '大学生', teens: '青少年', kids: '儿童', teachers: '老师', teams: '学校与企业' }],
    rivals: ['你知道的竞争对手', '名称或网站'],
    goal: ['你最主要的目标是什么？', { begin: '找到当地第一批客户', more: '增加咨询', known: '提高知名度', launch: '推出新产品或课程', test: '测试市场' }],
    services: ['你对哪些服务感兴趣？', { site: '当地语言网站', social: '社交媒体运营', email: '邮件营销', seo: 'SEO 与 AI 搜索', ads: '广告投放', training: '团队培训', unsure: '不确定，请给我建议' }],
    budget: ['每月预算（不含广告费）', { a: 'US$1,000 以下（约 ¥7,000）', b: 'US$1,000 至 2,500（约 ¥7,000 至 1.7 万）', c: 'US$2,500 至 5,000（约 ¥1.7 至 3.4 万）', d: 'US$5,000 以上（约 ¥3.4 万）', unsure: '尚未决定' }],
    start: ['希望什么时候开始？', { now: '越快越好', soon: '一到三个月内', later: '更晚', looking: '先了解看看' }],
    name: '姓名', company: '公司或单位名称', email: '工作邮箱', contact: ['电话、微信或 LINE', ''], call: ['会议语言', { zh: '中文', en: '英语' }], extra: '还有什么想告诉我们的吗？',
    privacy: '你的回答只会用来准备诊断并回复你。', policy: '隐私政策',
    need: { product: '请告诉我们你提供什么。', markets: '请选择市场，或选“不确定，请给我建议”。', goal: '请选择主要目标。', services: '请选择服务，或选“不确定，请给我建议”。', name: '请填写姓名。', company: '请填写公司或单位名称。', email: '请填写有效的邮箱。' },
    fail: '发生错误，你的回答没有提交。请重试，或发邮件至 contact@polylocal.eu。', slow: '你已经提交多次申请。请一小时后再试，或发邮件至 contact@polylocal.eu。',
    done: ['谢谢你，我们收到了', '我们会先研究你的市场，再发邮件与你约定会议时间。'],
  },
};
for (const [l, t] of Object.entries(T)) for (const k of Object.keys(OPTIONS)) if (Object.keys(t[k][1]).join() !== Object.keys(OPTIONS[k]).join()) throw new Error(`audit form ${l}: ${k} does not match worker/audit.js`);

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function auditForm(lang, policy) {
  const t = T[lang]; const opt = ` <small>(${t.opt})</small>`;
  const err = (n) => `<p class="q-err" id="q-${n}-e" hidden>${esc(t.need[n])}</p>`;
  const pick = (n, type, need) => `<fieldset class="q" data-q="${n}"${need ? ` data-need aria-describedby="q-${n}-e"` : ''}><legend>${esc(t[n][0])}${need ? '' : opt}${type === 'checkbox' ? ` <small>${esc(t.many)}</small>` : ''}</legend><div class="chips">${Object.entries(t[n][1]).map(([v, l]) => `<label><input type="${type}" name="${n}" value="${v}"${type === 'checkbox' ? ' data-list' : ''}><span>${esc(l)}</span></label>`).join('')}</div>${need ? err(n) : ''}</fieldset>`;
  const input = (n, label, more = '', need = false, hint = '') => `<div class="q" data-q="${n}"${need ? ' data-need' : ''}><label for="q-${n}">${esc(label)}${need ? '' : opt}</label>${hint ? `<p class="q-hint" id="q-${n}-h">${esc(hint)}</p>` : ''}<input id="q-${n}" name="${n}" ${more}${need || hint ? ` aria-describedby="${[hint && `q-${n}-h`, need && `q-${n}-e`].filter(Boolean).join(' ')}"` : ''}${need ? ' required' : ''}>${need ? err(n) : ''}</div>`;
  const area = (n, label, rows, max, need = false, hint = '') => input(n, label, `rows="${rows}" maxlength="${max}"`, need, hint).replace('<input ', '<textarea ').replace(/(<textarea [^>]*>)/, '$1</textarea>');
  const steps = [
    area('product', t.product[0], 3, 2000, true, t.product[1]) + input('website', t.website, 'inputmode="url" autocomplete="url" maxlength="300"') + pick('selling', 'radio'),
    pick('markets', 'checkbox', true) + pick('buyers', 'checkbox') + input('rivals', t.rivals[0], 'maxlength="1000"', false, t.rivals[1]),
    pick('goal', 'radio', true) + pick('services', 'checkbox', true) + pick('budget', 'radio') + pick('start', 'radio'),
    `<div class="q-two">${input('name', t.name, 'autocomplete="name" maxlength="120"', true)}${input('company', t.company, 'autocomplete="organization" maxlength="160"', true)}</div><div class="q-two">${input('email', t.email, 'type="email" autocomplete="email" maxlength="200"', true)}${input('contact', t.contact[0], 'maxlength="200"')}</div>${pick('call', 'radio')}${area('extra', t.extra, 3, 2000)}`,
  ];
  return `<form class="a-form a-steps" data-audit novalidate data-fail="${esc(t.fail)}" data-slow="${esc(t.slow)}">
    <div class="a-bar" aria-hidden="true">${steps.map(() => '<i></i>').join('')}</div>
    ${steps.map((s, i) => `<section class="a-step" data-step tabindex="-1" aria-label="${esc(t.heads[i])}"><p class="a-count">${esc(t.step.replace('{a}', i + 1).replace('{b}', steps.length))}</p><h3>${esc(t.heads[i])}</h3>${s}</section>`).join('')}
    <div class="trap" aria-hidden="true"><input name="trap" tabindex="-1" autocomplete="off"></div>
    <div class="a-nav"><button class="b b-back" type="button" data-back hidden>${esc(t.back)}</button><button class="b b-main" type="button" data-next hidden>${esc(t.next)}</button><button class="b b-main" type="submit">${esc(t.send)}</button></div>
    <p class="a-note" role="alert"></p>
    <p class="fine">${esc(t.privacy)} <a href="${policy}">${esc(t.policy)}</a></p>
    <div class="a-done" tabindex="-1" hidden><h3>${esc(t.done[0])}</h3><p>${esc(t.done[1])}</p></div>
  </form>`;
}
