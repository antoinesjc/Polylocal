// /links: our own page for the link in the bio (it replaced Linktree, 30 Dec 2026). Three languages, without the site's menu and footer.
// The next event is put in by the server (nextEvent in worker/eventpage.js, at <!--EVENT-->), so it is always up to date.
// The newest article comes from the date in guides/*.md: a new article on Insights shows up here by itself after the next build.
import { AGENCY } from './agency-text.js';
import { LISTED, ONLY_EN, guide } from './agency-guides.js';
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MZ = '/blog/case-studies-11/case-study-building-a-digital-education-brand-from-scratch-mandarin-zest-29';
export const LINKS = {
  en: { seo: ['Polylocal: all our links', 'The free market audit, our next event, the latest article and everything else from Polylocal, in one place.'],
    line: 'Digital marketing for education companies, between Asia and Europe.', audit: ['Free market audit', 'Can learners abroad find you? A short report and a 30-minute call.'], post: 'Latest article',
    list: [['/services', 'What we do'], [MZ, 'Case study: Mandarin Zest'], ['/events', 'All events'], ['/insight', 'All articles'], ['/', 'Our website']] },
  'zh-TW': { seo: ['Polylocal 所有連結', '免費市場健檢、下一場活動、最新文章，以及 Polylocal 的所有連結，都在這裡。'],
    line: '你的教材、App 或課程，歐洲學習者找得到嗎？我們用當地語言，幫教育品牌被看見。', audit: ['免費市場健檢', '歐洲學習者找得到你嗎？一份簡短報告，加上 30 分鐘線上說明。'], post: '最新文章',
    list: [['/services', '服務項目'], [MZ, '案例：Mandarin Zest'], ['/events', '所有活動'], ['/insight', '所有文章'], ['/', '官方網站']] },
  'zh-CN': { seo: ['Polylocal 所有链接', '免费市场诊断、下一场活动、最新文章，以及 Polylocal 的所有链接，都在这里。'],
    line: '你的教材、App 或课程，欧洲学习者找得到吗？我们用当地语言，帮教育品牌被看见。', audit: ['免费市场诊断', '欧洲学习者找得到你吗？一份简短报告，加上 30 分钟线上讲解。'], post: '最新文章',
    list: [['/services', '服务内容'], [MZ, '案例：Mandarin Zest'], ['/events', '所有活动'], ['/insight', '所有文章'], ['/', '官方网站']] },
};
const ICON = {
  Instagram: '<g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.200"/></g><circle cx="17.200" cy="6.800" r="1.300" fill="currentColor"/>',
  Threads: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M18.600 8.200C17.800 4.800 15.500 3 12.100 3 7.600 3 5 6.200 5 12s2.600 9 7.100 9c3.900 0 6.700-2.100 6.700-5.200 0-3.300-2.900-4.700-6-4.700-2.700 0-4.300 1.200-4.300 3 0 1.600 1.300 2.700 3.200 2.700 2.500 0 3.900-1.700 3.900-4.700 0-2.900-1.300-4.300-3.500-4.300-1.400 0-2.500.6-3.100 1.700"/>',
  Facebook: '<path fill="currentColor" d="M22 12a10 10 0 1 0-11.600 9.900v-7H7.900V12h2.500V9.800c0-2.500 1.500-3.900 3.800-3.900 1.100 0 2.200.2 2.200.2v2.500h-1.300c-1.200 0-1.600.8-1.600 1.600V12h2.800l-.5 2.900h-2.300v7A10 10 0 0 0 22 12z"/>',
  LinkedIn: '<path fill="currentColor" fill-rule="evenodd" d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm1.3 7.6v9h3v-9zM6.8 5.1a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5zM10.200 9.600v9h3v-4.700c0-1.300.6-2 1.700-2s1.600.8 1.600 2.100v4.600h3v-5.200c0-2.600-1.400-4-3.400-4-1.400 0-2.400.6-3 1.500V9.600z"/>',
};
const SOCIAL = [['Instagram', 'https://www.instagram.com/polylocal.tw/'], ['Threads', 'https://www.threads.com/@polylocal.tw'], ['Facebook', 'https://www.facebook.com/profile.php?id=61584589800395'], ['LinkedIn', 'https://www.linkedin.com/company/polylocal']];

