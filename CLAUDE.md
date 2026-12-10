# CLAUDE.md — XO Smart Sphere website (production, v1)

This file is the brief and the rulebook for building the XO Smart Sphere marketing website.
Read it fully before writing code. When this file and the design reference disagree, **this file wins**
(section 6 lists every intentional change to the reference).

The owner (Mohamed) prefers explanations in Arabic. Code, commits and this file stay in English.

---

## 1. The company (single source of truth)

| Field | Value |
|---|---|
| Brand name | XO Smart Sphere |
| Full name (the "XO" expansion) | eXperience Orchestration Smart Sphere |
| Tagline | Transforming Spaces Through Intelligent Technology. |
| What they do | Smart home & building integration **across all of Egypt** (not Cairo only; Cairo is just the office location): supply, installation, user training and ongoing support |
| Who they serve | Homes, villas, offices, shops |
| Proof points | +50 clients · +10 engineers · +2 years of experience |
| Process | 1. Consultation → 2. Design → 3. Installation and support |
| Phone (calls **and** WhatsApp) | **+201021260910** — the reference design shows +201275494325; that number is WRONG, never use it |
| Email | support@xosmartsphere.com |
| Address | Mokattam - Street 9, Building 9116, Cairo, Egypt |
| Domain | xosmartsphere.com |
| Facebook | https://www.facebook.com/share/1A4X8VcDKd/ |
| Instagram | https://www.instagram.com/xosmartsphere |
| TikTok | https://www.tiktok.com/@xosmartsphere |
| LinkedIn | https://www.linkedin.com/company/xo-smart-sphere/ — public vanity URL (replaces the numeric /company/147082714/). Never use an `/admin/` link, visitors can't open it |
| Google Maps | https://maps.app.goo.gl/tEdBdbWxkrz3Hp6h7 (owner's listing "XO Smart Sphere", Mokattam, Cairo 11571) |

All of the above lives in **one file**: `src/config/site.ts`. No component may hard-code a phone number,
email, address, URL or stat. Changing the number must be a one-line edit.

### Services (8, in 3 groups)

| Group | Slug | Name |
|---|---|---|
| Comfort | `lighting-control` | Lighting Control |
| Comfort | `ac-control` | AC Control |
| Comfort | `shading-control` | Shading Control |
| Entertainment | `home-theater` | Home Theater |
| Entertainment | `sound-system` | Sound System |
| Security | `surveillance-camera` | Surveillance Camera |
| Security | `intrusion-alarm` | Intrusion Alarm |
| Security | `smart-lock` | Smart Lock |

Service data (slug, group, image, order) lives in `src/data/services.ts`; their text lives in the i18n message files.
The English copy for each service already exists in `design-reference/pages/*.html` — reuse it.

---

## 2. Decisions already made (do not re-open without the owner)

