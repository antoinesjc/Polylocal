// Realistic examples of the work, one per service: what a client or a buyer would really see.
// The companies and people are invented, web addresses end in .example, and each one is labelled as an example.
// The words a buyer reads stay in the buyer's language; the caption explains them.
const NOTE = {
  en: { ex: 'Example, with invented companies.',
    cols: ['Company', 'Who decides', 'Why this one'], file: 'Buyers for aluminium housings, Germany and neighbours',
    rows: [['Kessberg Antriebe', 'Leipzig, Germany', 'Head of Purchasing', 'Opens a second plant in 2027'], ['Nordvik Pumper', 'Aarhus, Denmark', 'Sourcing Manager', 'Buys housings abroad already'], ['Delmare Automazione', 'Bologna, Italy', 'Owner', 'Looking for a second supplier'], ['Vaudrel Vannes', 'Lyon, France', 'Technical Buyer', 'New product line this spring']],
    cap: ['Each row is a real reason to write to someone, and you see where we found it.', 'The same salesperson, before and after. A buyer now sees what she makes, for whom, and how to start.', 'A French newsletter with one useful topic, and the emails every new subscriber receives by themselves.', 'A German buyer looks for a maker of custom aluminium housings. You are named in the AI answer and come first in the results.', 'A Spanish ad for custom housings, and the page behind it: one product, one button to ask for a sample.', 'A half-day workshop on LinkedIn, planned around the work of one sales team.'],
    was: 'Before', now: 'After', day: ['LinkedIn for our sales team', 'Half a day, 8 people, at your office', [['9:00', 'What buyers see when they look you up'], ['9:45', 'Rewrite your own profile'], ['11:00', 'Write a first post, with feedback'], ['12:15', 'A plan for the next four weeks']]], flow: [['Day 0', 'Welcome'], ['Day 4', 'Offer a sample'], ['Every month', 'Newsletter']] },
  'zh-TW': { ex: '範例，公司皆為虛構。',
    cols: ['公司', '決策者', '為什麼選它'], file: '鋁製外殼買家，德國與鄰近國家',
    rows: [['Kessberg Antriebe', '德國萊比錫', '採購主管', '2027 年第二座工廠啟用'], ['Nordvik Pumper', '丹麥奧胡斯', '採購經理', '已向海外採購外殼'], ['Delmare Automazione', '義大利波隆那', '老闆', '正在找第二家供應商'], ['Vaudrel Vannes', '法國里昂', '技術採購', '今年春天推出新產品線']],
    cap: ['每一列都是聯絡對方的具體理由，也看得到資料來源。', '同一位業務，改寫前後。買家一眼就知道她做什麼、為誰而做，以及如何開始。', '一封法文電子報，只談一個實用主題，以及每位新訂閱者會自動收到的郵件。', '德國買家搜尋「訂製鋁製外殼製造商」：AI 的回答提到你，搜尋結果第一名也是你。', '西班牙文廣告與它連到的頁面：一項產品，一個索取樣品的按鈕。', '半天的 LinkedIn 工作坊，依照一個業務團隊的日常工作設計。'],
    was: '改寫前', now: '改寫後', day: ['業務團隊的 LinkedIn 工作坊', '半天，8 人，在你的公司進行', [['9:00', '買家查你時看到什麼'], ['9:45', '改寫自己的個人檔案'], ['11:00', '寫出第一篇貼文並當場回饋'], ['12:15', '訂出接下來四週的計畫']]], flow: [['當天', '歡迎信'], ['第 4 天', '提供樣品'], ['每個月', '電子報']] },
  'zh-CN': { ex: '示例，公司均为虚构。',
    cols: ['公司', '决策人', '为什么选它'], file: '铝制外壳买家，德国及周边国家',
    rows: [['Kessberg Antriebe', '德国莱比锡', '采购主管', '2027 年第二座工厂投产'], ['Nordvik Pumper', '丹麦奥胡斯', '采购经理', '已从海外采购外壳'], ['Delmare Automazione', '意大利博洛尼亚', '老板', '正在找第二家供应商'], ['Vaudrel Vannes', '法国里昂', '技术采购', '今年春天推出新产品线']],
    cap: ['每一行都是联系对方的具体理由，也看得到信息来源。', '同一位业务员，改写前后。买家一眼就知道她做什么、为谁而做，以及如何开始。', '一封法语电子报，只谈一个实用主题，以及每位新订阅者会自动收到的邮件。', '德国买家搜索“定制铝制外壳制造商”：AI 的回答提到你，搜索结果第一名也是你。', '西班牙语广告和它链接到的页面：一个产品，一个索取样品的按钮。', '半天的 LinkedIn 工作坊，按照一个业务团队的日常工作设计。'],
    was: '改写前', now: '改写后', day: ['业务团队的 LinkedIn 工作坊', '半天，8 人，在你的公司进行', [['9:00', '买家查你时看到什么'], ['9:45', '改写自己的个人主页'], ['11:00', '写出第一篇帖子并当场反馈'], ['12:15', '定出接下来四周的计划']]], flow: [['当天', '欢迎邮件'], ['第 4 天', '提供样品'], ['每个月', '电子报']] },
};
const face = (a, c) => `<i class="e-face" style="background:${c}">${a}</i>`;

