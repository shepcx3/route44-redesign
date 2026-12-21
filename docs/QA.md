# QA record

What was checked before handover, how it was checked, and what is still
unverified. Unless a section says otherwise, results were measured on commit
`19b7c91` in December 2026; [After handover](#after-handover) covers what
changed since. Environment: a Linux container, Node 22, a production build
(`next build` + `next start`), and the Chromium that ships with
Playwright 1.66.1.

## Summary

| Check | How | Result |
|---|---|---|
| Production build | `npm run build` | Passed. 123 prerendered pages; `/api/contact` is the only dynamic route |
| Types | `npm run typecheck` (`next typegen`, then strict `tsc --noEmit`) | Passed, 0 errors |
| Lint | `npm run lint` (ESLint 9, `eslint-config-next`) | Passed, 0 errors, 0 warnings |
| End-to-end | `npm test` (Playwright: desktop Chrome at 1440×900 and Pixel 7) | **157 passed, 35 skipped, 0 failed** (1.5 min) |
| Accessibility sweep | axe-core on every URL, desktop and mobile | **0 violations** on all 64 URLs on both devices |
| Lighthouse | 9 pages, mobile and desktop | Performance 97–100 on mobile and 100 on desktop. Accessibility, Best Practices and SEO 100 on all 18 runs |
| Links | e2e crawl plus an external check | Every internal link and in-page anchor resolves. External links are listed below |

## After handover

Once the repository was on GitHub, its CI found two problems the local runs
had not:

- **Out-of-sync lockfile.** CI's `npm ci` refused the lockfile:
  `@hookform/resolvers` declares an optional peer dependency on `ajv@8`, but
  the lockfile only held eslint's `ajv@6`. `npm install` had tolerated that
  mismatch; `npm ci` does not.
  - **Fix:** the lockfile was regenerated, and only the `ajv` tree changed (`9df0f1f`).
  - **Check:** a clean `npm ci`, lint, typecheck and build all passed.
- **9 px overflow at 320 px on `/services`, on GitHub's runner only.**
  - **Cause:** in the services process grid, "Transportation" was 151 px wide
    in a 132 px column. Here it ended less than a pixel from the screen edge;
    GitHub's runner draws the font slightly wider.
  - **Wider problem:** blocking the font files showed the same kind of issue
    across the site in the fallback font, which slow connections show before
    the web fonts arrive. `/`, `/services`, the service pages, `/rentals` and
    some case studies overflowed by 5–65 px at 320 px. At 768–860 px the
    homepage service names also ran into the summary column beside them.
  - **Fixes** (`e545319`):
    - Headings use `overflow-wrap: break-word`.
    - Service and stage names are sized to their column.
    - Two text blocks may now shrink instead of being stretched by a long word.
  - **Checks:**
    - With the fonts blocked, every URL now fits at 320, 375, 390, 430, 768
      and 1024 px.
    - With real fonts, element positions on every page at 320, 390, 768 and
      1440 px are unchanged, apart from those two fixes.
  - **New test:** no overflow at 320 px with the font files blocked.

The suite now has **158 passed, 36 skipped, 0 failed** (run locally after
these changes). Since then, a static preview has been added for GitHub Pages
(`.github/workflows/pages.yml`, see `DEPLOYMENT.md`). It was built and served
locally under `/route44-redesign/`:
- All 61 sitemap pages loaded with no failed requests and no console errors.
- Navigation and filters kept the path.
- The inquiry form said it can't send from the preview and made no request.

## End-to-end suite

Five spec files in `tests/e2e/`. The server starts with
`CONTACT_DELIVERY_MODE=mock`, so no test sends an email.

- **site.spec.ts**
  - Every sitemap route renders with one `h1`, a title, a description and a canonical URL.
  - Titles and descriptions are unique.
  - Internal links and in-page anchors resolve.
  - No horizontal overflow at 320, 375, 390, 430, 768, 1024, 1440, 1920 and 2560 px, on every main route, a case study and a service page.
  - Navigation: skip link, header call to action, and the mobile menu (it opens as a modal, traps focus and closes with Escape).
  - Map locations link to Google Maps.
  - axe finds no serious or critical issue on 10 pages.
  - Previews send `noindex`, security headers are present, and legacy route44.ca URLs redirect.
- **work.spec.ts**
  - Without JavaScript the archive HTML is complete.
  - Filters and the grid/list view stay in the URL, and filters work from the keyboard.
  - The list view fits a 320 px screen.
  - The case-study facts link to the filtered archive, the services and a pre-filled inquiry.
  - Lightbox: focus handling, keyboard controls, counter, scroll lock, and touch swipe.
  - Three case studies fit 320 px and pass axe.
- **services-rentals.spec.ts**
  - The service index lists all eight services; Rentals points to `/rentals`.
  - Service pages pre-fill the inquiry, open their FAQs and carry JSON-LD.
  - On `/rentals`:
    - Every asset has an availability inquiry.
    - The category filter keeps the URL in sync and works before hydration.
    - Hash links land clear of the header and filter bar.
    - Gallery stepping works.
  - axe passes on these pages.
- **contact-form.spec.ts**: browser tests of the form.
  - Validation:
    - The first error is focused.
    - Errors are specific.
    - The character counter works.
    - Service and budget tiles work from the keyboard.
    - Targets are at least 44 px, and nothing overflows at 320 px.
  - Pre-filling from `?service=` and `?reference=` works. Unknown, invalid or unprefixed values are refused.
  - Each outcome is shown correctly:
    - sending
    - sent
    - test mode, never shown as sent
    - field errors from the server
    - 503 with the email fallback
    - 429 with the server's wait time
    - every other failure, with no success shown and the input kept
  - axe passes in the empty, invalid, failed and sent states.
  - Most outcome tests use stubbed responses. Three tests go through the real mock-mode server: honeypot, server validation, and a full valid submission.
- **contact-api.spec.ts**: 14 contract tests on `/api/contact`.
  - Valid and minimal inquiries are accepted (mock mode, nothing sent).
  - Field errors are returned. Unknown services, past dates and bad phone numbers are refused.
  - Spam defences: the honeypot, and submissions that are too fast, untimed or stale.
  - Request checks:
    - 415 for non-JSON bodies
    - 400 for malformed JSON
    - 413 for bodies over 32 KB
    - 429 for repeated sends
    - 403 for cross-origin requests
    - POST only

**Why 35 tests are skipped.** All 35 skips are intentional, and every skipped test still runs in the other project.

| Project | Passed | Skipped | What is skipped |
|---|---|---|---|
| desktop | 94 | 2 | The mobile-menu test (the menu button exists only below 1024 px) and the touch-swipe test |
| mobile | 63 | 33 | Tests that do not depend on the device run once, on desktop: the 14 API tests, 3 server-side form tests, the sitemap crawls, the overflow tests (they set their own widths) and the keyboard-only tests |

## Accessibility

- **axe sweep**: axe-core 4.14.1 (through `@axe-core/playwright`) checked 64 URLs against WCAG 2.0, 2.1 and 2.2 A/AA plus axe's best-practice rules, with reduced motion on.
  - **URLs**: every sitemap URL, the 404 page, the list view of `/work` and a filtered `/rentals`.
  - **Devices**: desktop at 1440×900 and mobile at 390×844 with touch.
  - **Result**: 0 violations of any impact.
  - **Contrast left to judgement**: axe flags some text over images or gradients as "needs review". That text sits on solid plates and was checked by eye.
- **In the e2e suite**: the axe checks above also run in CI on every push.
- **Manual and keyboard checks**, made by tabbing through every page template:
  - Focus rings are visible: signal orange on dark sections, `signal-deep` on light ones.
  - The skip link works.
  - The menu, lightbox and form work by keyboard.
  - Text contrast follows the token rules in `DESIGN-SYSTEM.md`.
  - With reduced motion, nothing moves on its own.
- **Not done**: a session with a real screen reader (VoiceOver, NVDA). Recommended before launch.

## Lighthouse

Lighthouse 13.9.1 ran against a production build with
`SITE_INDEXING=enabled`, as at launch. It used simulated throttling: the
default mobile profile and the desktop preset. Each page was measured once.

| Page | Mobile Perf. | LCP | TBT | Desktop Perf. | LCP |
|---|---|---|---|---|---|
| `/` | 98 | 2.4 s | 50 ms | 100 | 0.5 s |
| `/work` | 98 | 1.1 s | 160 ms | 100 | 0.3 s |
| `/work/casa-bacardi` | 97 | 2.6 s | 60 ms | 100 | 0.7 s |
| `/services` | 100 | 1.1 s | 60 ms | 100 | 0.3 s |
| `/services/custom-fabrication` | 100 | 1.1 s | 60 ms | 100 | 0.3 s |
| `/rentals` | 97 | 1.2 s | 200 ms | 100 | 0.3 s |
| `/about` | 97 | 1.7 s | 190 ms | 100 | 0.3 s |
| `/contact` | 98 | 1.1 s | 170 ms | 100 | 0.3 s |
| `/privacy` | 100 | 1.1 s | 60 ms | 100 | 0.3 s |

Accessibility, Best Practices and SEO were 100 on all 18 runs. CLS was 0
everywhere. Mobile FCP was 1.1–1.2 s.

**Read these numbers with their limits.**

- **Where they were measured**: on localhost, not on Vercel's CDN. Each page was measured once, with throttling simulated rather than applied.
- **Warm image cache**: it was filled before the runs, so the numbers do not include the first resize of each photo. That first resize happens once per size on a new deployment.
- **SEO score**: it holds only with indexing enabled. Previews deliberately send `noindex` and score lower on SEO by design.
- **Field data**: real visitors on real networks will see different numbers. Measure again on the production domain after launch, and watch the field data (CrUX / Vercel Speed Insights).
- **Before the final fixes**: in the same setup (commit `85970a2`), mobile Performance was 81–91 on the text-led pages. The cause was an intro paragraph that waited for JavaScript before appearing. It now appears from the first paint (see `data-reveal-load` in `DESIGN-SYSTEM.md`). The same pass removed a CSP report on `/contact` that cost a Best Practices point.

## Links

- **Internal links**: the e2e crawl checks every internal link and anchor on every sitemap page.
- **External links (10), checked from the build environment**:
  - **Google Maps (3)**: returned 200.
  - **Instagram, LinkedIn and five SharePoint wrap-template links**: could not be reached, because the container's network allowlist blocks those hosts.
    - Each one is an exact copy of a link published on route44.ca today.
    - Click each one once in a normal browser before launch.
- **`mailto:` and `tel:` links**: not fetched.

## Design review passes

Each pass worked from screenshots of every page at phone, tablet and
desktop widths, with contact sheets at 390, 1024 and 1440 px. Overflow was
also checked programmatically at nine widths from 320 to 2560 px. A
deliverable set was captured at device scale 2 into `qa/screenshots/`,
which git ignores because it contains client photography.

### Pass 1: layout, hierarchy, art direction

| Found | Fixed |
|---|---|
| Beast Games cover: the crop cut off the cube's lettering | The cover is framed higher (`5b5f9dc`) |
| Corona cover: Instagram's tag icon was baked into the photo | The corner is cropped out, and the original file is requested in `APPROVALS.md` (`0a03ca3`) |
| Grid, type scale and section rhythm across pages | Checked: consistent, with one idea per section. No change needed |
| Office naming (Toronto · Vancouver · Fort Lauderdale areas) | Checked against route44.ca's own wording. No change needed |

### Pass 2: typography, photography, interaction, spacing, timing

| Found | Fixed |
|---|---|
| Signal orange (3.0:1 on paper) was too light for small text and focus rings on light sections | `signal-deep` was darkened to 5.5:1 and used for both. A new `signal-ink` covers large orange type (`326717f`, `3903a17`) |
| Testimonial word fill, stage numerals and team initials were too faint | Raised to 3.4–3.6:1 (`326717f`, `91a87a2`) |
| Primary buttons on light sections disappeared on hover (they wiped to paper) | On light sections they wipe to carbon (`3903a17`) |
| Hero slide buttons were 22 px tall, under WCAG 2.5.8's 24 px | Raised to 26 px (`85970a2`) |
| The scroll-progress indicator from the brief was missing | Added a 2 px rule along the top of the viewport, CSS only (`ba69106`) |
| Reveal timings | Checked: consistent, at 0.9–1.3 s with shared easing curves, and every looping animation respects reduced motion. No change needed |

### Pass 3: responsive behaviour, accessibility, usability, performance, conversion

| Found | Fixed |
|---|---|
| Stats: "100+" overflowed its column between 768 and 1440 px | Figures are sized to one column (`4406692`) |
| Production sequence: stage names clipped at 320–360 px, and the copy ran into the progress rail on short laptop screens | Names scale to the stage width and stages have a minimum width. The image gives up height on short screens, and below 560 px of height the layout is vertical (`4406692`) |
| 404: crop marks overflowed narrow gutters | They are drawn only where the gutter has room (`4406692`) |
| Breadcrumb links were small touch targets | Raised to 44 px without moving the row (`3c7f703`) |
| The header logo's accessible name did not start with its visible text, and the field-notes rail could not be scrolled by keyboard | Both fixed (`91a87a2`) |
| A crafted `?reference=` link could put any text on the contact page | Only the "Rental:" and "Similar to:" prefixes are accepted, enforced by the type system (`3903a17`) |
| Mobile LCP was 3.3–4.4 s on text-led pages | Intros reveal with CSS from the first paint (`19b7c91`) |
| zod's `new Function` probe triggered a CSP violation | The schema runs in jitless mode (`19b7c91`) |
| Phones downloaded the hero photo twice, and the shield path and map data were repeated in the HTML | One download, one SVG symbol, and the map served as a static file (`326717f`, `0b17bf9`, `36e16b2`) |
| Conversion paths | Checked: every page ends in an inquiry path, and service, rental and case pages pre-fill the form. Every failure offers `info@route44.ca` |

## Not verified

These are not verified, and all of them should be done before launch:

- **Browsers**: only Chromium was available in the build environment. Safari on macOS and iOS, and Firefox, still need a pass on real devices. The newer effects (scroll-progress rule, view transitions) are written to be absent, not broken, where a browser lacks them. That needs confirming.
- **Live email**: no Resend credentials were available, so real delivery through Resend has not been exercised. The integration is complete and its error handling is tested. Send one real test inquiry after the domain is verified (`DEPLOYMENT.md`).
- **Rate limiting on Vercel**: shared rate limits need Upstash. Without it, counts are kept per serverless instance.
- **Screen reader**: no real screen-reader session has been run (see Accessibility).
- **Production measurements**: Lighthouse and Core Web Vitals need measuring on the production domain.
