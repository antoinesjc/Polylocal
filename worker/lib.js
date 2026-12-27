// Shared by portal.js and news.js: ids, answers, input checks.
export const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/;
export const LANGS = ['en', 'tw', 'cn'];
export const now = () => Math.floor(Date.now() / 1000);
export const uid = () => crypto.randomUUID();
export const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
export const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
export const token = () => hex(crypto.getRandomValues(new Uint8Array(32)));
export const HEAD = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
export const reply = (body, status = 200, cookies = []) => {
  const h = new Headers(HEAD); cookies.forEach((c) => h.append('set-cookie', c));
  return new Response(JSON.stringify(body), { status, headers: h });
};
export class Refuse extends Error { constructor(code, status = 400) { super(code); this.code = code; this.status = status; } }

// ---------- input checks ----------
export const text = (v, max, need) => { const s = typeof v === 'string' ? v.replace(/\r/g, '').trim() : ''; if (need && !s) throw new Refuse('missing'); if (s.length > max) throw new Refuse('too_long'); return s; };
export const id = (v) => { if (typeof v !== 'string' || !/^[0-9a-f-]{36}$/.test(v)) throw new Refuse('invalid'); return v; };
export const one = (v, list) => { if (!list.includes(v)) throw new Refuse('invalid'); return v; };
export const date = (v) => { if (typeof v !== 'string' || !/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v)) throw new Refuse('bad_date'); return v; };
export const count = (v) => { const n = Number(v); if (!Number.isInteger(n) || n < 0 || n > 1e8) throw new Refuse('bad_number'); return n; };
export const link = (v) => { const s = text(v, 500); if (!s) return ''; let u; try { u = new URL(s); } catch { throw new Refuse('bad_link'); } if (u.protocol !== 'https:') throw new Refuse('bad_link'); return u.href; };
export const mail = (v) => { const s = text(v, 200, true).toLowerCase(); if (!EMAIL.test(s)) throw new Refuse('bad_email'); return s; };

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