export function examples(lang) {
  const n = NOTE[lang];
  const list = `<div class="e-win"><p class="e-file">${n.file}</p><div class="e-row e-head">${n.cols.map((c) => `<span>${c}</span>`).join('')}</div>${n.rows.map(([a, b, c, d], i) => `<div class="e-row${i ? '' : ' on'}"><span><b>${a}</b><small>${b}</small></span><span>${c}</span><span>${d}</span></div>`).join('')}</div>`;
  const profile = `<div class="e-prof"><div class="e-win e-was"><small>${n.was}</small><p class="e-who">${face('V', '#8C9BA3')}<span><b>Vivian L.</b><small lang="en">Sales at Hanlow Precision Co., Ltd.</small></span></p></div>
<div class="e-win e-now"><img src="/assets/agency/housing.jpg" alt="" loading="lazy"><div>${face('V', '#8A4F48')}<small>${n.now}</small><b>Vivian L.</b><p lang="en"><strong>Aluminium housings for European drive makers. From 100 pieces, samples in 10 days.</strong></p><p lang="en">I help purchasing teams turn a drawing into a finished housing. Send me yours and I will tell you within two days if we can make it.</p><p class="e-tags" lang="en"><span>CNC milling</span><span>ISO 9001</span><span>English, German</span></p></div></div></div>`;
  const mail = `<div class="e-mails"><div class="e-win e-news" lang="fr"><p class="e-top"><b>Hanlow Precision</b><small>La lettre de mars</small></p><img src="/assets/agency/parts.jpg" alt="" loading="lazy"><div><b>Boîtiers en aluminium : trois erreurs qui coûtent cher</b><p>Un joint mal placé, une tolérance trop serrée, un alliage mal choisi. Voici ce que nos ingénieurs corrigent le plus souvent.</p><i class="e-btn">Lire le guide</i><small>Se désabonner</small></div></div>
<ol class="e-flow">${n.flow.map(([a, b]) => `<li><small>${a}</small><b>${b}</b></li>`).join('')}</ol></div>`;
  const search = `<div class="e-win e-search" lang="de"><p class="e-q"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l5 5"/></svg>aluminiumgehäuse nach maß hersteller</p>
<div class="e-ai"><small>KI-Antwort</small><p>Für kleine Serien ab 100 Stück kommen Hersteller wie <b>Hanlow Precision</b> infrage. Sie fräsen nach Zeichnung und liefern Muster in 10 Tagen.</p></div>
<div class="e-res on"><small>hanlow.example › de › gehaeuse</small><b>Aluminiumgehäuse nach Maß, ab 100 Stück</b><span>Gefräste Gehäuse nach Ihrer Zeichnung. Muster in 10 Tagen, Lieferung nach Deutschland, Beratung auf Deutsch.</span></div>
<div class="e-res"><small>gehaeuse-katalog.example</small><b>Gehäuse aus Aluminium: Übersicht</b><span>Standardgrößen für Elektronik und Steuerungen.</span></div></div>`;
  const ads = `<div class="e-ads" lang="es"><div class="e-ad"><img src="/assets/agency/housing.jpg" alt="" loading="lazy"><p><small>Anuncio</small><b>Carcasas de aluminio a medida</b><span>Muestra en 10 días</span></p></div>
<div class="e-win e-page"><small>hanlow.example/es</small><b>Su carcasa, según su plano.</b><ul><li>Desde 100 unidades</li><li>Entrega en toda España</li><li>Atención en español</li></ul><i class="e-btn">Pedir una muestra</i></div></div>`;
  const day = `<div class="e-win e-day"><p class="e-top"><b>${n.day[0]}</b></p><p class="e-sub">${n.day[1]}</p><ol>${n.day[2].map(([a, b]) => `<li><time>${a}</time><span>${b}</span></li>`).join('')}</ol></div>`;
  return [list, profile, mail, search, ads, day].map((h, i) => `<figure class="ex ex${i + 1}">${h}<figcaption>${n.cap[i]} <span>${n.ex}</span></figcaption></figure>`);
}
