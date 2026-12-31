// polylocal.eu Worker: the forms API, old Odoo addresses, and keeping test hosts out of search engines.
// Everything else is served from ./site.

import { portalApi, guard, send } from './portal.js';
import { subscribe, unsubscribe } from './news.js';
import { audit } from './audit.js';
import { listEvents, showPoster, reserve, training } from './events.js';
import { eventPage, linksPage, sitemap } from './eventpage.js';
import { contact, freelance, forget } from './talent.js';
import { leadsAgent } from './agent.js';
import { tidyLeads } from './leads.js';
import { syncBooks } from './books.js';
import { buy, ticket, hook } from './tickets.js';
import { countVisit, sawPerson, syncWeb } from './web.js';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

// Old Odoo addresses that have no page of their own on the new site (English path, without /zh_TW).
// Only used when no file matches, so the case studies and event pages keep their own addresses.
// Old blog posts that were rewritten, by the number at the end of their address
const POSTS = {
  3: '/events/asia-europe-talks', 4: '/events/eu-single-market', 38: '/events/evening-with-founduz',
  5: '/insight/linkedin-or-trade-fairs', 8: '/insight/business-culture-across-europe', 9: '/insight/business-culture-across-europe', 10: '/insight/business-culture-across-europe',
  25: '/blog/polylocal-updates-4/taiwan-expo-2026-in-warsaw-polylocal-s-take-on-a-growing-partnership-25', 29: '/blog/case-studies-11/case-study-building-a-digital-education-brand-from-scratch-mandarin-zest-29', 30: '/blog/case-studies-11/case-study-growing-a-global-community-for-former-taiwan-residents-formosa-network-30',
  26: '/insight/why-local-languages-matter', 31: '/insight/find-b2b-customers-in-europe',
};

function legacy(path) {
  // Pages of the site before December 2026
  if (['/digital-marketing', '/b2b-lead-generation', '/pricing'].includes(path)) return '/services';
  if (path === '/services/cold-email') return '/services/email-marketing';
  if (path === '/services/buyer-lists') return '/services'; // no longer offered (30 Dec 2026)
  if (['/services/linkedin-outreach', '/services/linkedin-optimization'].includes(path)) return '/services/social-media';
  // Blog listings, tags and older posts that were not carried over all land on Insights
  const post = path.match(/^\/blog\/[^/]+\/.*-(\d+)$/);
  if (post && POSTS[post[1]] && POSTS[post[1]] !== path) return POSTS[post[1]];
  if (path === '/blog' || path.startsWith('/blog/')) return '/insight';
  const renamed = { 'get-more-out-of-a-trade-fair': 5, 'how-business-differs-across-europe': 9, 'is-english-enough-in-europe': 26, 'find-the-person-who-decides': 31 }[path.replace('/insight/', '')];
  if (renamed) return POSTS[renamed];
  if (path === '/insights' || path.startsWith('/insight/')) return '/insight'; // also guides that were removed
  if (path === '/contact-us') return '/contact';
  if (path === '/jobs' || path.startsWith('/jobs/')) return '/work-with-us';
  if (path === '/about') return '/about-us';
  // Pages that Odoo had by itself
  if (path === '/privacy') return '/privacy-policy';
  if (path === '/newsletter') return '/#news'; // the sign-up form stands at the bottom of every page
  if (path === '/appointment' || path.startsWith('/appointment/') || path.startsWith('/mailing/')) return '/contactus';
  if (path === '/event' || path.startsWith('/event/') || path.startsWith('/events/')) return '/events';
  if (path === '/my' || path.startsWith('/my/')) return '/portal';
  if (path === '/terms' || /^\/(slides|profile)(\/|$)/.test(path)) return '/';
  if (path === '/shop' || path.startsWith('/shop/') || path === '/home') return '/';
  return null;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const indexed = (env.INDEXED_HOSTS || '').split(',').map((h) => h.trim()).includes(url.hostname) || url.hostname === 'www.polylocal.eu';
    const response = await route(request, env, url, indexed, ctx);
    if (indexed || env.PORTAL_DEV === '1') ctx.waitUntil(countVisit(request, env, url, response.status).catch((e) => console.error('visit: not counted', e?.message)));
    if (indexed) return response;
    const out = new Response(response.body, response);
    out.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return out;
  },
  // Every morning: read the new payments from Stripe and the balances from Wise into the books (wrangler.jsonc, triggers).
  // Then what people searched on Google (worker/web.js).
  async scheduled(event, env, ctx) { ctx.waitUntil(forget(env.PORTAL).catch((e) => console.error('talent: not cleaned up', e?.message))); ctx.waitUntil(tidyLeads(env.PORTAL).catch((e) => console.error('leads: not cleaned up', e?.message))); ctx.waitUntil(syncBooks(env).catch((e) => console.error('books: not updated', e?.message)).then(() => syncWeb(env)).catch((e) => console.error('web: not updated', e?.message))); },
};

// Safari and iPhones play a video only if the server can send it in parts (Range requests). The files are under 1 MB.
async function part(request, asset) {
  const headers = new Headers(asset.headers); headers.set('accept-ranges', 'bytes');
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
  if (!m || (!m[1] && !m[2]) || request.method !== 'GET') return new Response(asset.body, { status: 200, headers });
  const all = await asset.arrayBuffer(), size = all.byteLength;
  const from = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2])), to = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (from > to || from >= size) { headers.set('content-range', `bytes */${size}`); headers.delete('content-length'); return new Response(null, { status: 416, headers }); }
  headers.set('content-range', `bytes ${from}-${to}/${size}`); headers.set('content-length', String(to - from + 1)); headers.delete('etag');
  return new Response(all.slice(from, to + 1), { status: 206, headers });
}

