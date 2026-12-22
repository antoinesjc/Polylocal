# Polylocal

Code for [polylocal.eu](https://www.polylocal.eu).

| Folder | What it is |
| --- | --- |
| [`widgets/`](widgets/) | Bilingual (English and Traditional Chinese) widgets to embed in the Odoo site: the full homepage and the interactive corridor map |

Every widget switches language automatically with the site, so one embed serves both the English and the 繁體中文 pages.

## New website on Cloudflare (`/site`, `/worker`)

polylocal.eu rebuilt as a static site, served by a Cloudflare Worker (`wrangler.jsonc`).
Every push to `main` redeploys it through Workers Builds. It runs at https://new.polylocal.eu,
hidden from search engines (`X-Robots-Tag: noindex` and a blocking robots.txt on every host
except polylocal.eu), while polylocal.eu itself still runs on Odoo.

- Pages are rendered from the widgets: edit text in `widgets/src/*/i18n.js`, then run
  `npm run site` in `widgets/` and commit the updated `site/` folder.
- Menu, page titles and descriptions (SEO), privacy policy and form replies: `widgets/src/site/config.js`.
- Contact form and newsletter sign-ups are saved in the D1 database `polylocal-site`
  (tables `messages` and `subscribers`).
- Same addresses as on Odoo (`/zh_TW/...` for Chinese); old blog listing pages redirect to `/insight`.
- To switch over: add `polylocal.eu` and `www.polylocal.eu` to `routes` in `wrangler.jsonc`.
