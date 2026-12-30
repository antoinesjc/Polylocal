// The pages Contact us (/contact) and Work with us (/work-with-us), linked in the footer. Texts in three languages and their forms.
// Sent by agency-client.js to /api/contact (becomes a lead) and /api/freelance (goes to the freelancer database): worker/talent.js.
import { NEW } from './agency-new-text.js';
import { SKILLS } from '../../../worker/talent.js';

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const JOIN = {
  en: {
    foot: ['Contact us', 'Work with us'], mail: 'Email', link: 'Please add a full link, for example linkedin.com/in/yourname.', one: 'Please choose at least one.',
    contact: {
      seo: ['Contact us | Polylocal', 'Do you want to reach students in another country, or do you have a question about our work? Send us a message in English or Chinese and we reply by email.'],
      h1: 'Contact us', lead: 'Tell us which students you would like to reach, or ask us anything about our work. We read every message and reply by email.', langs: 'You can write in English or Chinese.', direct: 'Prefer to write an email?',
      company: 'School or organisation', phone: 'Phone, LINE or WeChat', site: 'Website', message: 'How can we help?', send: 'Send message', done: 'Thank you, we have your message. We will reply by email.',
    },
    work: {
      seo: ['Work with us: freelance marketers in Europe | Polylocal', 'We are looking for freelance marketers for every European market and language. Tell us what you do, and we contact you when a project fits.'],
      h1: 'Work with us', lead: 'We help schools, camps and course providers reach students in Europe. For that we need people who know their own market from the inside.', cta: 'Tell us about you', alt: 'Dotted map of Europe',
      open: 'Our open position', job: 'Freelance marketers, for any European market and language', body: 'For each project we look for someone who speaks the students’ language and knows how marketing works in that country.',
      facts: [['Type', 'Freelance, project by project'], ['Markets', 'Any European country'], ['Languages', 'Any European language']],
      howT: 'How it works', how: [['You tell us about you', 'Fill in the short form below.'], ['We look at your profile', 'If it fits our work, we add you to our freelancer database.'], ['We contact you', 'When a project matches your market and skills, we write to you.']], note: 'This is not a permanent job, and we cannot promise projects in advance.',
      formT: 'Tell us about you', formP: 'Write in English or Chinese. Name the countries you know well, not every country you could work for.',
      base: 'Where do you live?', baseP: 'City, country', markets: 'Which European markets do you know well?', marketsP: 'Germany, Austria', languages: 'Languages, and how well you speak them', languagesP: 'German (native), English (fluent)', does: 'What do you do?',
      skills: { strategy: 'Marketing strategy', content: 'Content and copywriting', translation: 'Translation and localization', social: 'Social media', linkedin: 'LinkedIn', email: 'Email marketing', seo: 'SEO and AI search', ads: 'Paid ads', design: 'Design, photo and video', other: 'Something else' },
      link: 'LinkedIn profile or portfolio', rate: 'Your usual rate', rateP: 'Per hour, day or project', about: 'A project you are proud of, or anything else we should know',
      send: 'Send', done: 'Thank you. If your profile fits, we add you to our database and contact you when we have a relevant project.', privacy: 'We keep your details to contact you about projects, for up to two years after the last update. You can ask us to delete them at any time.',
    },
  },
  'zh-TW': {
    foot: ['聯絡我們', '加入我們'], mail: 'Email', link: '請填寫完整連結，例如 linkedin.com/in/yourname。', one: '請至少選擇一項。',
    contact: {
      seo: ['聯絡我們 | Polylocal', '想接觸海外學生，或對我們的服務有疑問？用中文或英文留言給我們，我們會以 Email 回覆。'],
      h1: '聯絡我們', lead: '你想接觸哪裡的學生？對我們的服務有什麼疑問？都歡迎告訴我們。每則訊息我們都會看，並以 Email 回覆。', langs: '可以用中文或英文書寫。', direct: '想直接寫信？',
      company: '學校或單位名稱', phone: '電話、LINE 或 WeChat', site: '網站', message: '我們可以怎麼幫你？', send: '送出訊息', done: '謝謝你，我們已收到訊息，會以 Email 回覆你。',
    },
    work: {
      seo: ['加入我們：徵求歐洲市場自由接案行銷人 | Polylocal', '我們徵求熟悉歐洲各國市場與語言的自由接案行銷人。告訴我們你的專長，有合適的專案時，我們會與你聯絡。'],
      h1: '加入我們', lead: '我們協助學校、營隊與課程品牌接觸歐洲學生，因此需要真正了解當地市場的人。', cta: '介紹你自己', alt: '歐洲點狀地圖',
      open: '目前職缺', job: '自由接案行銷人，\u200b歐洲市場與語言不限', body: '每個專案，我們都會尋找會說當地語言、也懂當地行銷的人。',
      facts: [['合作方式', '自由接案，依專案合作'], ['市場', '歐洲任一國家'], ['語言', '任一歐洲語言']],
      howT: '合作流程', how: [['介紹你自己', '填寫下方的簡短表單。'], ['我們看你的資料', '如果符合需求，我們會把你加入自由工作者名單。'], ['我們與你聯絡', '有符合你的市場與專長的專案時，我們會寫信給你。']], note: '這不是正職工作，我們也無法事先保證一定會有專案。',
      formT: '介紹你自己', formP: '可以用中文或英文填寫。請填你真正熟悉的國家，不必列出所有能接案的國家。',
      base: '你住在哪裡？', baseP: '城市、國家', markets: '你熟悉哪些歐洲市場？', marketsP: '德國、奧地利', languages: '會說的語言與程度', languagesP: '德文（母語）、英文（流利）', does: '你的專長是什麼？',
      skills: { strategy: '行銷策略', content: '內容與文案', translation: '翻譯與在地化', social: '社群媒體', linkedin: 'LinkedIn', email: '電子郵件行銷', seo: 'SEO 與 AI 搜尋', ads: '付費廣告', design: '設計、攝影與影片', other: '其他' },
      link: 'LinkedIn 個人檔案或作品集', rate: '你平常的費用', rateP: '每小時、每天或每個專案', about: '你引以為傲的專案，或其他想讓我們知道的事',
      send: '送出', done: '謝謝你。如果符合需求，我們會把你加入名單，有合適的專案時再與你聯絡。', privacy: '我們會保存你的資料，以便就專案與你聯絡，最長保存至最後一次更新後兩年。你可以隨時要求我們刪除。',
    },
  },
  'zh-CN': {
    foot: ['联系我们', '加入我们'], mail: '邮箱', link: '请填写完整链接，例如 linkedin.com/in/yourname。', one: '请至少选择一项。',
    contact: {
      seo: ['联系我们 | Polylocal', '想接触海外学生，或对我们的服务有疑问？用中文或英语给我们留言，我们会通过邮件回复。'],
      h1: '联系我们', lead: '你想接触哪里的学生？对我们的服务有什么疑问？都欢迎告诉我们。每条留言我们都会看，并通过邮件回复。', langs: '可以用中文或英语书写。', direct: '想直接发邮件？',
      company: '学校或单位名称', phone: '电话、微信或 LINE', site: '网站', message: '我们可以怎么帮你？', send: '发送留言', done: '谢谢你，我们已收到留言，会通过邮件回复你。',
    },
    work: {
      seo: ['加入我们：招募欧洲市场自由职业营销人 | Polylocal', '我们招募熟悉欧洲各国市场和语言的自由职业营销人。告诉我们你的专长，有合适的项目时，我们会与你联系。'],
      h1: '加入我们', lead: '我们帮助学校、营地和课程品牌接触欧洲学生，因此需要真正了解当地市场的人。', cta: '介绍你自己', alt: '欧洲点状地图',
      open: '目前职位', job: '自由职业营销人，\u200b欧洲市场和语言不限', body: '每个项目，我们都会寻找会说当地语言、也懂当地营销的人。',
      facts: [['合作方式', '自由职业，按项目合作'], ['市场', '欧洲任一国家'], ['语言', '任一欧洲语言']],
      howT: '合作流程', how: [['介绍你自己', '填写下方的简短表单。'], ['我们看你的资料', '如果符合需求，我们会把你加入自由职业者名单。'], ['我们与你联系', '有符合你的市场和专长的项目时，我们会给你发邮件。']], note: '这不是全职工作，我们也无法事先保证一定会有项目。',
      formT: '介绍你自己', formP: '可以用中文或英语填写。请填你真正熟悉的国家，不必列出所有能接项目的国家。',
      base: '你住在哪里？', baseP: '城市、国家', markets: '你熟悉哪些欧洲市场？', marketsP: '德国、奥地利', languages: '会说的语言和程度', languagesP: '德语（母语）、英语（流利）', does: '你的专长是什么？',
      skills: { strategy: '营销策略', content: '内容与文案', translation: '翻译与本地化', social: '社交媒体', linkedin: 'LinkedIn', email: '邮件营销', seo: 'SEO 与 AI 搜索', ads: '付费广告', design: '设计、摄影与视频', other: '其他' },
      link: 'LinkedIn 主页或作品集', rate: '你平时的费用', rateP: '每小时、每天或每个项目', about: '你引以为豪的项目，或其他想让我们知道的事',
      send: '提交', done: '谢谢你。如果符合需求，我们会把你加入名单，有合适的项目时再与你联系。', privacy: '我们会保存你的资料，以便就项目与你联系，最长保存至最后一次更新后两年。你可以随时要求我们删除。',
    },
  },
};
for (const [l, t] of Object.entries(JOIN)) if (Object.keys(t.work.skills).join() !== Object.keys(SKILLS).join()) throw new Error(`freelancer form ${l} does not match worker/talent.js`);