export function linksBody(lang, href) {
  const t = LINKS[lang], n = AGENCY[lang].footer.news, to = (p) => href(p, lang);
  const all = LISTED.filter((s) => lang === 'en' || !ONLY_EN.includes(s)).map((s) => ({ s, ...guide(s, lang, to) }));
  const g = all.reduce((a, b) => ((b.date || '') > (a.date || '') ? b : a)); // the newest; with the same date, the first on Insights
  const langs = [['en', 'English'], ['zh-TW', '繁體中文'], ['zh-CN', '简体中文']].map(([l, x]) => `<a href="${href('/links', l)}" lang="${l}" hreflang="${l}"${l === lang ? ' aria-current="true"' : ''}>${x}</a>`).join('');
  return `<main class="lk" id="main"><header><a href="${to('/')}"><img src="/assets/logos/polylocal.png" alt="Polylocal" width="184" height="46"></a><h1>${esc(t.line)}</h1><nav class="soc" aria-label="Social">${SOCIAL.map(([x, u]) => `<a href="${u}" rel="noopener" aria-label="${x}" title="${x}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[x]}</svg></a>`).join('')}</nav></header>
<a class="main" href="${to('/contactus')}"><b>${esc(t.audit[0])}</b><span>${esc(t.audit[1])}</span></a>
<ul>${t.list.map(([p, x]) => `<li><a href="${to(p)}">${esc(x)}</a></li>`).join('')}</ul>
<!--EVENT-->
<a class="card" href="${to(`/insight/${g.s}`)}"><img src="/assets/agency/${g.img}.jpg" alt=""><span><small>${esc(t.post)}</small><b>${esc(g.t)}</b></span></a>
<form data-form="subscribe" id="news" novalidate><h2>${esc(n.title)}</h2><p>${esc(n.text)}</p><div class="row"><input type="email" name="email" placeholder="${esc(n.email)}" aria-label="${esc(n.email)}" autocomplete="email" maxlength="200" required><button type="submit">${esc(n.send)}</button></div><div class="trap" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><p class="pl-note" role="status"></p><p class="fine">${esc(n.note)}</p></form>
<footer><nav aria-label="Language">${langs}</nav><p>© 2026 Polylocal OÜ <a href="${to('/privacy-policy')}">${esc(AGENCY[lang].footer.privacy)}</a></p></footer></main>`;
}
export const LINKS_CSS = `body.lkb{margin:0;background:#17222A;background-image:linear-gradient(168deg,#2F4753 0%,#17222A 60%);background-repeat:no-repeat;min-height:100vh}
.lk{box-sizing:border-box;max-width:560px;margin:0 auto;padding:44px 20px 40px;font:16px/1.55 'Open Sans','Noto Sans TC','Noto Sans SC','PingFang TC','PingFang SC',sans-serif;color:#fff}
.lk *{box-sizing:border-box}.lk header{text-align:center}.lk header img{filter:brightness(0) invert(1);width:184px;height:auto}
.lk h1{font:600 18px/1.5 'Manrope','Noto Sans TC','Noto Sans SC','PingFang TC','PingFang SC',sans-serif;margin:18px auto 0;max-width:400px;text-wrap:balance;color:#fff}
.lk .soc{display:flex;justify-content:center;gap:8px;margin:18px 0 26px}.lk .soc a{width:44px;height:44px;display:grid;place-items:center;color:#fff;border-radius:50%}.lk .soc a:hover{background:rgba(255,255,255,.14)}.lk .soc svg{width:24px;height:24px}
.lk a{color:inherit;text-decoration:none}.lk b,.lk li a,.lk h2,.lk button{font-family:'Manrope','Noto Sans TC','Noto Sans SC','PingFang TC','PingFang SC',sans-serif}
.lk .main,.lk .card,.lk li a{display:block;border-radius:10px;transition:background .2s,transform .2s}.lk .main:hover,.lk .card:hover,.lk li a:hover{transform:translateY(-2px)}
.lk .main{background:#E9CDC8;color:#17222A;padding:20px 22px}.lk .main b{display:block;font-weight:800;font-size:21px;line-height:1.3}.lk .main span{display:block;margin-top:4px;color:#3C4A50;font-size:15px}.lk .main:hover{background:#F1DDD9}
.lk .card{display:flex;gap:16px;align-items:center;background:#fff;color:#17222A;padding:12px;margin-top:12px}.lk .card:hover{background:#DCE9F0}.lk .card img{flex:0 0 104px;width:104px;height:104px;object-fit:cover;border-radius:6px;background:#DCE9F0}
.lk .card>span{min-width:0;padding-right:8px}.lk .card small{display:block;color:#8F5249;font-weight:600;font-size:14px}.lk .card b{display:block;font-weight:750;font-size:17px;line-height:1.35;margin-top:2px;overflow-wrap:anywhere}.lk .card i{display:block;font-style:normal;color:#3C4A50;font-size:14px;margin-top:4px}
.lk ul{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:10px}.lk li a{background:rgba(255,255,255,.12);padding:15px 22px;font-weight:700;text-align:center;min-height:54px}.lk li a:hover{background:rgba(255,255,255,.22)}
.lk form{margin-top:28px;padding:22px;border:1px solid rgba(255,255,255,.24);border-radius:10px}.lk h2{font-size:19px;line-height:1.35;font-weight:750;margin:0;color:#fff}.lk form p{margin:6px 0 0;color:#DCE6EB;font-size:15px}
.lk .row{display:flex;gap:8px;margin-top:14px}.lk input{flex:1;min-width:0;font:16px/1.4 inherit;font-family:inherit;font-size:16px;padding:12px 14px;border:0;border-radius:6px;background:#fff;color:#17222A}.lk button{border:0;border-radius:6px;background:#D9A69E;color:#17222A;font-weight:800;font-size:15px;padding:0 18px;cursor:pointer;white-space:nowrap}.lk button:hover{background:#E9CDC8}
.lk .trap{position:absolute;left:-9999px}.lk .pl-note{color:#fff;font-weight:600}.lk .pl-note:empty{display:none}.lk form .fine{font-size:13px;margin-top:10px}
.lk footer{margin-top:30px;text-align:center;font-size:14px;color:#DCE6EB}.lk footer nav{display:flex;justify-content:center;gap:6px}.lk footer nav a{padding:10px}.lk footer a[aria-current]{font-weight:700;color:#fff}.lk footer p{margin:8px 0 0}.lk footer p a{text-decoration:underline;margin-left:8px}
.lk a:focus-visible,.lk button:focus-visible,.lk input:focus-visible{outline:3px solid #7FAEC4;outline-offset:3px}
@media (max-width:400px){.lk .card img{flex-basis:84px;width:84px;height:84px}}@media (prefers-reduced-motion:reduce){.lk *{transition:none!important}}`;
