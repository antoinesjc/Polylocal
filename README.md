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

### Marketing-agency version (from December 2026)

The new site has three languages: English (`/`), 繁體中文 (`/zh_TW`) and 简体中文 (`/zh_CN`).
The homepage and the privacy policy are done; the other pages still use the widgets above.

- Text: `widgets/src/site/agency-text.js`. Layout: `agency-home.js`, `agency.css`, `agency-chrome.css`.
- These files are separate from `widgets/src/home/`, which the Odoo site still loads from GitHub Pages.
- To move another page over, add its path to `AGENCY_PATHS` in `widgets/scripts/build-site.mjs`.
- Homepage map: `node scripts/build-dot-map.mjs` in `widgets/` regenerates `src/site/dot-map.js`. It is drawn in dots, with no country borders.
- Homepage photos: the `PHOTOS` list at the top of `agency-home.js`.