export function joinPages(lang, to, band, add, field) {
  const J = JOIN[lang], F = NEW[lang].form, C = J.contact, K = J.work;
  const form = (kind, k, inner) => `<form class="x-form" data-enq="${kind}" novalidate data-msg="${esc(JSON.stringify({ need: F.need, bad: F.bad, one: J.one, slow: F.slow, fail: F.fail, done: k.done }))}">${inner}<input class="trap" name="trap" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="full"><button class="b b-ink" type="submit">${esc(k.send)}</button><p class="x-note" role="alert"></p><p class="fine">${esc(k.privacy || F.privacy)} <a href="${to('/privacy-policy')}">${esc(F.policy)}</a></p></div></form>`;
  const f = (name, label, o) => field(F, name, label, o), ph = (x) => `placeholder="${esc(x)}"`;
  const name = f('name', F.name, { need: true, attrs: 'autocomplete="name" maxlength="120"' }), email = f('email', J.mail, { need: true, attrs: 'type="email" autocomplete="email" maxlength="200"' });
  add('/contact', C.seo, 'speicher', `<section class="x-ask x-write"><div class="wrap"><div><h1>${esc(C.h1)}</h1><p class="x-lead">${esc(C.lead)}</p><p>${esc(C.langs)}</p><p>${esc(C.direct)} <a href="mailto:contact@polylocal.eu">contact@polylocal.eu</a></p></div>${form('contact', C, name + f('company', C.company, { attrs: 'autocomplete="organization" maxlength="160"' }) + email + f('contact', C.phone, { attrs: 'maxlength="200"' }) + f('website', C.site, { full: true, attrs: 'maxlength="300" inputmode="url"' }) + f('message', C.message, { need: true, tag: 'textarea', full: true, attrs: 'rows="6" maxlength="3000"' }))}</div></section>${band}`);
  const boxes = `<fieldset class="full x-checks" data-list="skills"><legend>${esc(K.does)}</legend><div>${Object.entries(K.skills).map(([v, l]) => `<label class="x-chk"><input type="checkbox" value="${v}"><span>${esc(l)}</span></label>`).join('')}</div><em hidden></em></fieldset>`;
  add('/work-with-us', K.seo, 'taipei', `<section class="x-hero ink x-plain x-fig x-join"><div class="wrap"><div><h1>${esc(K.h1)}</h1><p class="x-lead">${esc(K.lead)}</p><a class="b b-hero" href="#apply">${esc(K.cta)}</a></div><img src="/assets/agency/europe-dots.svg" alt="${esc(K.alt)}" width="640" height="606"></div></section>
<section class="x-sec"><div class="wrap x-job"><div><p class="x-open">${esc(K.open)}</p><h2>${esc(K.job)}</h2><p>${esc(K.body)}</p></div><dl>${K.facts.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div></section>
<section class="x-sec x-tint x-flow"><div class="wrap"><h2>${esc(K.howT)}</h2><ol class="x-steps three">${K.how.map(([a, b]) => `<li><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join('')}</ol><p class="x-after">${esc(K.note)}</p></div></section>
<section class="x-ask x-apply" id="apply"><div class="wrap"><div><h2>${esc(K.formT)}</h2><p>${esc(K.formP)}</p></div>${form('freelance', K, name + email + f('base', K.base, { need: true, full: true, attrs: `maxlength="160" ${ph(K.baseP)}` }) + f('markets', K.markets, { need: true, full: true, attrs: `maxlength="300" ${ph(K.marketsP)}` }) + f('languages', K.languages, { need: true, full: true, attrs: `maxlength="300" ${ph(K.languagesP)}` }) + boxes + f('link', K.link, { need: true, full: true, attrs: `maxlength="400" inputmode="url" pattern="\\S+\\.\\S+" data-bad="${esc(J.link)}"` }) + f('rate', K.rate, { full: true, attrs: `maxlength="120" ${ph(K.rateP)}` }) + f('about', K.about, { tag: 'textarea', full: true, attrs: 'rows="4" maxlength="3000"' }))}</div></section>`);
}
