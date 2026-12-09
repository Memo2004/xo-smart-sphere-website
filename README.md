# XO Smart Sphere website

Marketing website for XO Smart Sphere (smart home and building integration across Egypt).
Next.js (App Router, TypeScript), Tailwind CSS, next-intl (English + Arabic RTL), Framer Motion (intro only).
It runs on any plain Node.js server; no Vercel features are used.

## Requirements

- Node.js **26** (see `.nvmrc` and `engines` in `package.json`)
- pnpm (`npm install -g pnpm`)

## Install and run locally

```bash
pnpm install
cp .env.example .env.local   # then fill in the values
pnpm dev                     # http://localhost:3000
```

## Build for production

```bash
pnpm build
```

`pnpm build` runs `next build` with `output: "standalone"` and then copies `public/` and `.next/static/`
into `.next/standalone/`, so that folder is a self-contained server.

## Start the server on the VPS

```bash
PORT=3000 HOSTNAME=127.0.0.1 node .next/standalone/server.js
# or simply: PORT=3000 pnpm start
```

Keep it running with a process manager (for example systemd or pm2), and put it behind a reverse proxy
such as **Nginx** that:

- handles HTTPS for `xosmartsphere.com`, and
- forwards the real client IP in `X-Forwarded-For` (the rate limiter on `POST /lead` reads it):

```nginx
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

The site runs as **one** Node process. The lead rate limit is kept in memory (`src/lib/rate-limit.ts`);
if you ever run several processes, replace that helper with a shared store.

## Environment variables

Set them in `.env.local` (or `.env.production`) next to the app before `pnpm build`, because
`NEXT_PUBLIC_*` values are built into the pages. Never commit a real `.env` file.

| Variable | Used for |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public base URL (`https://xosmartsphere.com`). Canonical URLs, sitemap, OG, JSON-LD, `llms.txt` |
| `GOOGLE_SCRIPT_URL` | Google Apps Script web app URL that receives leads (server only) |
| `LEAD_SHARED_SECRET` | Shared secret checked by the Apps Script (server only) |
| `NEXT_PUBLIC_GA_ID` | GA4 measurement ID. Empty = GA4 off |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta Pixel ID. Empty = Pixel off |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Google Search Console verification token |
| `NEXT_PUBLIC_BING_VERIFICATION` | Bing Webmaster Tools verification token |

## Lead form pipeline

Browser → `POST /lead` (`src/app/lead/route.ts`: validation, honeypot, rate limit) → Google Apps Script
(`apps-script/Code.gs`: adds a row to the "Leads" sheet and emails support@xosmartsphere.com).
Setup steps are at the top of `apps-script/Code.gs`.

## Where things live

| What | Where |
|---|---|
| Company facts (phone, email, address, socials, stats) | `src/config/site.ts`: change them only here |
| Services (slug, group, image) | `src/data/services.ts` |
| All text, English and Arabic | `messages/en.json`, `messages/ar.json` |
| Photos | `public/images/` (from `design-reference/images/` via `pnpm images`) |
| Logo (provisional SVG) | `src/components/logo-paths.ts` |

To replace a photo, put the new file in `design-reference/images/` with the same name and run `pnpm images`.
To replace the logo, overwrite `design-reference/images/logo-xo-original.jpg` (white background) and run `pnpm logo`.
It regenerates the light/dark logo images, the favicon, the Apple icon and `public/logo.png`.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm build
pnpm test          # Playwright: layout, RTL, lead endpoint, SEO files (builds must exist; see playwright.config.ts)
```