1. **Design reference is the source of truth for identity and structure**: `design-reference/` (extracted from the
   owner's `XO_Laptop.html`). Keep its pages, colors, fonts and content; improve usability where section 6 says so.
2. **Multi-page production website**, not a single landing page and **not an MVP or demo**. Everything ships at
   launch quality: complete content, both languages, fully responsive on laptop, tablet and phone
   (section 5a), tested and fast.
3. **Bilingual**: English is the default, Arabic is the second language with full RTL.
   Arabic register: **formal Modern Standard Arabic (فصحى رسمية)**.
4. **Light theme only** (owner decision, replacing the earlier light + dark plan): the site is white whatever the
   device setting. Dark sections stay where the design has them (footer, closing CTA, photo overlays). The dark tokens
   are kept inactive in `globals.css` (`:root[data-theme="dark"]`) in case dark mode is wanted later.
5. **Stack**: Next.js (App Router, TypeScript) + Tailwind CSS + Framer Motion. **No Vercel.** The owner hosts the
   site on his own VPS with his own domain. **Our scope ends at pushing the code to GitHub.** The owner deploys from
   there (section 3a).
6. **Intro screen**: the owner's original frame without the rings (owner removed them): logo, full name, progress bar, with the real
   logo image "drawn" in (X, then O) by an animated mask. **Never redraw the logo itself as SVG paths.**
   **Once per visit (session)**, ~2.5 s, skippable.
7. **Logo**: use the owner's artwork itself (`design-reference/images/logo-xo-original.jpg`), never a hand-drawn
   re-creation (the owner rejected the traced SVG: it lost the ribbon taper and shading). `pnpm logo`
   (`scripts/build-logo.mjs`) removes the white background and builds a light variant (exact colors) and a dark variant
   (navy lifted to blue), plus favicon, Apple icon and `public/logo.png`. Replace the JPG and re-run if the designer sends a new file.
8. **Booking form → email + Google Sheet + WhatsApp hand-off** via Google Apps Script. No database.
9. **Form rules**: name and phone required; Egyptian mobile validation; service auto-filled from the page the
   visitor came from; honeypot anti-spam; success state offers "Continue on WhatsApp".
10. **Analytics**: GA4 + Meta Pixel + lead source (UTM) saved with every lead.
11. **SEO + GEO** are first-class requirements (section 9).
12. **FAQ** section: Claude drafts it, the owner reviews before launch.
13. **Form submission uses a Next.js Route Handler, with no `api/` folder.** The handler lives at
    `src/app/lead/route.ts` (endpoint `POST /lead`). Don't create `src/app/api/` or `pages/api/`, and don't use a
    Server Action for the lead form.

---

## 3. Tech stack & conventions

- Next.js (latest stable, App Router), React Server Components by default; `"use client"` only where interaction needs it
  (intro, form, mobile menu, analytics events).
- TypeScript `strict`. Tailwind CSS with design tokens as CSS variables (section 5). Framer Motion only for the
  intro and for user-triggered transitions (menu open, form states).
- i18n: `next-intl` with locale-prefixed routes. Message files: `messages/en.json`, `messages/ar.json`.
- Validation: `zod` (shared between client and server).
- Fonts: `next/font` (self-hosted at build). Latin: **Space Grotesk** (headings) + **Inter** (body), matching the
  reference. Arabic: **IBM Plex Sans Arabic** (headings 600/700, body 400/500).
- Images: `next/image`, AVIF/WebP, explicit sizes, `priority` only on the LCP image of each page.
- No UI kit, no icon font. Inline SVG icons (the reference already contains the phone, pin, mail, WhatsApp,
  Facebook, Instagram SVGs — reuse them; add TikTok and LinkedIn in the same style).
- Package manager: `pnpm`. Scripts: `dev`, `build`, `start`, `lint`, `typecheck`.

## 3a. Hosting & delivery (VPS, GitHub)

- **Deliverable**: a GitHub repository with a clean `main` branch. Claude's job ends at the push; it doesn't set up the
  server, DNS, SSL or CI deploys.
- The app must run on any plain Node.js server, with no Vercel-only features:
  - `output: "standalone"` in `next.config` so the server only needs `node .next/standalone/server.js`
    (copy `public/` and `.next/static/` next to it, as in the Next.js standalone docs).
  - No Vercel Analytics, Speed Insights, Edge Config, KV or `@vercel/*` packages. Route Handlers and OG images
    run on the Node.js runtime.
  - Images use the built-in `next/image` optimizer on Node. `sharp` is a dependency.
  - Rate limiting for `POST /lead` is in-memory (the site runs as one process on one VPS). Keep it in its own helper
    so it can be swapped later.
- Repo must include:
  - `.env.example` listing every variable with a one-line comment: `GOOGLE_SCRIPT_URL`, `LEAD_SHARED_SECRET`,
    `NEXT_PUBLIC_SITE_URL` (https://xosmartsphere.com), `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID`,
    `NEXT_PUBLIC_GSC_VERIFICATION`, `NEXT_PUBLIC_BING_VERIFICATION`. Never commit a real `.env`.
  - `README.md` with: Node version (pin it in `.nvmrc` and `engines`), install, `pnpm build`, how to start the standalone
    server on a port, the env list, and a short note that the app should sit behind a reverse proxy (e.g. Nginx)
    that handles HTTPS and forwards `X-Forwarded-For` (the rate limiter reads the client IP from it).
  - `.gitignore` covering `.env*` (except `.env.example`), `.next/`, `node_modules/`.
- All absolute URLs (canonical, sitemap, OG, JSON-LD, `llms.txt`) come from `NEXT_PUBLIC_SITE_URL`, never hard-coded.
- Commits: small and descriptive, in English.

### Suggested structure

```
src/
  app/
    [locale]/
      layout.tsx            # html lang/dir, fonts, header, footer, WhatsApp button, intro, JSON-LD (org)
      page.tsx              # Home
      about/page.tsx
      services/page.tsx
      services/[slug]/page.tsx   # generateStaticParams for 8 slugs × 2 locales
      contact/page.tsx
      privacy/page.tsx
    lead/route.ts           # Route Handler, POST /lead: validate → forward to Apps Script (no api/ folder)
    sitemap.ts
    robots.ts
    opengraph-image.tsx     # + per-route OG images via next/og
  components/               # Header, Footer, Intro, LogoMark, ServiceGrid, Stats, Process, Faq, LeadForm, WhatsAppFab …
  config/site.ts            # section 1 facts
  data/services.ts
  lib/ (analytics.ts, utm.ts, phone.ts, seo.ts, jsonld.ts)
messages/en.json, messages/ar.json
public/llms.txt
apps-script/Code.gs         # Google Apps Script source, kept in the repo for reference
design-reference/           # read-only reference, never imported by the app
```

---

## 4. Routes & pages

Every route exists in both locales: `/en/...` and `/ar/...`. `/` redirects to `/en` (or `/ar` if the browser's
`Accept-Language` prefers Arabic). Slugs stay English in both locales.

| Route | Content (from the reference unless noted) |
|---|---|
| `/[locale]` Home | Hero: headline "Smart living, designed around you." + intro paragraph + "Book a consultation"; 2×2 photo tiles Homes/Villas/Offices/Shops. Services grouped (Comfort / Entertainment / Security). Stats row. **Process (3 steps)** — new on Home. **FAQ (6 questions)** — new. Closing CTA "Ready to transform your space?" with background photo. |
| `/[locale]/about` | Hero with tagline, "Our story", "Why choose us?" (4 points) + photo. (Stats and the 3 steps live on Home only; the owner removed the repetition.) Add the full-name explanation (eXperience Orchestration Smart Sphere). |
| `/[locale]/services` | All 8 services, grouped into the 3 groups, each linking to its page. |
| `/[locale]/services/[slug]` | Breadcrumb, title, lead paragraph, 2 paragraphs, photo, "Request this service" → `/contact?service=<slug>`. **3 FAQ** — new. Links to the 2 sibling services in the same group. |
| `/[locale]/contact` | Lead form + contact details (call, WhatsApp, email, address, "Open in Google Maps"). Line: "Homes, villas, offices and shops across Egypt." |
| `/[locale]/privacy` | Short plain-language notice: what the form collects, why, where it is stored, how to ask for deletion (support@). New. Owner reviews. |

Global on every page:
- **Header**: logo mark + "XO Smart Sphere" wordmark, nav (Home, About us, Services, Contact us), language switch
  (shows "العربية" / "English", keeps the same page), and a primary **"Book a consultation"** button (new).
  Mobile: compact header with the button + a menu button opening a full-screen menu.
- **Floating WhatsApp button** (bottom corner — right in LTR, left in RTL) on every page. Opens
  `https://wa.me/201021260910?text=<prefilled, locale-aware greeting>`. Replaces the reference's side stack of
  three social bubbles.
- **Footer**: brand + tagline, call, address (linked to Maps), email, socials (Facebook, Instagram, TikTok, LinkedIn),
  privacy link, ©year.

---

## 5. Visual system

### Color tokens (CSS variables; Tailwind maps to them)

Light values are taken from the reference and are the only ones in use. Dark values are kept for a possible future
dark mode (inactive; see section 2, decision 4).

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#FFFFFF` | `#050B33` | page background |
| `--bg-alt` | `#F2F7FF` | `#0A1442` | alternating sections |
| `--surface` | `#FFFFFF` | `#0E1A52` | cards, inputs |
| `--border` | `#DCE6F7` | `#1E2C6B` | dividers, card borders |
| `--input-border` | `#C5D4F0` | `#2B3C80` | form fields |
| `--text` | `#0A1A4F` | `#EAF1FF` | headings, body strong |
| `--text-muted` | `#33406B` | `#A9B8E3` | paragraphs |
| `--primary` | `#0B6CFF` | `#3D8BFF` | links, focus ring, accents |
| `--primary-bg` | `#0B6CFF` | `#0B6CFF` | primary button fill (white text) |
| `--accent` | `#19C3F5` | `#19C3F5` | small highlights, icon strokes, logo gradient end |
| `--deep` | `#050B33` | `#020619` | footer, closing CTA, image overlays |

Rules: blue is for action and meaning, not decoration. No gradient washes on backgrounds; the gradient belongs to
the logo (navy → `#0B6CFF` → `#19C3F5`). Photos get the reference's bottom overlay
`linear-gradient(180deg, rgba(5,11,51,0) 55%, rgba(5,11,51,.78))` only where text sits on them.

### Type

- Headings: Space Grotesk 700 (EN) / IBM Plex Sans Arabic 700 (AR). Body: Inter 400/600 (EN) / IBM Plex Sans Arabic 400/500 (AR).
- Scale (laptop → phone), fluid with `clamp()` between them: h1 64→36px, lh 1.05 (Arabic 1.25); h2 40→28px;
  h3 22→19px; body 18→16px, lh 1.6 (Arabic lh 1.8). Never smaller than 16px for body text or form inputs.
- Line length ≤ 70ch for paragraphs. Sentence case everywhere. **No** all-caps labels, **no** eyebrow labels above
  headings, **no** "→" appended to links or buttons, **no** single highlighted word inside a headline.

### Shape & layout

- Radii from the reference: buttons pill (999px), photo tiles 24px, cards 20px, big CTA block 32px, inputs 12px.
- Max content width 1440px. Side padding: laptop 64px, tablet 40px, phone 20px. Section spacing: laptop 96px,
  tablet 72px, phone 56px (vertical).
- Left-aligned content (right-aligned in RTL). Center only the closing CTA block and the intro screen.
- Use logical CSS properties (`ms-`, `me-`, `ps-`, `pe-`, `start`, `end`) so RTL works without overrides.
  Mirror directional icons in RTL; never mirror the logo, numbers or media controls.

### Motion

- **The intro is the one bold motion moment.** Everything else is quiet.
- Allowed elsewhere: user-triggered feedback only (menu open/close, accordion, form sending/success/error).
- Signature moment (owner asked for "the best animation"; chosen with the frontend-design skill): on Home, the four
  hero photos start dim and switch on one after another like smart lights, once, right after the intro (CSS
  `.lights-on` in `globals.css`, filter only so LCP is unaffected). Also: smooth FAQ open/close, success check pop.
- Not allowed: auto-rotating carousels, fade-and-slide-up on every section, hover animation on every card.
- `prefers-reduced-motion: reduce` → no intro, no transitions beyond simple opacity.

## 5a. Responsive design: laptop, tablet, phone (launch blocker)

Design **phone-first** in CSS, then add layout at the larger breakpoints. Every page must look like it was designed for
each device, not merely squeezed. Arabic (RTL) is checked at every size, because Arabic text runs longer and wraps differently.

### Breakpoints (Tailwind, customised)

| Name | Width | Devices it targets |
|---|---|---|
| phone (base) | 320–767px | Android phones (360), iPhone SE (375), iPhone 15 (393), large phones (430) |
| `md` tablet | 768–1023px | iPad portrait (768, 820), small tablets, phones in landscape near 800+ |
| `lg` laptop | 1024–1439px | iPad landscape (1180), laptops 1280 / 1366 |
| `2xl` large | ≥ 1440px | 1440 / 1920 screens: content stops at 1440px max width and centres |

### Per-component behaviour

| Component | Phone | Tablet | Laptop |
|---|---|---|---|
| Header | Logo + wordmark, "Book a consultation" button (short label "Book" under 380px), menu button. Full-screen menu: nav, language switch, call + WhatsApp buttons | Same pattern as phone (full nav + Arabic doesn't fit reliably) | Full inline nav, language switch, CTA button |
| Intro | Logo ~45vw, full name wraps to 2 lines, centred; uses `100dvh` | Logo ~30vw | Logo ~360px |
| Home hero | Text first, then 2×2 tiles (square crops) | Text full width, then 2×2 tiles (4:3) | Two columns 50/50, text left (right in RTL) |
| Service groups | Group heading + 1 column of cards (image on top, 16:10) | 2 columns | 3 columns (Entertainment's 2 cards stay card-sized, left-aligned, not stretched) |
| Stats row | 3 items in one row, compact, smaller numbers | One row | One row |
| Process (3 steps) | Vertical list, numbered, connector line | Vertical or 3 columns if each step fits ≥ 220px | 3 columns |
| FAQ | Full-width accordion, tap targets ≥ 48px | Max width 760px | Max width 760px |
| Closing CTA | Stacked, full-width buttons | Centred, inline buttons | Centred, inline buttons |
| Service page | Breadcrumb, title, image (16:10), text, full-width "Request this service", FAQ, sibling links as 1 column | Image above text (16:9), siblings in 2 columns | Two columns: text + image; siblings in 2 columns |
| About | Single column; "Why choose us" 1 column, photo after | "Why choose us" 2×2, photo full width | Text + photo side by side |
| Contact | Form first, contact details below | Form full width, details below in 2 columns | Two columns: form (7/12) + details (5/12) |
| Footer | Single column, socials row | 2 columns | 4 columns |
| WhatsApp button | 56px, 16px from the edge + `env(safe-area-inset-bottom)`; hidden while the menu is open; must never cover the form submit button | 60px | 60px |

### Rules

- No horizontal scroll at any width down to **320px**, in both languages. Long words/URLs/emails use `overflow-wrap: anywhere`.
- Layout with CSS grid/flex and logical properties; no fixed pixel widths on text containers.
- Touch first: all targets ≥ 44×44px with ≥ 8px spacing. Hover effects only inside `@media (hover: hover)`;
  nothing is reachable only by hover.
- Use `svh`/`dvh` instead of `vh` for full-height areas (mobile browser bars). Don't lock any section to 100vh except the intro.
- Form on phone: inputs 16px+ (prevents iOS zoom), `inputmode="tel"` on phone, correct `autocomplete`, submit button full width,
  the keyboard must not hide the focused field or the error message.
- Images: `next/image` with a correct `sizes` per breakpoint (e.g. `(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw`)
  and per-breakpoint crops (`object-position`) so faces/devices stay in frame.
- Landscape phones: menu and intro scroll if taller than the screen; nothing gets clipped.
- Respect `prefers-reduced-motion` at every size.

### Test matrix (every page, before launch)

Viewports: 360×800, 375×667, 393×852, 430×932 (phones) · 667×375 (phone landscape) · 768×1024, 820×1180 (tablet portrait) ·
1180×820 (tablet landscape) · 1280×800, 1366×768, 1440×900, 1920×1080 (laptop/desktop).
Each in **EN + AR**. Add Playwright screenshot tests for Home, one service page and Contact at
360, 768, 1024 and 1440 in both locales so layout regressions are caught automatically. Also check on at least one
real iPhone (Safari) and one real Android phone (Chrome).

---

## 6. Intentional changes vs. the design reference

| Reference | Build instead | Why |
|---|---|---|
| Phone +201275494325 everywhere | +201021260910 from `site.ts` | Owner confirmed the correct number |
| Services carousel auto-rotating every 3.5 s, 3 of 8 visible | Static grid of all 8, grouped Comfort / Entertainment / Security | Users can read at their own pace and see everything at once |
| "View details →" on each card | Whole card is the link; text "View details" (no arrow) | Removes template tell; bigger hit area |
| 3 identical stat boxes | One quiet stats row with a short line ("From consultation to installation and support") | Less card clutter |
| Side stack: WhatsApp, Facebook, Instagram bubbles | Single floating WhatsApp button; socials in footer | Fastest contact path, no accidental exits |
| No TikTok / LinkedIn | Added in footer | Owner's channels |
| Light only | Light only (dark mode was built, then turned off by the owner) | Owner decision: consistent brand, logo made for white |
| English only (button "العربية" was inert) | Full Arabic RTL version | Owner decision |
| Static intro frame with progress bar | Same frame; the logo is drawn in (mask reveal of the real artwork), progress fills, once per session | Owner decision |
| No FAQ, no privacy page, no header CTA | Added | SEO/GEO, trust, faster booking |
| Logo as white-background PNG | Owner's logo with transparent background; solid white variant in the navy footer, dark variant on OG images | Works on white and on the navy footer |

---

## 7. Intro animation spec

- Client component rendered as a full-screen overlay **on top of server-rendered page content** (the page HTML must
  be complete without JS — crawlers and AI engines must never see only the intro).
- Show only if `sessionStorage['xo-intro-seen']` is not set; set it when the intro starts. To avoid a flash for
  returning-in-session visitors, a tiny inline script in `<head>` sets `data-intro="skip"` on `<html>` before paint.
- Timeline (~2.5 s total):
  1. 0–1.2 s: the real logo image (`logo-xo-light`) is revealed by wide mask strokes along its ribbons, X then O
     (`LOGO_PATHS` in `logo-paths.ts`; at stroke 120 they cover 100% of the mark and the X never uncovers the O).
     No rings around it (owner's decision). Background `--bg-alt`. Never redraw the logo as SVG paths.
  2. 1.0–1.8 s: "eXperience Orchestration Smart Sphere" appears (EN on both locales — it is the brand name);
     in Arabic locale add the tagline in Arabic beneath. A thin progress bar (gradient `#0B6CFF` → `#19C3F5`)
     fills from 0.2 s to 1.8 s (right to left in RTL).
  3. 1.8–2.5 s: overlay fades out, page is revealed.
- Skip: any click, tap, key press, or a visible "Skip" button (keyboard-focusable, labelled). Focus moves to `<main>` after.
- Theme-aware: background `--bg`, logo variant per theme.
- Reduced motion: never shown.

---

## 8. Lead form & pipeline

### Fields

| Field | Required | Notes |
|---|---|---|
| Name | yes | 2–80 chars. Placeholder "Your name" |
| Phone | yes | Egyptian mobile. Accept `01XXXXXXXXX`, `+201XXXXXXXXX`, `00201…`, spaces/dashes. Valid prefix 010/011/012/015. Normalize to `+201XXXXXXXXX`. Placeholder "Your phone number" |
| Type of unit | no | **Free text** (owner's choice). Placeholder "Home, villa, office or shop" |
| Message | no | ≤ 1000 chars. Placeholder "How can we help?" |
| service | hidden | From `?service=<slug>`; if present, show a small removable chip "About: Smart Lock" above the form |
| company | hidden honeypot | Visually hidden, `tabindex=-1`, `autocomplete=off`. If filled → pretend success, drop the lead |
| meta | hidden | locale, page URL, referrer, `utm_source/medium/campaign/content/term`, `gclid`, `fbclid` (captured on first landing into `sessionStorage`), timestamp |

Arabic labels/placeholders in formal MSA. Error messages say what is wrong and how to fix it
("Enter an Egyptian mobile number, for example 01012345678"). Errors don't apologize.

### Flow

1. Client validates with the shared zod schema → `fetch('/lead', { method: 'POST' })` with a JSON body.
   The `/lead` path is outside the `[locale]` segment, so **exclude it from the next-intl middleware matcher**.
   Otherwise the middleware redirects it to `/en/lead` and the POST fails. The handler exports only `POST`, so
   `GET /lead` returns 405. It is not a page, so leave it out of the sitemap and add `Disallow: /lead` to robots.
2. The Route Handler re-validates, checks honeypot, applies a simple rate limit (per IP, e.g. 5 / 10 min), then forwards
   JSON to the Google Apps Script web app with a shared secret header/field.
   Env: `GOOGLE_SCRIPT_URL`, `LEAD_SHARED_SECRET` (server only; never `NEXT_PUBLIC_`).
3. Apps Script (`apps-script/Code.gs`): verify secret → append row to the "Leads" sheet
   (timestamp Africa/Cairo, name, phone, unit type, message, service, locale, page, referrer, UTM fields, status="New")
   → send email to support@xosmartsphere.com with subject `New consultation request — <name> — <service|General>`.
4. Success state (replaces the form, announced via `aria-live`): "Consultation request sent. Our team will call you
   soon." + button **"Continue on WhatsApp"** → `wa.me/201021260910?text=` prefilled with name, unit type and service.
5. Failure state: keep the user's input, show "We couldn't send your request. Try again, or message us on WhatsApp."
   with WhatsApp + call buttons. Never lose a lead silently.

CTA naming stays consistent: button "Book a consultation" (header/hero), form submit "Send request",
service page "Request this service".

---

## 9. SEO & GEO (Generative Engine Optimization)

### Technical SEO

- All pages statically generated (SSG) with complete HTML content; no content that only exists after JS.
- `<html lang="en" dir="ltr">` / `<html lang="ar" dir="rtl">`.
- Per page and per locale: unique `<title>` (template `"%s | XO Smart Sphere"`; e.g. "Lighting Control Installation in Egypt"),
  meta description ≤ 155 chars, canonical URL, `hreflang` alternates (`en`, `ar`, `x-default` → `/en`).
- Open Graph + Twitter cards; OG images generated with `next/og` (brand colors, page title, logo).
- `sitemap.ts`: every route × locale with `alternates.languages`. `robots.ts`: allow all, sitemap URL, and explicitly
  allow AI crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended, Bingbot, Applebot).
- One `h1` per page, logical heading order, descriptive alt text on every photo (EN and AR), descriptive link text.
- Search Console / Bing verification via env (`NEXT_PUBLIC_GSC_VERIFICATION`, `NEXT_PUBLIC_BING_VERIFICATION`).
- Performance budget (mobile, Lighthouse): Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO = 100.
  LCP < 2.5 s, CLS < 0.1, INP < 200 ms.

### Structured data (JSON-LD, built in `lib/jsonld.ts`)

- Site-wide: `Organization` + `HomeAndConstructionBusiness` (LocalBusiness subtype) with name, alternateName
  ("eXperience Orchestration Smart Sphere"), slogan, url, logo, telephone, email, address (PostalAddress, Mokattam, Cairo, EG),
  areaServed (Egypt — the whole country, not a single city), `sameAs` (socials), `knowsAbout` (the 8 services), founding info only if the owner confirms it.
- Each service page: `Service` (name, description, serviceType, provider → organization @id, areaServed) + `BreadcrumbList`.
- FAQ blocks: `FAQPage`.
- **Never** invent ratings, reviews, prices or awards in schema or copy.

### GEO (being cited by ChatGPT, Claude, Perplexity, Google AI Overviews)

- Write plain, self-contained factual sentences an AI can quote: who XO Smart Sphere is, where it is, what it installs,
  for whom, how the process works. Put one such summary paragraph near the top of Home and About.
- Name, address and phone (NAP) written **identically** everywhere: site, schema, footer, Google Business Profile, socials.
- FAQ answers lead with the direct answer in the first sentence, then detail (2–4 sentences).
- `public/llms.txt`: short Markdown summary (company facts, services with links to each page, contact) in English,
  with an Arabic section.
- Keep pages light and server-rendered so AI crawlers (which often don't run JS) read everything.

### FAQ drafts

Claude drafts: 6 general questions (Home) + 3 per service. Store them in the message files with a marker
(`"_status": "draft"`) and list them in `docs/faq-review.md` for the owner. **Do not state prices, timelines,
warranty terms, brands or compatibility claims** unless the owner has confirmed them — phrase as "we'll confirm after
the consultation" instead. Launch blocker until reviewed. No brands section anywhere on the site (owner decision).

---

## 10. Analytics

- GA4 (`NEXT_PUBLIC_GA_ID`) and Meta Pixel (`NEXT_PUBLIC_META_PIXEL_ID`), loaded with `next/script` after interactive,
  and **only if the env var is set** (site works with them empty).
- Events (helper in `lib/analytics.ts`, fire to both):
  - form success → GA4 `generate_lead` / Pixel `Lead` (params: service, unit type present, locale)
  - WhatsApp click (any) → GA4 `whatsapp_click` / Pixel `Contact`
  - phone click → GA4 `call_click` / Pixel `Contact`
- UTM/click IDs captured on landing and sent with the lead (section 8).
- No cookie banner at launch; privacy page explains analytics. Revisit if ads expand beyond Egypt.

---

## 11. Writing rules (EN + AR)

- Write for the customer: plain verbs, sentence case, specific over clever. Describe what the system does for the
  person ("Turn off every light with one tap when you leave"), not marketing adjectives.
- Same action = same words through the flow (Book a consultation → Send request → Consultation request sent).
- Arabic: formal MSA, natural not word-for-word. First mention of a service: Arabic name + English in parentheses,
  e.g. «التحكم في الإضاءة (Lighting Control)». Use Western digits (0–9) in both languages for numbers and phone.
- Brand name "XO Smart Sphere" and "eXperience Orchestration Smart Sphere" are never translated.
- Owner reviews all Arabic copy before launch.

---

## 12. Accessibility & quality floor

- Responsive behaviour is specified in section 5a and is a launch blocker, not polish.
- Visible focus ring (`--primary`, 2px, offset 2px). Skip-to-content link. All interactive targets ≥ 44px.
- Form: real `<label>`s, `aria-invalid`, `aria-describedby` for errors, errors announced, input types
  `tel`/`text`, `autocomplete` (`name`, `tel`).
- Color contrast AA. Don't convey meaning with color alone.
- No layout shift from fonts or images.

---

## 13. Assets in `design-reference/`

- `pages/*.html` — the 13 reference screens (Intro, Home, About, Services, Contact, 8 service pages). Open them in a
  browser to compare. Markup uses a proprietary component runtime — **read for layout and copy, never copy-paste**.
- `images/` — photos used by the design, already named by purpose (`service-*.jpg`, `segment-*.jpg`,
  `cta-background.jpg`, `about-control-tablet.jpg`) + logo files + `intro-first-frame.jpg`.
  These are placeholders; the owner has real project photos to swap in. Copy what you use into `public/images/`
  (optimized), keep names.
- `fonts/` — Inter and Space Grotesk Latin subsets from the design (prefer `next/font` instead).
- `logo-xo-original.jpg` / `logo-xo-1024.png` have a white, non-transparent background: never use them directly; run
  `pnpm logo` to build the transparent light/dark versions.

---

## 14. Open items (owner)

- [x] LinkedIn company page URL (done: https://www.linkedin.com/company/xo-smart-sphere/)
- [x] Google Maps pin link for the Mokattam office (done: https://maps.app.goo.gl/tEdBdbWxkrz3Hp6h7)
- [ ] Real project photos to replace placeholders (a "Projects" gallery page follows in v2, once the photos are collected)
- [ ] Vector logo from the designer (optional; the logo is built from the owner's JPG)
- [ ] GA4 and Meta Pixel IDs
- [ ] Google Sheet + Apps Script deployment (web app URL + shared secret into the VPS `.env`)
- [ ] VPS deploy from GitHub: Node, process manager, reverse proxy + HTTPS, DNS for xosmartsphere.com → VPS IP
      (owner's side, outside the code scope)
- [ ] Review FAQ drafts, Arabic copy and the privacy notice
- [ ] Create/verify Google Business Profile with the exact NAP from section 1

---

## 15. Definition of done (v1 launch)

- All routes in section 4 work in `/en` and `/ar` and pass the full device matrix in section 5a
  (laptop, tablet, phone, both orientations where listed) with no horizontal scroll, overlap or cut-off text.
- Form delivers a row to the Sheet and an email to support@, and the WhatsApp hand-off text is correct — tested end to end.
- No occurrence of `+201275494325` in the repo (`grep` it).
- `pnpm build` produces a standalone build that starts with `node .next/standalone/server.js` and serves the site.
  No `@vercel/*` packages are installed.
- Code is pushed to the GitHub repo with `.env.example` and `README.md`, and no secrets are committed.
- No `api/` folder anywhere in `src/app`. `POST /lead` works, and `/lead` isn't redirected to a locale.
- `pnpm lint && pnpm typecheck && pnpm build` pass with no warnings that matter.
- Lighthouse budgets in section 9 met on Home, one service page and Contact, in both the mobile and desktop runs.
- JSON-LD validates (Rich Results Test / schema.org validator); sitemap and robots reachable; `llms.txt` served.
- Intro: shows once per session, skippable, absent with reduced motion, page content present in raw HTML.
