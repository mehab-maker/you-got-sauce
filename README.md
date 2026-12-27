# You Got Sauce? — concept website

> Cause a snacc like you, deserves a snack like this.

A static concept/demo website for **You Got Sauce?** (SAUCE!), the GenZ fusion cafe in Rajeev Gandhi Nagar, Kota.
Built as a pitch demo: pure HTML, CSS and vanilla JS — **no backend, no build step, no framework**.

## Live demo

| Host | URL |
| --- | --- |
| Cloudflare Workers Static Assets (primary) | _see deploy output / `wrangler deployments list`_ |
| Vercel (kept as backup, do not delete) | https://you-got-sauce-five.vercel.app |

## Project structure

```
you-got-sauce/
├── public/                 # ← deployable static assets (Workers assets directory)
│   ├── index.html          # single-page site (meta robots noindex)
│   ├── _headers            # CSP, HSTS, nosniff, Referrer-Policy, Permissions-Policy, X-Robots-Tag
│   └── assets/
│       ├── css/            # fonts.css + styles.css
│       ├── fonts/          # self-hosted woff2 (Anton, Instrument Serif, DM Sans, Space Mono, Caveat)
│       ├── img/            # webp photography, traced SVG logo/favicon, OG cover
│       └── js/script.js    # nav, filters, dialog, lightbox, open/closed status (IST)
├── wrangler.jsonc          # Cloudflare Workers Static Assets config (no Worker script)
├── package.json            # wrangler devDependency + scripts (dev / preview / deploy)
├── vercel.json             # Vercel headers config (legacy backup deployment)
└── .vercel/                # local Vercel link (gitignored)
```

## Deploy — Cloudflare Workers Static Assets

Requirements: Node.js 20+.

```bash
npx wrangler login          # one-time browser OAuth
npx wrangler deploy         # uploads ./public as Workers Static Assets
```

Expected URL: `https://you-got-sauce.<your-subdomain>.workers.dev`

Local preview:

```bash
npx wrangler dev
```

### Config notes

- `assets.directory` is `./public`.
- `assets.not_found_handling: "single-page-application"` replaces the old Pages `_redirects`
  rule (`/* /index.html 200`); unknown paths return `index.html` with HTTP 200.
- Headers are applied from `public/_headers` (CSP allows the Google Maps embed frame and
  self-hosted fonts only; no inline styles or scripts).
- `X-Robots-Tag: noindex, nofollow` (header) and `<meta name="robots" content="noindex">`
  keep this demo out of search indexes.

## Vercel (backup)

The original Vercel project is intentionally left untouched:

```bash
npx vercel deploy --prod
```

## Content & credits

- Brand facts, menus, prices, links and reviews were collected from the cafe's public Google Maps,
  Swiggy, Zomato and Instagram pages (verified December 2026).
- Photos are public images used only for this pitch demo; replace with hi-res originals and the
  owners' permission before any public launch.
- The "SAUCE" block mark is a vector trace of the cafe's real tile-wall sign.
- Fonts are self-hosted under the SIL Open Font License.
