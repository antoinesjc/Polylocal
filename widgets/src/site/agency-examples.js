// Realistic examples of the work, one per service: what a client or a buyer would really see.
// The companies and people are invented, web addresses end in .example, and each one is labelled as an example.
// The words a buyer reads stay in the buyer's language; the caption explains them.
const NOTE = {
  en: { ex: 'Example, with invented companies.',
    cols: ['Company', 'Who decides', 'Why this one'], file: 'Buyers for aluminium housings, Germany and neighbours',
    rows: [['Kessberg Antriebe', 'Leipzig, Germany', 'Head of Purchasing', 'Opens a second plant in 2027'], ['Nordvik Pumper', 'Aarhus, Denmark', 'Sourcing Manager', 'Buys housings abroad already'], ['Delmare Automazione', 'Bologna, Italy', 'Owner', 'Looking for a second supplier'], ['Vaudrel Vannes', 'Lyon, France', 'Technical Buyer', 'New product line this spring']],
    cap: ['Each row is a real reason to write to someone, and you see where we found it.', 'The same salesperson, before and after. A buyer now sees what she makes, for whom, and how to start.', 'In French, for a buyer in Lyon. He asks for a price for 500 pieces and a sample.', 'A German buyer searches for a maker of custom aluminium housings and finds you first.', 'A Spanish ad for custom housings, and the page behind it: one product, one button to ask for a sample.'],
    was: 'Before', now: 'After', sent: 'Day 1', back: 'Day 3' },
  'zh-TW': { ex: '範例，公司皆為虛構。',
    cols: ['公司', '決策者', '為什麼選它'], file: '鋁製外殼買家，德國與鄰近國家',
    rows: [['Kessberg Antriebe', '德國萊比錫', '採購主管', '2027 年第二座工廠啟用'], ['Nordvik Pumper', '丹麥奧胡斯', '採購經理', '已向海外採購外殼'], ['Delmare Automazione', '義大利波隆那', '老闆', '正在找第二家供應商'], ['Vaudrel Vannes', '法國里昂', '技術採購', '今年春天推出新產品線']],
    cap: ['每一列都是聯絡對方的具體理由，也看得到資料來源。', '同一位業務，改寫前後。買家一眼就知道她做什麼、為誰而做，以及如何開始。', '用法文寫給里昂的買家。對方回信詢問五百件的價格，並想要樣品。', '德國買家搜尋「訂製鋁製外殼製造商」，第一個看到的就是你。', '西班牙文廣告與它連到的頁面：一項產品，一個索取樣品的按鈕。'],
    was: '改寫前', now: '改寫後', sent: '第 1 天', back: '第 3 天' },
  'zh-CN': { ex: '示例，公司均为虚构。',
    cols: ['公司', '决策人', '为什么选它'], file: '铝制外壳买家，德国及周边国家',
    rows: [['Kessberg Antriebe', '德国莱比锡', '采购主管', '2027 年第二座工厂投产'], ['Nordvik Pumper', '丹麦奥胡斯', '采购经理', '已从海外采购外壳'], ['Delmare Automazione', '意大利博洛尼亚', '老板', '正在找第二家供应商'], ['Vaudrel Vannes', '法国里昂', '技术采购', '今年春天推出新产品线']],
    cap: ['每一行都是联系对方的具体理由，也看得到信息来源。', '同一位业务员，改写前后。买家一眼就知道她做什么、为谁而做，以及如何开始。', '用法语写给里昂的买家。对方回信询问五百件的价格，并想要样品。', '德国买家搜索“定制铝制外壳制造商”，第一个看到的就是你。', '西班牙语广告和它链接到的页面：一个产品，一个索取样品的按钮。'],
    was: '改写前', now: '改写后', sent: '第 1 天', back: '第 3 天' },
};
const face = (a, c) => `<i class="e-face" style="background:${c}">${a}</i>`;

export function examples(lang) {
  const n = NOTE[lang];
  const list = `<div class="e-win"><p class="e-file">${n.file}</p><div class="e-row e-head">${n.cols.map((c) => `<span>${c}</span>`).join('')}</div>${n.rows.map(([a, b, c, d], i) => `<div class="e-row${i ? '' : ' on'}"><span><b>${a}</b><small>${b}</small></span><span>${c}</span><span>${d}</span></div>`).join('')}</div>`;
  const profile = `<div class="e-prof"><div class="e-win e-was"><small>${n.was}</small><p class="e-who">${face('V', '#8C9BA3')}<span><b>Vivian L.</b><small lang="en">Sales at Hanlow Precision Co., Ltd.</small></span></p></div>
<div class="e-win e-now"><img src="/assets/agency/housing.jpg" alt="" loading="lazy"><div>${face('V', '#8A4F48')}<small>${n.now}</small><b>Vivian L.</b><p lang="en"><strong>Aluminium housings for European drive makers. From 100 pieces, samples in 10 days.</strong></p><p lang="en">I help purchasing teams turn a drawing into a finished housing. Send me yours and I will tell you within two days if we can make it.</p><p class="e-tags" lang="en"><span>CNC milling</span><span>ISO 9001</span><span>English, German</span></p></div></div></div>`;
  const mail = `<div class="e-mails" lang="fr"><div class="e-win e-mail"><p class="e-top"><b>Boîtiers en aluminium pour vos vannes</b><small lang="${lang}">${n.sent}</small></p><p>Bonjour Monsieur Garnier,</p><p>Votre nouvelle gamme de vannes sort au printemps. Nous fabriquons des boîtiers en aluminium sur mesure, à partir de 100 pièces. Puis-je vous envoyer un échantillon&nbsp;?</p></div>
<div class="e-win e-mail re"><p class="e-top"><b>Re : Boîtiers en aluminium pour vos vannes</b><small lang="${lang}">${n.back}</small></p><p>Bonjour, oui, volontiers. Quel serait votre prix pour 500 pièces&nbsp;?</p><p>Marc Garnier<br>Acheteur technique, Vaudrel Vannes</p></div></div>`;
  const search = `<div class="e-win e-search" lang="de"><p class="e-q"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l5 5"/></svg>aluminiumgehäuse nach maß hersteller</p>
<div class="e-res on"><small>hanlow.example › de › gehaeuse</small><b>Aluminiumgehäuse nach Maß, ab 100 Stück</b><span>Gefräste Gehäuse nach Ihrer Zeichnung. Muster in 10 Tagen, Lieferung nach Deutschland, Beratung auf Deutsch.</span></div>
<div class="e-res"><small>gehaeuse-katalog.example</small><b>Gehäuse aus Aluminium: Übersicht</b><span>Standardgrößen für Elektronik und Steuerungen.</span></div>
<div class="e-res"><small>metallforum.example › fragen</small><b>Wer fertigt Aluminiumgehäuse in Kleinserie?</b><span>12 Antworten</span></div></div>`;
  const ads = `<div class="e-ads" lang="es"><div class="e-ad"><img src="/assets/agency/housing.jpg" alt="" loading="lazy"><p><small>Anuncio</small><b>Carcasas de aluminio a medida</b><span>Muestra en 10 días</span></p></div>
<div class="e-win e-page"><small>hanlow.example/es</small><b>Su carcasa, según su plano.</b><ul><li>Desde 100 unidades</li><li>Entrega en toda España</li><li>Atención en español</li></ul><i class="e-btn">Pedir una muestra</i></div></div>`;
  return [list, profile, mail, search, ads].map((h, i) => `<figure class="ex ex${i + 1}">${h}<figcaption>${n.cap[i]} <span>${n.ex}</span></figcaption></figure>`);
}
