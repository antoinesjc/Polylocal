// Two website forms and what the admin does with them, in the portal under CRM:
// /contact (/api/contact): every message becomes a lead. /work-with-us (/api/freelance): every form goes to the freelancer database.
import { now, uid, reply, Refuse, text, id, one, mail } from './lib.js';
import { open, slow, tell, safely, TAG } from './events.js';

// What a freelancer does. The build checks that the form (agency-join.js) uses the same codes.
export const SKILLS = { strategy: 'Marketing strategy', content: 'Content and copywriting', translation: 'Translation and localization', social: 'Social media', linkedin: 'LinkedIn', email: 'Email marketing', seo: 'SEO and AI search', ads: 'Paid ads', design: 'Design, photo and video', other: 'Something else' };
const LANG = { en: 'English', tw: 'Traditional Chinese', cn: 'Simplified Chinese' }, KEEP = 730 * 86400;
const line = (v, max, need) => text(v, max, need).replace(/\s+/g, ' ');
const must = (row) => { if (!row) throw new Refuse('not_found', 404); return row; };
const skills = (v) => { if (!Array.isArray(v) || !v.length) throw new Refuse('missing'); return [...new Set(v)].map((x) => one(x, Object.keys(SKILLS))).join(','); };
const web = (v, need) => { // people type linkedin.com/in/name, without https://
  const s = line(v, 400, need); if (!s) return '';
  let u; try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`); } catch { throw new Refuse('bad_link'); }
  if (!['https:', 'http:'].includes(u.protocol) || !u.hostname.includes('.')) throw new Refuse('bad_link');
  return u.href;
};

export const contact = (request, env, ctx, url, send) => safely(async () => {
  const [d, no] = await open(request, url, 12000); if (no) return no;
  const db = env.PORTAL, l = Object.hasOwn(TAG, d.lang) ? TAG[d.lang] : 'en', from = request.cf?.country || '', key = uid(), t = now();
  const r = { name: line(d.name, 120, true), company: line(d.company, 160), email: mail(d.email), contact: line(d.contact, 200), website: line(d.website, 300), need: text(d.message, 3000, true) };
  if (await slow(db, request)) throw new Refuse('slow_down', 429);
  await db.prepare("INSERT INTO leads (id,created,changed,ref,state,company,name,email,contact,website,source,need,notes) VALUES (?,?,?,?,'new',?,?,?,?,?,'Contact form',?,?)").bind(key, t, t, `contact:${key}`, r.company || r.name, r.name, r.email, r.contact, r.website, r.need, `Wrote on the ${LANG[l]} website${from ? `, from ${from}` : ''}.`).run();
  tell(env, ctx, url, send, `New message from the website: ${r.company || r.name}`, [`${r.name}${r.company ? ` from ${r.company}` : ''} filled in the contact form.`, r.need.replace(/\s+/g, ' ').slice(0, 400), `Email: ${r.email}`, 'It is saved as a new lead in the portal, under CRM.']);
  return reply({ ok: true });
});

export const freelance = (request, env, ctx, url, send) => safely(async () => {
  const [d, no] = await open(request, url, 12000); if (no) return no;
  const db = env.PORTAL, t = now();
  const r = { lang: Object.hasOwn(TAG, d.lang) ? TAG[d.lang] : 'en', country: request.cf?.country || '', name: line(d.name, 120, true), email: mail(d.email), base: line(d.base, 160, true), markets: line(d.markets, 300, true), languages: line(d.languages, 300, true), skills: skills(d.skills), link: web(d.link, true), rate: line(d.rate, 120), about: text(d.about, 3000) }, k = Object.keys(r);
  if (await slow(db, request)) throw new Refuse('slow_down', 429);
  await db.prepare(`INSERT INTO talent (id,created,changed,${k.join(',')}) VALUES (?,?,?,${k.map(() => '?').join(',')})`).bind(uid(), t, t, ...Object.values(r)).run();
  tell(env, ctx, url, send, `New freelancer: ${r.name}`, [`${r.name} would like to work with us.`, `Markets: ${r.markets}`, `Languages: ${r.languages}`, `Does: ${r.skills.split(',').map((x) => SKILLS[x]).join(', ')}`, 'Everything is in the portal, under CRM, Freelancer database.']);
  return reply({ ok: true });
});

// ---------- admin ----------
export const talentState = async (db) => ({ talent: (await db.prepare('SELECT * FROM talent ORDER BY created DESC LIMIT 3000').all()).results, skills: SKILLS });
export const forget = (db) => db.prepare('DELETE FROM talent WHERE changed<?').bind(now() - KEEP).run(); // every morning
export const TALENT = {
  async 'talent.save'(db, u, b) {
    const v = { state: one(b.state, ['new', 'pool', 'no']), name: line(b.name, 120, true), email: mail(b.email), base: line(b.base, 160), markets: line(b.markets, 300), languages: line(b.languages, 300), skills: Object.keys(SKILLS).filter((x) => b[`skill_${x}`] === true).join(','), link: web(b.link), rate: line(b.rate, 120), about: text(b.about, 3000), notes: text(b.notes, 10000) }, k = Object.keys(v);
    if (b.id) must(await db.prepare(`UPDATE talent SET changed=?,${k.map((x) => `${x}=?`).join(',')} WHERE id=? RETURNING id`).bind(now(), ...Object.values(v), id(b.id)).first());
    else await db.prepare(`INSERT INTO talent (id,created,changed,${k.join(',')}) VALUES (?,?,?,${k.map(() => '?').join(',')})`).bind(uid(), now(), now(), ...Object.values(v)).run();
    return `${v.name}: ${v.state}`;
  },
  async 'talent.state'(db, u, b) { return must(await db.prepare('UPDATE talent SET state=?,changed=? WHERE id=? RETURNING name').bind(one(b.state, ['new', 'pool', 'no']), now(), id(b.id)).first()).name; },
  async 'talent.delete'(db, u, b) { must(await db.prepare('DELETE FROM talent WHERE id=? RETURNING id').bind(id(b.id)).first()); return 'freelancer'; },
};
