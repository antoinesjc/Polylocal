// Animated infographics for the articles on Insights, in the dot style of the maps. Used in guides/*.md as a line "!fig name".
// Figures with numbers show only numbers that have a source in the article; the others say that they are an illustration.
// Behaviour: agency-figures-client.js. Without JavaScript, or with reduced motion, the finished picture is shown.
import EU from './dot-europe.js';
import C from './dot-countries.js';

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const box = (name, title, body, note) => `<figure class="fig f-${name}" data-fig="${name}"><p class="fig-t">${esc(title)}</p>${body}${note ? `<figcaption>${esc(note)}</figcaption>` : ''}</figure>`;
const T = {
  en: {
    note: 'Illustration, not measured data.',
    reach: ['How many people in Taiwan each platform reaches', { YouTube: 19.1, Facebook: 17.1, Instagram: 12.6, Threads: 8.95 }, 'Millions of people that ads can reach. Source: DataReportal, November 2026.'],
    worry: ['Parents who fear their child is falling behind', ['Nearly 8 in 10', 'The others'], 'Taiwan, parents of children under 12. Source: Child Welfare League Foundation, 2025.'],
    demand: ['Teenagers and Mandarin in the United Kingdom', [[37, 'might be interested, if it were offered'], [5, 'can take it at their school']], 'One dot is one teenager in a hundred. Source: British Council, 2025.'],
    leak: ['Many begin, few go on', [['GCSE 2012', 3042], ['GCSE 2023', 7854], ['A-level 2012', 3425], ['A-level 2023', 1643]], 'Exam entries in Mandarin. Source: British Council, 2025.'],
    year: ['The education year 2027', ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'], ['Holidays in Taiwan', 'Summer holidays in Europe', 'Book fairs'], ['Taiwan', 'Europe', 'Fairs'], 'One dot is one week. In Europe the exact weeks depend on the country. Fairs: Taipei, Bologna, Frankfurt.'],
    ages: ['When a child can agree alone', { a13: ['13', 'Nine countries, from Portugal to Finland'], a14: ['14', 'Italy, Spain, Austria and three more'], a15: ['15', 'France, Greece, Czech Republic'], a16: ['16', 'Germany, Poland, the Netherlands and seven more'] }, 'Age of consent for personal data. Source: GDPRLocal, October 2026.'],
    prices: ['Where book prices are fixed', ['Fixed prices', 'Other countries'], 'Eleven EU countries. Source: Cambridge Judge Business School, 2024.'],
    time: ['How visible you are to buyers', 'Trade fair', 'LinkedIn', ['Before', 'The fair', 'Weeks later', 'Months later']],
    sixty: ['When a buyer first contacts a supplier', 'Starts looking', 'First contact, at about 60%', 'Decides', 'Source: 6sense, 2025. Buyers in Europe, the Middle East and Africa.'],
    groups: ['Seven ways of doing business', { nordic: ['Nordic', 'Consensus, high trust'], germanic: ['Germanic and Benelux', 'Process, rules, quality'], french: ['France', 'Formality and debate'], south: ['Mediterranean', 'Relationships first'], central: ['Central Europe', 'Hierarchical but pragmatic'], east: ['Eastern and south-eastern', 'Formal processes'], baltic: ['Baltic', 'Digital and fast'] }, 'Choose a region to see where it is.'],
    half: ['Europeans who speak English as a foreign language', 'Source: European Commission, 2024.'],
    english: ['English skills in 2026', { Sweden: 615, Germany: 611, Netherlands: 609, Portugal: 605, Italy: 541, Spain: 539, France: 530 }, 'Score in the EF index. The scale starts at 500. Source: EF, 2026.'],
    three: ['Who speaks what', [['Your headquarters', 'Your own language', 'Fast decisions'], ['The project team', 'English', 'Connects both sides'], ['The customer', 'Local language', 'Trust']]],
    filter: ['From everybody to the right companies', ['All companies', 'Industry', 'Size', 'Region', 'Who signs', 'Their problem']],
    eleven: ['Eleven people take part in one purchase', ['Answers your message', 'Signs the contract', 'Have a say'], 'Average. Source: 6sense, 2024.'],
  },
  'zh-TW': {
    note: '示意圖，非實際測量數據。',
    reach: ['各平台在台灣能觸及多少人', { YouTube: 19.1, Facebook: 17.1, Instagram: 12.6, Threads: 8.95 }, '廣告可觸及人數，單位：百萬。資料來源：DataReportal，2026 年 11 月。'],
    worry: ['擔心孩子落後的家長', ['將近八成', '其他家長'], '台灣，孩子未滿 12 歲的家長。資料來源：兒童福利聯盟，2025 年。'],
    demand: ['英國青少年與中文', [[37, '如果學校有開課，可能有興趣'], [5, '在學校能修到中文課']], '每一點代表一百位青少年中的一位。資料來源：英國文化協會，2025 年。'],
    leak: ['開始的人多，繼續的人少', [['GCSE 2012', 3042], ['GCSE 2023', 7854], ['A-level 2012', 3425], ['A-level 2023', 1643]], '中文科報考人次。資料來源：英國文化協會，2025 年。'],
    year: ['2027 教育行銷年', ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], ['台灣寒暑假', '歐洲暑假', '書展'], ['台灣', '歐洲', '書展'], '每一點代表一週。歐洲的確切日期依國家而定。書展：台北、波隆那、法蘭克福。'],
    ages: ['孩子幾歲可以自己同意', { a13: ['13 歲', '葡萄牙、芬蘭等九國'], a14: ['14 歲', '義大利、西班牙、奧地利等六國'], a15: ['15 歲', '法國、希臘、捷克'], a16: ['16 歲', '德國、波蘭、荷蘭等十國'] }, '個人資料的同意年齡。資料來源：GDPRLocal，2026 年 10 月。'],
    prices: ['哪些國家的書籍定價固定', ['固定定價', '其他國家'], '歐盟十一國。資料來源：劍橋大學 Judge 商學院，2024 年。'],
    time: ['買家看得見你的程度', '商展', 'LinkedIn', ['展前', '展期', '數週後', '數月後']],
    sixty: ['買家什麼時候第一次聯絡供應商', '開始尋找', '首次聯絡，約在六成', '做出決定', '資料來源：6sense，2025 年。歐洲、中東與非洲買家。'],
    groups: ['七種做生意的方式', { nordic: ['北歐', '共識決策、高度信任'], germanic: ['德語區與比荷盧', '流程、規範、品質'], french: ['法國', '正式、重視辯證'], south: ['南歐與地中海', '關係優先'], central: ['中歐', '有階層但務實'], east: ['東歐與東南歐', '流程正式'], baltic: ['波羅的海國家', '數位化、速度快'] }, '點選區域，查看所在位置。'],
    half: ['會說英文這門外語的歐洲人', '資料來源：歐盟執委會，2024 年。'],
    english: ['2026 年英文能力', { 瑞典: 615, 德國: 611, 荷蘭: 609, 葡萄牙: 605, 義大利: 541, 西班牙: 539, 法國: 530 }, 'EF 指標分數，刻度從 500 開始。資料來源：EF，2026 年。'],
    three: ['誰說哪種語言', [['你的總部', '中文', '決策快'], ['專案團隊', '英文', '串接兩端'], ['客戶', '當地語言', '建立信任']]],
    filter: ['從所有公司，到對的公司', ['所有公司', '產業', '規模', '地區', '誰簽名', '他們的問題']],
    eleven: ['一次採購，平均有十一人參與', ['回覆你的訊息', '簽署合約', '提供意見'], '平均值。資料來源：6sense，2024 年。'],
  },
  'zh-CN': {
    note: '示意图，非实际测量数据。',
    reach: ['各平台在台湾能触达多少人', { YouTube: 19.1, Facebook: 17.1, Instagram: 12.6, Threads: 8.95 }, '广告可触达人数，单位：百万。资料来源：DataReportal，2026 年 11 月。'],
    worry: ['担心孩子落后的家长', ['将近八成', '其他家长'], '孩子未满 12 岁的家长。资料来源：儿童福利联盟，2025 年。'],
    demand: ['英国青少年与中文', [[37, '如果学校开课，可能有兴趣'], [5, '在学校能选到中文课']], '每一点代表一百位青少年中的一位。资料来源：英国文化教育协会，2025 年。'],
    leak: ['开始的人多，继续的人少', [['GCSE 2012', 3042], ['GCSE 2023', 7854], ['A-level 2012', 3425], ['A-level 2023', 1643]], '中文科报考人次。资料来源：英国文化教育协会，2025 年。'],
    year: ['2027 教育营销年', ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], ['台湾寒暑假', '欧洲暑假', '书展'], ['台湾', '欧洲', '书展'], '每一点代表一周。欧洲的确切日期因国家而异。书展：台北、博洛尼亚、法兰克福。'],
    ages: ['孩子几岁可以自己同意', { a13: ['13 岁', '葡萄牙、芬兰等九国'], a14: ['14 岁', '意大利、西班牙、奥地利等六国'], a15: ['15 岁', '法国、希腊、捷克'], a16: ['16 岁', '德国、波兰、荷兰等十国'] }, '个人数据的同意年龄。资料来源：GDPRLocal，2026 年 10 月。'],
    prices: ['哪些国家的图书定价固定', ['固定定价', '其他国家'], '欧盟十一国。资料来源：剑桥大学 Judge 商学院，2024 年。'],
    time: ['买家看得见你的程度', '展会', 'LinkedIn', ['展前', '展期', '数周后', '数月后']],
    sixty: ['买家什么时候第一次联系供应商', '开始寻找', '首次联系，约在六成', '做出决定', '资料来源：6sense，2025 年。欧洲、中东与非洲买家。'],
    groups: ['七种做生意的方式', { nordic: ['北欧', '共识决策、高度信任'], germanic: ['德语区与比荷卢', '流程、规范、质量'], french: ['法国', '正式、重视辩证'], south: ['南欧与地中海', '关系优先'], central: ['中欧', '有层级但务实'], east: ['东欧与东南欧', '流程正式'], baltic: ['波罗的海国家', '数字化、速度快'] }, '点选区域，查看所在位置。'],
    half: ['会说英语这门外语的欧洲人', '资料来源：欧盟委员会，2024 年。'],
    english: ['2026 年英语能力', { 瑞典: 615, 德国: 611, 荷兰: 609, 葡萄牙: 605, 意大利: 541, 西班牙: 539, 法国: 530 }, 'EF 指标分数，刻度从 500 开始。资料来源：EF，2026 年。'],
    three: ['谁说哪种语言', [['你的总部', '中文', '决策快'], ['项目团队', '英语', '连接两端'], ['客户', '当地语言', '建立信任']]],
    filter: ['从所有公司，到对的公司', ['所有公司', '行业', '规模', '地区', '谁签字', '他们的问题']],
    eleven: ['一次采购，平均有十一人参与', ['回复你的信息', '签署合同', '提供意见'], '平均值。资料来源：6sense，2024 年。'],
  },
};
const dot = (x, y, r, cls, d) => `<circle class="${cls}" cx="${+x.toFixed(1)}" cy="${+y.toFixed(1)}" r="${r}"${d === undefined ? '' : ` style="--d:${(+d).toFixed(2)}s"`}/>`;
const key = (list) => `<ul class="fig-key">${list.map(([c, l]) => `<li class="${c}">${esc(l)}</li>`).join('')}</ul>`;