async function route(request, env, url, indexed, ctx) {
  const p = url.pathname;
  // www goes to the bare domain. Until 27 Dec 2026 it was the other way round, and browsers may remember that: a visitor who comes
  // straight back (the cookie says so) gets the page here, instead of being sent round in circles.
  if (url.hostname === 'www.polylocal.eu' && ['GET', 'HEAD'].includes(request.method) && !p.startsWith('/api/') && !/(?:^|;\s*)pl_www=1/.test(request.headers.get('cookie') || ''))
    return new Response(null, { status: 301, headers: { location: `https://polylocal.eu${p}${url.search}`, 'set-cookie': 'pl_www=1; Path=/; Max-Age=60; Secure; HttpOnly; SameSite=Lax', 'cache-control': 'no-store' } });
  // Once the site is live (LIVE = "1"), the test address sends visitors on. The API and unsubscribe links in sent emails keep working there.
  if (env.LIVE === '1' && url.hostname === 'new.polylocal.eu' && ['GET', 'HEAD'].includes(request.method) && !p.startsWith('/api/') && p !== '/unsubscribe') return Response.redirect(`https://polylocal.eu${p}${url.search}`, 301);
  if (p === '/robots.txt') {
    const body = indexed ? 'User-agent: *\nAllow: /\n\nSitemap: https://polylocal.eu/sitemap.xml\n' : 'User-agent: *\nDisallow: /\n';
    return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
  // Proves to Google Search Console that this website is ours. Keep it, or the connection stops.
  if (p === '/googleb40fbdb08e4d23fe.html') return new Response('google-site-verification: googleb40fbdb08e4d23fe.html', { headers: { 'content-type': 'text/html; charset=utf-8' } });
  if (p.startsWith('/api/poster/') && request.method === 'GET') return showPoster(env, url);
  if (p === '/api/events' && request.method === 'GET') return listEvents(env, url);
  if (p === '/api/here') { if (request.method === 'POST') ctx.waitUntil(sawPerson(request, env).catch(() => {})); return new Response(null, { status: 204 }); }
  if (p === '/api/stripe') return hook(request, env, ctx, url, send);
  if (p === '/api/ticket/state') return ticket(request, env, ctx, url, send);
  const form = { '/api/ticket': buy, '/api/audit': audit, '/api/reserve': reserve, '/api/training': training, '/api/contact': contact, '/api/freelance': freelance }[p];
  if (form || p === '/api/subscribe') {
    if (request.method !== 'POST') return json({ ok: false, error: 'Use POST' }, 405);
    try { return form ? await form(request, env, ctx, url, send) : await subscribe(request, env, url); }
    catch (e) { return json({ ok: false, error: 'Could not save. Please email contact@polylocal.eu.' }, 500); }
  }
  if (p.startsWith('/api/leads-agent/')) return leadsAgent(request, env, url);
  if (p.startsWith('/api/portal/')) return portalApi(request, env, ctx, url);
  if (p === '/unsubscribe') return guard(await unsubscribe(request, env, url));
  if (p === '/portal') return guard(await env.ASSETS.fetch(request));
  // Odoo served /zh_TW and /zh_TW/ alike; keep /zh_TW (and /zh_CN) working without the slash
  if (p === '/zh_TW' || p === '/zh_CN') return env.ASSETS.fetch(new Request(`${url.origin}${p}/`, request));

  // Events have their own pages; the address with ?event= was used before 28 Dec 2026. The empty frame is not a page.
  const link = /^((?:\/zh_(?:TW|CN))?\/events)$/.exec(p) && url.searchParams.get('event');
  if (link && /^[0-9a-f-]{36}$/.test(link)) return Response.redirect(`${url.origin}${p}/${link}`, 302);
  if (/\/events\/_page(\.html)?$/.test(p)) return Response.redirect(`${url.origin}${p.replace(/\/_page.*/, '')}`, 302);
  if (p === '/sitemap.xml') return sitemap(env, await env.ASSETS.fetch(request));
  const asset = await env.ASSETS.fetch(request);
  if (/^(?:\/zh_(?:TW|CN))?\/links$/.test(p) && asset.status === 200) return linksPage(env, url, asset);
  if (p.endsWith('.mp4') && asset.status === 200) return part(request, asset);
  if (asset.status !== 404) return asset;
  if (p.includes('/events/')) { const page = await eventPage(request, env, url); if (page) return page; }
  let words = p; try { words = decodeURIComponent(p); } catch {}
  if (p === '/en' || p.startsWith('/en/')) return Response.redirect(`${url.origin}${p.slice(3) || '/'}${url.search}`, 301);
  const said = (p.match(/^\/zh_(?:TW|CN)(?=\/)/) || [''])[0], old = p.slice(said.length).replace(/\/$/, '') || '/';
  // Old posts written in Chinese had an address without /zh_TW: send their readers to the Chinese page
  const zh = said || (/[\u4e00-\u9fff]/.test(words) || old === '/newsletter-taiwan' ? '/zh_TW' : ''), to = legacy(old === '/newsletter-taiwan' ? '/newsletter' : old);
  if (to) {
    const [path, spot] = to.split('#'), bare = path === '/portal' ? path : zh && path === '/' ? zh : zh + path; // the portal has one address for all languages
    return Response.redirect(`${url.origin}${bare}${url.search}${spot ? `#${spot}` : ''}`, 301);
  }
  return asset;
}
