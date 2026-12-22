// Site-wide settings for the static polylocal.eu site (Cloudflare):
// menu, page titles and descriptions (SEO), and the text of the pages and
// messages that only exist on the static site (privacy, 404, form replies).
// Paths are English; Chinese pages live under /zh_TW with the same paths.

export const SITE = 'https://polylocal.eu';

export const NAV = {
  en: {
    links: [['Digital marketing', '/digital-marketing'], ['B2B lead generation', '/b2b-lead-generation'], ['Pricing', '/pricing'], ['Insights', '/insight'], ['About', '/about-us']],
    contact: 'Contact us',
    other: ['中文', 'Switch to Traditional Chinese'],
    menu: 'Menu',
    home: 'Polylocal home',
  },
  'zh-TW': {
    links: [['數位行銷', '/digital-marketing'], ['B2B 潛在客戶開發', '/b2b-lead-generation'], ['方案與價格', '/pricing'], ['洞察', '/insight'], ['關於我們', '/about-us']],
    contact: '聯絡我們',
    other: ['EN', 'Switch to English'],
    menu: '選單',
    home: 'Polylocal 首頁',
  },
};

// Title and description of each page, by English path.
export const SEO = {
  '/': {
    en: ['Polylocal | Digital marketing and B2B lead generation between Taiwan and Europe', 'We make European companies visible in Taiwan, and Asian companies visible across Europe, then turn that visibility into qualified pipeline. Teams in Taipei, Warsaw and Brussels.'],
    'zh-TW': ['Polylocal | 協助台灣企業進軍歐洲的數位行銷與 B2B 開發', '從波蘭、中東歐到歐盟，Polylocal 協助台灣企業在歐洲被看見，並把能見度轉化為真正的商機。團隊位於台北、華沙與布魯塞爾。'],
  },
  '/digital-marketing': {
    en: ['Digital marketing for Taiwan and Europe | Polylocal', 'Localised content, SEO, LinkedIn and newsletters written for the market you are entering, by a team that lives there.'],
    'zh-TW': ['歐洲數位行銷 | Polylocal', '在地化內容、SEO、LinkedIn 與電子報，由住在當地的團隊為你的歐洲市場量身打造。'],
  },
  '/b2b-lead-generation': {
    en: ['B2B lead generation in Poland, Europe and Taiwan | Polylocal', 'Qualified buyers and partners, reached in their own language and brought to the table for your sales team.'],
    'zh-TW': ['歐洲 B2B 潛在客戶開發 | Polylocal', '用當地語言接觸波蘭與歐洲的買家和合作夥伴，直接把會議排進你的行事曆。'],
  },
  '/pricing': {
    en: ['Packages and pricing | Polylocal', 'A one-month market test, then monthly packages for Poland or French-speaking Europe. Clear prices and a short minimum term.'],
    'zh-TW': ['服務方案與價格 | Polylocal', '先用一個月測試市場，再選擇適合的月方案，進軍波蘭或法語區歐洲。價格透明，合約期短。'],
  },
  '/insight': {
    en: ['Insights: case studies and events | Polylocal', 'How we take companies across the Taiwan and Europe corridor: case studies, results and the events we run.'],
    'zh-TW': ['洞察：案例與活動 | Polylocal', '我們如何協助企業跨越台灣與歐洲：客戶案例、成果與我們舉辦的活動。'],
  },
  '/about-us': {
    en: ['About Polylocal | A team in Taipei, Warsaw and Brussels', 'A multilingual team that lives in both markets, working in English, French, Mandarin, Polish, Spanish and German.'],
    'zh-TW': ['關於 Polylocal | 台北、華沙、布魯塞爾', '一支同時生活在台灣與歐洲的多語團隊，使用中文、英文、法文、波蘭文、西班牙文與德文。'],
  },
  '/contactus': {
    en: ['Contact Polylocal | Book a free consultation', 'Tell us about your product and the markets you are looking at.'],
    'zh-TW': ['聯絡 Polylocal | 預約免費諮詢', '告訴我們你的產品與想進入的歐洲市場。'],
  },
  '/privacy-policy': {
    en: ['Privacy policy | Polylocal', 'How Polylocal handles the details you send through this website.'],
    'zh-TW': ['隱私權政策 | Polylocal', 'Polylocal 如何處理你透過本網站提供的資料。'],
  },
};

// Replies shown by the contact and newsletter forms.
export const FORMS = {
  en: {
    sending: 'Sending…',
    sent: 'Thank you, your message is on its way. We will get back to you soon.',
    error: 'Something went wrong. Please try again, or write to contact@polylocal.eu.',
    subscribed: 'Thank you, you are subscribed.',
  },
  'zh-TW': {
    sending: '傳送中…',
    sent: '謝謝你的訊息！我們會盡快回覆你。',
    error: '發生錯誤，請再試一次，或寫信至 contact@polylocal.eu。',
    subscribed: '感謝訂閱！',
  },
};

// Pages that exist only on the static site.
export const PRIVACY = {
  en: {
    title: 'Privacy policy',
    updated: 'Last updated: December 2026',
    sections: [
      ['Who we are', 'Polylocal runs this website. For any question about your data, write to contact@polylocal.eu.'],
      ['What we collect', 'When you use the contact form we receive your name, email address and message, and the company, phone number and subject if you add them. When you subscribe to the newsletter we receive your email address. We also record the page you sent it from and the country your connection comes from.'],
      ['Why', 'We use these details only to reply to you and, if you subscribed, to send you the newsletter. We do not sell them or share them with anyone else.'],
      ['Where it is kept', 'The website and the details you send are hosted by Cloudflare. We keep messages for as long as we are in touch, and newsletter addresses until you unsubscribe.'],
      ['Your rights', 'You can ask to see, correct or delete your details at any time, and unsubscribe from the newsletter whenever you like, by writing to contact@polylocal.eu.'],
      ['Cookies', 'This website does not set advertising or tracking cookies.'],
    ],
  },
  'zh-TW': {
    title: '隱私權政策',
    updated: '最後更新：2026 年 12 月',
    sections: [
      ['關於我們', '本網站由 Polylocal 經營。若對你的資料有任何疑問，請寫信至 contact@polylocal.eu。'],
      ['我們收集的資料', '當你使用聯絡表單時，我們會收到你的姓名、Email 與訊息內容，以及你選填的公司名稱、電話與主旨。訂閱電子報時，我們會收到你的 Email。我們也會記錄你送出表單的頁面，以及連線所在的國家。'],
      ['使用目的', '這些資料僅用於回覆你，以及在你訂閱後寄送電子報。我們不會出售，也不會提供給任何第三方。'],
      ['資料保存', '本網站與你提供的資料由 Cloudflare 託管。訊息會在我們聯繫期間保留，電子報 Email 則保留至你取消訂閱為止。'],
      ['你的權利', '你可以隨時寫信至 contact@polylocal.eu，要求查看、更正或刪除你的資料，也可以隨時取消訂閱電子報。'],
      ['Cookie', '本網站不使用廣告或追蹤用的 Cookie。'],
    ],
  },
};

export const NOT_FOUND = {
  en: { kicker: 'Error 404', title: 'This page has moved, or never existed.', body: 'The page you were looking for is not here. Start from the homepage, or see our case studies and events.', home: 'Back to the homepage', insights: 'See our insights' },
  'zh-TW': { kicker: '錯誤 404', title: '這個頁面已經搬家，或不存在。', body: '找不到你要的頁面。你可以回到首頁，或看看我們的案例與活動。', home: '回到首頁', insights: '查看洞察' },
};