export function figure(name, lang) {
  const t = T[lang], f = t[name];
  if (name === 'time') {
    const W = 600, H = 210, fair = (u) => (u < 0.2 ? 0.06 : u < 0.3 ? 0.06 + 0.88 * Math.sin((u - 0.2) / 0.1 * Math.PI / 2) : 0.94 * Math.exp(-(u - 0.3) * 7.5) + 0.03), li = (u) => 0.1 + 0.66 * (u * u * (3 - 2 * u));
    const draw = (fn, cls) => { let s = '', last = null; for (let u = 0; u <= 1; u += 0.002) { const x = 6 + u * (W - 12), y = H - 10 - fn(u) * (H - 26); if (!last || Math.hypot(x - last[0], y - last[1]) >= 11) { s += dot(x, y, 3.6, `p ${cls}`, u * 3.2); last = [x, y]; } } return s; };
    return box(name, f[0], `${key([['clay', f[1]], ['sky', f[2]]])}<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="ax" d="M6 ${H - 2}H${W - 6}"/>${draw(li, 'sky')}${draw(fair, 'clay')}</svg><ul class="fig-ax">${f[3].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`, t.note);
  }
  if (name === 'sixty') {
    let s = ''; for (let i = 0; i < 50; i += 1) for (let r = 0; r < 3; r += 1) s += dot(8 + i * 11.9, 12 + r * 11.9, 4, i < 30 ? 'p sky' : 'q', i < 30 ? i * 0.07 : undefined);
    return box(name, f[0], `<div class="fig-60"><p class="mark"><b>${esc(f[2])}</b></p><svg viewBox="0 0 600 48" aria-hidden="true">${s}</svg><p class="ends"><span>${esc(f[1])}</span><span>${esc(f[3])}</span></p></div>`, f[4]);
  }
  if (name === 'groups') {
    const keys = Object.keys(f[1]);
    return box(name, f[0], `<div class="fig-map"><svg viewBox="0 0 ${EU.width} ${EU.height}" aria-hidden="true"><path class="land" d="${EU.dots.land}"/><path class="land ie" d="${EU.dots.ireland}"/>${keys.map((k) => `<path class="g" data-g="${k}" d="${EU.dots[k]}"/>`).join('')}</svg><div class="fig-list">${keys.map((k, i) => `<button type="button" data-g="${k}" aria-pressed="${i ? 'false' : 'true'}"><b>${esc(f[1][k][0])}</b><span>${esc(f[1][k][1])}</span></button>`).join('')}</div></div>`, f[2]);
  }
  if (name === 'half') {
    let s = ''; for (let i = 0; i < 100; i += 1) { const c = i % 20, r = Math.floor(i / 20), n = c * 5 + r; s += dot(12 + c * 19.8, 12 + r * 20, 7, n < 47 ? 'p clay' : 'q', n < 47 ? n * 0.035 : undefined); }
    return box(name, f[0], `<div class="fig-half"><b data-count="47">47%</b><svg viewBox="0 0 400 104" aria-hidden="true">${s}</svg></div>`, f[1]);
  }
  if (name === 'english') {
    return box(name, f[0], `<dl class="fig-bars">${Object.entries(f[1]).map(([l, v], i) => { const n = Math.round((v - 500) / 120 * 32); let s = ''; for (let k = 0; k < 32; k += 1) s += dot(6 + k * 12, 8, k === n - 1 ? 5.4 : 3.6, k < n ? `p ${v > 600 ? 'sky' : 'clay'}` : 'q', k < n ? 0.12 * i + k * 0.045 : undefined); return `<div><dt>${esc(l)}</dt><dd><svg viewBox="0 0 384 16" aria-hidden="true">${s}</svg><b>${v}</b></dd></div>`; }).join('')}</dl>`, f[2]);
  }
  if (name === 'three') {
    const link = `<span class="lk" aria-hidden="true">${'<i></i>'.repeat(7)}</span>`;
    return box(name, f[0], `<div class="fig-three">${f[1].map(([a, b, c], i) => `${i ? link : ''}<div class="n n${i}"><span>${esc(a)}</span><b>${esc(b)}</b><small>${esc(c)}</small></div>`).join('')}</div>`);
  }
  if (name === 'filter') {
    // Each dot is a company. The number says after which question it drops out (6 = it stays to the end).
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; let s = '';
    for (let r = 0; r < 9; r += 1) for (let c = 0; c < 34; c += 1) { let out = 6; for (let k = 1; k < 6; k += 1) if (rnd() > 0.55) { out = k; break; } s += `<circle data-o="${out}" class="${out === 6 ? 'stay' : 'gone'}" cx="${(10 + c * 17.4 + (r % 2 ? 8.7 : 0)).toFixed(1)}" cy="${10 + r * 15.2}" r="${out === 6 ? 5.6 : 4.2}"/>`; }
    return box(name, f[0], `<svg viewBox="0 0 604 142" aria-hidden="true">${s}</svg><ol class="fig-steps">${f[1].map((x, i) => `<li${i === 5 ? ' class="on"' : ''}>${esc(x)}</li>`).join('')}</ol>`, t.note);
  }
  if (name === 'eleven') {
    const who = (i) => (i === 2 ? 'sky' : i === 8 ? 'clay' : '');
    let s = ''; for (let i = 0; i < 11; i += 1) { const x = 28 + i * 54.4; s += `<g class="man ${who(i)}" style="--d:${(i * 0.12).toFixed(2)}s"><circle cx="${x}" cy="22" r="13"/><path d="M${x - 21} 76v-12a21 21 0 0 1 42 0v12z"/></g>`; }
    return box(name, f[0], `<svg viewBox="0 0 600 82" aria-hidden="true">${s}</svg>${key([['sky', f[1][0]], ['clay', f[1][1]], ['grey', f[1][2]]])}`, f[2]);
  }
  if (name === 'reach' || name === 'leak') {
    const rows = name === 'reach' ? Object.entries(f[1]) : f[1], max = name === 'reach' ? 20 : 8000;
    return box(name, f[0], `<dl class="fig-bars">${rows.map(([l, v], i) => { const n = Math.round(v / max * 32); let s = ''; for (let k = 0; k < 32; k += 1) s += dot(6 + k * 12, 8, k === n - 1 ? 5.4 : 3.6, k < n ? `p ${name === 'leak' && i > 1 ? 'clay' : 'sky'}` : 'q', k < n ? 0.12 * i + k * 0.045 : undefined); return `<div><dt>${esc(l)}</dt><dd><svg viewBox="0 0 384 16" aria-hidden="true">${s}</svg><b>${v > 999 ? v.toLocaleString('en') : v}</b></dd></div>`; }).join('')}</dl>`, f[2]);
  }
  if (name === 'worry') {
    let s = ''; for (let i = 0; i < 10; i += 1) { const x = 30 + i * 60; s += `<g class="man ${i < 8 ? 'clay' : ''}" style="--d:${(i * 0.12).toFixed(2)}s"><circle cx="${x}" cy="22" r="13"/><path d="M${x - 21} 76v-12a21 21 0 0 1 42 0v12z"/></g>`; }
    return box(name, f[0], `<svg viewBox="0 0 600 82" aria-hidden="true">${s}</svg>${key([['clay', f[1][0]], ['grey', f[1][1]]])}`, f[2]);
  }
  if (name === 'demand') {
    return box(name, f[0], `<div class="fig-two">${f[1].map(([v, l], g) => { let s = ''; for (let i = 0; i < 100; i += 1) { const c = i % 20, r = Math.floor(i / 20), n = c * 5 + r; s += dot(12 + c * 19.8, 12 + r * 20, 7, n < v ? `p ${g ? 'sky' : 'clay'}` : 'q', n < v ? n * 0.035 + g * 0.8 : undefined); } return `<div><p><b>${v}%</b> ${esc(l)}</p><svg viewBox="0 0 400 104" aria-hidden="true">${s}</svg></div>`; }).join('')}</div>`, f[2]);
  }
  if (name === 'year') {
    // 52 weeks of 2027. Taiwan: 21 Jan to 10 Feb, July and August. Europe: late May to September, somewhere in Europe. Fairs: 16 Feb, 5 Apr, 6 Oct.
    const on = [(w) => (w >= 3 && w <= 5) || (w >= 26 && w <= 34), (w) => w >= 21 && w <= 37, (w) => [6, 13, 39].includes(w)], cls = ['clay', 'sky', 'white'];
    const rows = on.map((t2, r) => { let s = ''; for (let w = 0; w < 52; w += 1) s += dot(8 + w * 11.45, 10, t2(w) ? (r === 2 ? 6.4 : 5) : 3, t2(w) ? `p ${cls[r]}` : 'q', t2(w) ? w * 0.05 : undefined); return `<div><span>${esc(f[3][r])}</span><svg viewBox="0 0 600 20" aria-hidden="true">${s}</svg></div>`; }).join('');
    return box(name, f[0], `<div class="fig-year">${rows}<div class="mo" aria-hidden="true"><span></span><p>${f[1].map((m) => `<i>${m}</i>`).join('')}</p></div></div>${key([['clay', f[2][0]], ['sky', f[2][1]], ['white', f[2][2]]])}`, f[4]);
  }
  if (name === 'ages') {
    const G = { a13: 'be dk ee fi lv mt pt se gb', a14: 'at bg cy it lt es', a15: 'cz fr gr', a16: 'hr de hu ie lu nl pl ro sk si' }, keys = Object.keys(G);
    return box(name, f[0], `<div class="fig-map"><svg viewBox="0 0 ${C.width} ${C.height}" aria-hidden="true"><path class="land" d="${C.dots.land}"/>${keys.map((k) => `<path class="g" data-g="${k}" d="${G[k].split(' ').map((c) => C.dots[c]).join('')}"/>`).join('')}</svg><div class="fig-list">${keys.map((k, i) => `<button type="button" data-g="${k}" aria-pressed="${i ? 'false' : 'true'}"><b>${esc(f[1][k][0])}</b><span>${esc(f[1][k][1])}</span></button>`).join('')}</div></div>`, f[2]);
  }
  if (name === 'prices') {
    const fixed = 'at be hr fr de gr it nl pt si es'.split(' ');
    return box(name, f[0], `<div class="fig-fix"><svg viewBox="0 0 ${C.width} ${C.height}" aria-hidden="true"><path class="land" d="${C.dots.land}${Object.keys(C.dots).filter((c) => c !== 'land' && !fixed.includes(c)).map((c) => C.dots[c]).join('')}"/>${fixed.map((c, i) => `<path class="p" style="--d:${(i * 0.18).toFixed(2)}s" d="${C.dots[c]}"/>`).join('')}</svg></div>${key([['clay', f[1][0]], ['grey', f[1][1]]])}`, f[2]);
  }
  throw new Error(`no figure ${name}`);
}
