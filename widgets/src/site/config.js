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
    'zh-CN': ['隐私政策 | Polylocal', 'Polylocal 如何处理你通过本网站提供的信息。'],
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
  'zh-CN': {
    sending: '发送中…',
    sent: '谢谢你的留言！我们会尽快回复你。',
    error: '发生错误，请重试，或发邮件至 contact@polylocal.eu。',
    subscribed: '感谢订阅！',
  },
};

// Pages that exist only on the static site.
export const PRIVACY = {
  en: {
    title: 'Privacy policy',
    updated: 'Last updated: December 2026',
    sections: [
      ['Who we are', 'Polylocal OÜ, a company registered in Tallinn, Estonia, runs this website. For any question about your data, write to contact@polylocal.eu.'],
      ['What we collect', 'When you ask for a market audit we receive your answers: your name, organisation and email address, what you offer, the markets, services and goal you choose, and anything you add, such as your website, budget or phone number. When you reserve a place at an event or ask about a training, we receive what you fill in there. When you write to us through the contact form, we keep your message and your contact details. We also record the page you sent it from and the country your connection comes from.'],
      ['Working with us', 'If you apply as a freelancer, we keep what you fill in: your name, email address, where you live, the markets and languages you know, what you do, your link, your rate and anything you add, together with our own notes. We use this only to contact you about projects. We delete it two years after the last update, or earlier if you ask us.'],
      ['Why', 'We use your answers only to research your market, prepare your report, organise the event or training, and reply to you. We do not sell your details. Cloudflare and Resend run our website and our emails. We may use an AI assistant (Claude, by Anthropic) to help write the report. It receives the answers about your organisation, not your name, email address or phone number.'],
      ['Newsletter', 'If you subscribe, we keep your email address, the language and page you subscribed from, the country your connection comes from and the date. We use them to send you our newsletter, because you agreed to it. Every newsletter has a link to unsubscribe. After that we send you nothing more, and you can ask us to delete your address completely.'],
      ['Client portal', 'Clients and freelancers we have invited can log in to our portal. For this we keep their name, email address and language, the work we do together, and a record of logins and changes with the IP address, which is deleted after one year. One cookie keeps you logged in.'],
      ['Where it is kept', 'The website and the details you send are hosted by Cloudflare. We keep messages for as long as we are in touch.'],
      ['Your rights', 'You can ask to see, correct or delete your details at any time by writing to contact@polylocal.eu.'],
      ['Tickets', 'When you buy a ticket on this website, Stripe handles the payment. Stripe receives your email address, your payment details and technical data about your device, and uses cookies to process the payment and prevent fraud. This only starts when you continue to the payment. We never see your card number. We keep your name, email address, company and what you paid, to let you in and because the law asks us to keep accounts for seven years. More at stripe.com/privacy.'],
      ['Visitor statistics', 'We count which pages are opened and in which order, from which country and city, through which website or link, and on what kind of device. To leave out robots, the page tells our server once that somebody is there (that the mouse was moved, or the page was scrolled, tapped or typed on), and nothing else. We do this on our own server, without cookies and without Google Analytics. Your IP address and browser name are turned into a code that changes every day, only to avoid counting the same visitor twice. We do not save the IP address, and we cannot recognise you the next day. We rely on our legitimate interest in knowing how the website is used, and you can object by writing to contact@polylocal.eu. The counts are deleted after about two years.'],
      ['Cookies', 'This website does not set advertising or tracking cookies, so you will not see a cookie notice. The only cookies are the one that keeps people logged in to the client portal, technical ones that the website needs to work, and those of Stripe when you pay for a ticket. For the newsletter window, your browser notes how long you have been on the website and whether the window was already shown, so that it does not keep coming back. These notes stay on your device and are not sent to us.'],
    ],
  },
  'zh-TW': {
    title: '隱私權政策',
    updated: '最後更新：2026 年 12 月',
    sections: [
      ['關於我們', '本網站由註冊於愛沙尼亞塔林的 Polylocal OÜ 經營。若對你的資料有任何疑問，請寫信至 contact@polylocal.eu。'],
      ['我們收集的資料', '當你申請市場健檢時，我們會收到你的回答：姓名、單位名稱、Email、產品或服務內容、你選擇的市場、服務與目標，以及你選填的內容，例如網站、預算或電話。當你報名活動或詢問培訓時，我們會收到你在表單中填寫的內容。我們也會記錄你送出表單的頁面，以及連線所在的國家。當你透過聯絡表單寫信給我們時，我們會保存你的訊息與聯絡方式。'],
      ['與我們合作', '如果你以自由工作者身分填寫表單，我們會保存你提供的內容：姓名、電子郵件、居住地、熟悉的市場與語言、專長、連結、費用與補充說明，以及我們自己的備註。這些資料只用於就專案與你聯絡，並在最後一次更新的兩年後刪除，你也可以要求我們提早刪除。'],
      ['使用目的', '你的回答僅用於研究你的市場、準備報告、安排活動或培訓，並回覆你。我們不會出售你的資料。Cloudflare 與 Resend 為我們營運網站與電子郵件。我們可能使用 AI 助理（Anthropic 的 Claude）協助撰寫報告，它只會收到與你單位有關的回答，不會收到你的姓名、Email 或電話。'],
      ['電子報', '如果你訂閱電子報，我們會保存你的電子郵件、訂閱時的語言與頁面、連線所在的國家以及日期。基於你的同意，我們用這些資料寄送電子報給你。每封電子報都有取消訂閱的連結。取消後我們不會再寄信給你，你也可以要求我們完全刪除你的電子郵件。'],
      ['客戶專案平台', '經我們邀請的客戶與自由工作者可以登入專案平台。為此，我們會保存姓名、電子郵件、使用語言與合作內容，以及包含 IP 位址的登入與變更紀錄，這些紀錄會在一年後刪除。平台使用一個 Cookie 讓你保持登入。'],
      ['資料保存', '本網站與你提供的資料由 Cloudflare 託管。訊息會在我們聯繫期間保留。'],
      ['你的權利', '你可以隨時寫信至 contact@polylocal.eu，要求查看、更正或刪除你的資料。'],
      ['票券', '你在本網站購買票券時，由 Stripe 處理付款。Stripe 會收到你的電子郵件、付款資料與裝置的技術資料，並使用 Cookie 處理付款及防範詐騙，且僅在你前往付款時才會啟動。我們不會看到你的卡號。我們會保存你的姓名、電子郵件、公司名稱與付款金額，用於活動入場，並依法保存會計資料七年。詳情請見 stripe.com/privacy。'],
      ['訪客統計', '我們會統計哪些頁面被開啟及其順序、訪客來自哪個國家與城市、透過哪個網站或連結前來，以及使用的裝置類型。為了排除機器人，頁面會告知我們的伺服器一次「有人正在瀏覽」（即曾移動、捲動、點按或輸入），不會傳送其他資訊。統計在我們自己的伺服器上進行，不使用 Cookie，也不使用 Google Analytics。你的 IP 位址與瀏覽器名稱會轉換成每天更換的代碼，僅用於避免重複計算同一位訪客。我們不會保存 IP 位址，隔天也無法再認出你。此統計是基於我們了解網站使用情況的正當利益，你可以寫信至 contact@polylocal.eu 提出反對。統計資料約兩年後刪除。'],
      ['Cookie', '本網站不使用廣告或追蹤用的 Cookie，因此不會顯示 Cookie 通知。我們只使用讓使用者保持登入專案平台的 Cookie，網站運作所需的技術性 Cookie，以及購票付款時 Stripe 的 Cookie。為了避免電子報視窗重複出現，你的瀏覽器會記下你在本網站停留的時間，以及視窗是否已經顯示過。這些紀錄只保存在你的裝置上，不會傳送給我們。'],
    ],
  },
  'zh-CN': {
    title: '隐私政策',
    updated: '最后更新：2026 年 12 月',
    sections: [
      ['关于我们', '本网站由注册于爱沙尼亚塔林的 Polylocal OÜ 运营。如对你的信息有任何疑问，请发邮件至 contact@polylocal.eu。'],
      ['我们收集的信息', '当你申请市场诊断时，我们会收到你的回答：姓名、单位名称、邮箱、产品或服务内容、你选择的市场、服务和目标，以及你选填的内容，例如网站、预算或电话。当你报名活动或咨询培训时，我们会收到你在表单中填写的内容。我们也会记录你提交表单的页面，以及连接所在的国家或地区。当你通过联系表单给我们留言时，我们会保存你的留言和联系方式。'],
      ['与我们合作', '如果你以自由职业者身份填写表单，我们会保存你提供的内容：姓名、邮箱、居住地、熟悉的市场和语言、专长、链接、费用和补充说明，以及我们自己的备注。这些信息只用于就项目与你联系，并在最后一次更新的两年后删除，你也可以要求我们提早删除。'],
      ['使用目的', '你的回答仅用于研究你的市场、准备报告、安排活动或培训，并回复你。我们不会出售你的信息。Cloudflare 和 Resend 为我们运营网站和邮件。我们可能使用 AI 助理（Anthropic 的 Claude）协助撰写报告，它只会收到与你单位有关的回答，不会收到你的姓名、邮箱或电话。'],
      ['电子报', '如果你订阅电子报，我们会保存你的邮箱、订阅时的语言和页面、连接所在的国家或地区以及日期。基于你的同意，我们用这些信息向你发送电子报。每封电子报都有取消订阅的链接。取消后我们不会再给你发邮件，你也可以要求我们完全删除你的邮箱。'],
      ['客户项目平台', '经我们邀请的客户与自由职业者可以登录项目平台。为此，我们会保存姓名、邮箱、使用语言与合作内容，以及包含 IP 地址的登录与变更记录，这些记录会在一年后删除。平台使用一个 Cookie 让你保持登录。'],
      ['信息保存', '本网站和你提供的信息由 Cloudflare 托管。留言会在我们联系期间保留。'],
      ['你的权利', '你可以随时发邮件至 contact@polylocal.eu，要求查看、更正或删除你的信息。'],
      ['票券', '你在本网站购买票券时，由 Stripe 处理付款。Stripe 会收到你的邮箱、付款信息与设备的技术信息，并使用 Cookie 处理付款及防范欺诈，且仅在你前往付款时才会启动。我们不会看到你的卡号。我们会保存你的姓名、邮箱、公司名称与付款金额，用于活动入场，并依法保存会计资料七年。详情请见 stripe.com/privacy。'],
      ['访客统计', '我们会统计哪些页面被打开及其顺序、访客来自哪个国家或地区与城市、通过哪个网站或链接前来，以及使用的设备类型。为了排除机器人，页面会告知我们的服务器一次“有人正在浏览”（即曾移动、滚动、点按或输入），不会发送其他信息。统计在我们自己的服务器上进行，不使用 Cookie，也不使用 Google Analytics。你的 IP 地址和浏览器名称会转换成每天更换的代码，仅用于避免重复计算同一位访客。我们不会保存 IP 地址，第二天也无法再认出你。此统计基于我们了解网站使用情况的正当利益，你可以发邮件至 contact@polylocal.eu 提出反对。统计数据约两年后删除。'],
      ['Cookie', '本网站不使用广告或跟踪类 Cookie，因此不会显示 Cookie 提示。我们只使用让用户保持登录项目平台的 Cookie，网站运行所需的技术性 Cookie，以及购票付款时 Stripe 的 Cookie。为了避免电子报窗口重复出现，你的浏览器会记下你在本网站停留的时间，以及窗口是否已经显示过。这些记录只保存在你的设备上，不会发送给我们。'],
    ],
  },
};

export const NOT_FOUND = {
  en: { kicker: 'Error 404', title: 'This page has moved, or never existed.', body: 'The page you were looking for is not here. Start from the homepage, or see our case studies and events.', home: 'Back to the homepage', insights: 'See our insights' },
  'zh-TW': { kicker: '錯誤 404', title: '這個頁面已經搬家，或不存在。', body: '找不到你要的頁面。你可以回到首頁，或看看我們的案例與活動。', home: '回到首頁', insights: '查看洞察' },
};
