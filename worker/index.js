// polylocal.eu Worker: the forms API, old Odoo addresses, and keeping test hosts out of search engines.
// Everything else is served from ./site.

import { portalApi, guard } from './portal.js';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

const clean = (v, n) => String(v ?? '').trim().slice(0, n);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function contact(request, env) {
  let d;
  try { d = await request.json(); } catch { return json({ ok: false, error: 'Invalid request' }, 400); }
  if (d.website) return json({ ok: true }); // spam trap
  const row = {
    name: clean(d.name, 120), company: clean(d.company, 160), email: clean(d.email, 200), phone: clean(d.phone, 60),
    subject: clean(d.subject, 200), message: clean(d.message, 5000), lang: clean(d.lang, 10), page: clean(d.page, 300),
  };
  if (!row.name || !EMAIL.test(row.email) || !row.subject || row.message.length < 5)
    return json({ ok: false, error: 'Please add your name, a valid email, a subject and a message.' }, 400);
  await env.DB.prepare('INSERT INTO messages (lang,name,company,email,phone,subject,message,page,country) VALUES (?,?,?,?,?,?,?,?,?)')
    .bind(row.lang, row.name, row.company, row.email, row.phone, row.subject, row.message, row.page, request.cf?.country || '').run();
  return json({ ok: true });
}

async function subscribe(request, env) {
  let d;
  try { d = await request.json(); } catch { return json({ ok: false, error: 'Invalid request' }, 400); }
  if (d.website) return json({ ok: true });
  const email = clean(d.email, 200).toLowerCase();
  if (!EMAIL.test(email)) return json({ ok: false, error: 'Please enter a valid email.' }, 400);
  await env.DB.prepare('INSERT INTO subscribers (email,lang,page,country) VALUES (?,?,?,?) ON CONFLICT(email) DO NOTHING')
    .bind(email, clean(d.lang, 10), clean(d.page, 300), request.cf?.country || '').run();
  return json({ ok: true });
}

// Old Odoo addresses that have no page of their own on the new site (English path, without /zh_TW).
// Only used when no file matches, so the case studies and event pages keep their own addresses.
function legacy(path) {
  // Pages of the site before December 2026
  if (['/digital-marketing', '/b2b-lead-generation', '/pricing'].includes(path)) return '/services';
  // Blog listings, tags and older posts that were not carried over all land on Insights
  if (path === '/blog' || path.startsWith('/blog/')) return '/insight';
  if (path === '/insights') return '/insight';
  if (path === '/contact' || path === '/contact-us') return '/contactus';
  if (path === '/about') return '/about-us';
  if (path === '/shop' || path.startsWith('/shop/') || path === '/home') return '/';
  return null;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const indexed = (env.INDEXED_HOSTS || '').split(',').map((h) => h.trim()).includes(url.hostname);
    const response = await route(request, env, url, indexed, ctx);
    if (indexed) return response;
    const out = new Response(response.body, response);
    out.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return out;
  },
};

async function route(request, env, url, indexed, ctx) {
  const p = url.pathname;
  if (url.hostname === 'www.polylocal.eu') return Response.redirect(`https://polylocal.eu${p}${url.search}`, 301);
  if (p === '/robots.txt') {
    const body = indexed ? 'User-agent: *\nAllow: /\n\nSitemap: https://polylocal.eu/sitemap.xml\n' : 'User-agent: *\nDisallow: /\n';
    return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
  if (p === '/api/contact' || p === '/api/subscribe') {
    if (request.method !== 'POST') return json({ ok: false, error: 'Use POST' }, 405);
    try { return p === '/api/contact' ? await contact(request, env) : await subscribe(request, env); }
    catch (e) { return json({ ok: false, error: 'Could not save. Please email contact@polylocal.eu.' }, 500); }
  }
  if (p.startsWith('/api/portal/')) return portalApi(request, env, ctx, url);
  if (p === '/portal') return guard(await env.ASSETS.fetch(request));
  // Odoo served /zh_TW and /zh_TW/ alike; keep /zh_TW (and /zh_CN) working without the slash
  if (p === '/zh_TW' || p === '/zh_CN') return env.ASSETS.fetch(new Request(`${url.origin}${p}/`, request));

  const asset = await env.ASSETS.fetch(request);
  if (asset.status !== 404) return asset;
  const zh = (p.match(/^\/zh_(?:TW|CN)(?=\/)/) || [''])[0];
  const to = legacy(p.slice(zh.length).replace(/\/$/, '') || '/');
  if (to) return Response.redirect(`${url.origin}${zh && to === '/' ? zh : zh + to}`, 301);
  return asset;
}
