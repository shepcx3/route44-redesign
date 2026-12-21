# Route44 — website

The website for **Route44 Productions Inc.**, the agency production house in
Bradford (Toronto area), North Vancouver and Pompano Beach (Fort Lauderdale
area): experiential production, fabrication, print, vehicles, installation,
logistics and rentals.

Its job is to turn visitors into qualified project inquiries. The concept is
*industrial precision meets creative ambition*: a carbon, paper and signal
orange palette, condensed type drawn from highway signage, and details taken
from production drawings, shipping labels, road markings and technical
manuals.

> **Status:** built and tested; not deployed to production. A static preview
> is published to GitHub Pages from `main` (see below). The checks run so far
> (build, types, lint, the end-to-end suite, an axe sweep and Lighthouse
> scores) are recorded in [`docs/QA.md`](docs/QA.md), with what is still
> unverified. Before launch, see [`docs/APPROVALS.md`](docs/APPROVALS.md)
> (business sign-offs) and [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)
> (hosting, email, domain).

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict) |
| Styling | Tailwind CSS 4, design tokens in `app/globals.css` |
| Motion | GSAP + ScrollTrigger (production sequence only, loaded on demand), Lenis smooth scroll (fine pointers only), CSS scroll-driven animations, React `<ViewTransition>` |
| Forms | React Hook Form + Zod (one schema on client and server), Resend for delivery |
| Icons | Lucide |
| Map | d3-geo + Natural Earth, pre-projected at build time into static SVG |
| Testing | Playwright, axe-core |

Pages are server-rendered and prerendered at build time. Client JavaScript
is limited to small islands: header, menu, hero montage, marquee toggle,
services preview, production sequence, count-up, carousels, map
highlighting, filters, lightbox, inquiry form, and the motion helpers in
`components/motion/`. Three.js was considered and not used: nothing in the
design needs real-time 3D, and the weight isn't justified.

## Getting started

Requires Node.js 20.9 or later (22 recommended) and npm.

```bash
npm ci
cp .env.example .env.local   # optional: the site runs without any variables
npm run dev                  # http://localhost:3000
```

Without `RESEND_API_KEY`, the inquiry form works up to delivery, then says
honestly that online sending is unavailable and offers the email address.
To try the whole flow without sending email, set
`CONTACT_DELIVERY_MODE=mock` in `.env.local`.

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint (flat config, `eslint-config-next`) |
| `npm run typecheck` | Generates route types, then `tsc --noEmit` |
| `npm test` | Playwright end-to-end suite (desktop + mobile). Builds must exist: run `npm run build` first. Starts `next start` on port 3210 with mocked email delivery |
| `npm run check` | lint + typecheck + build + test |
| `npm run assets:optimize` | Normalize source photos (see `docs/CONTENT.md`) |
| `npm run map:generate` | Regenerate the North America map from Natural Earth data |

GitHub Actions (`.github/workflows/ci.yml`) runs lint, typecheck, build and
the end-to-end suite on every push to `main` and on every pull request.
`.github/workflows/pages.yml` publishes a static preview to GitHub Pages on
every push to `main` (it needs Settings → Pages → Source: GitHub Actions; see
`docs/DEPLOYMENT.md`).

To run the tests against a deployed preview instead:
`PLAYWRIGHT_BASE_URL=https://… npm test` (the contact API tests then skip
themselves). In sandboxes with a pre-installed Chromium, set
`PLAYWRIGHT_CHROMIUM_EXECUTABLE`.

## Project structure

```
app/                 Routes (App Router), metadata, sitemap, robots, share images
  api/contact/       Inquiry endpoint: validation, spam screening, rate limit, Resend
  styles/            Page-level CSS imported by globals.css
components/
  layout/            Header, mobile menu, footer, intro
  home/              Homepage sections
  work/ services/ rentals/ contact/ about/   Page components
  sections/          Shared sections (final call to action)
  motion/            Reveal observer, smooth scroll, cursor, magnetic buttons
  ui/                Buttons, labels, page intro, media frame, breadcrumbs…
content/             All copy and data, typed (the CMS-ready content layer)
assets/              Optimized photography, logos, team portraits, fonts for share images
config/redirects.ts  Legacy route44.ca URL → new URL map
lib/                 Routes, metadata, schema.org builders, contact pipeline, fonts
scripts/             Image optimizer, icon and map generators
tests/e2e/           Playwright specs
docs/                Design system, content editing, SEO, redirects, approvals, deployment
```

## How it behaves

- **Indexing is off by default.** Every response carries
  `X-Robots-Tag: noindex, nofollow` and `robots.txt` disallows everything,
  unless `SITE_INDEXING=enabled`. Set that only on the production domain at
  launch, so previews and staging never get indexed.
- **Redirects.** 24 rules send every known route44.ca URL to its new home
  in one 308 hop (`docs/REDIRECTS.md`).
- **Reduced motion.** With `prefers-reduced-motion`, smooth scrolling,
  autoplay, the logo marquee, count-ups, parallax, the pinned horizontal
  sequence and page-transition animations are off, and the intro shrinks to
  a short fade. With reduced motion or without JavaScript, all content is
  visible immediately.
- **Weak devices and touch.** Smooth scroll, the custom cursor, magnetic
  buttons and the horizontal sequence need a fine pointer, and the sequence
  also needs a large enough viewport. GSAP is only downloaded when that
  layout applies. Devices with Save-Data on, ≤ 2 GB of memory or ≤ 2 CPU cores
  get a lite mode (`html.lite`, set before first paint): no smooth scroll,
  custom cursor, magnetic buttons, parallax, grain or pinned sequence. Touch
  devices get native scrolling and touch-first layouts, with no hover-only
  content.
- **Inquiry form.** The browser and the server validate with the same Zod
  schema. Spam protection uses a honeypot and a minimum fill time, and
  submissions are rate limited per IP (Upstash Redis when configured). The
  form shows success only after the email is accepted for delivery, and
  every failure offers info@route44.ca.
- **Security headers:** CSP, `X-Frame-Options: DENY`, `nosniff`, strict
  referrer policy and a restrictive permissions policy (`next.config.ts`).

## Documentation

| Doc | For |
|-----|-----|
| [`docs/CONTENT.md`](docs/CONTENT.md) | Adding projects, replacing photos, updating services, rentals, contact details |
| [`docs/APPROVALS.md`](docs/APPROVALS.md) | What Route44 must sign off before launch |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) | Vercel, environment variables, email DNS, connecting route44.ca |
| [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md) | Tokens, type, components, motion rules |
| [`docs/SEO.md`](docs/SEO.md) | Metadata, structured data, share images, sitemap, keywords |
| [`docs/QA.md`](docs/QA.md) | Test results, Lighthouse scores, review findings, what is unverified |
| [`docs/REDIRECTS.md`](docs/REDIRECTS.md) | Legacy URL map |
| [`.env.example`](.env.example) | Every environment variable, documented |

## Content rules

Everything shown is taken from material Route44 publishes. Nothing is
invented: no clients, results, budgets, dates, prices, availability,
specifications, awards or quotes. Concept renders are labelled as renders.
`docs/asset-sources.json` records where every image came from.

© Route44 Productions Inc. All rights reserved. Fonts: SIL Open Font License.
