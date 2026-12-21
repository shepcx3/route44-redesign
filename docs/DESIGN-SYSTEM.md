# Route44 design system

Concept: **industrial precision meets creative ambition.** The site borrows from
fabrication shops, production drawings, shipping labels, road markings and
technical manuals: hairline rules, figure numbers, crop marks, monospaced
labels and oversized condensed type. Orange is a signal, not a wallpaper.

## Tokens (app/globals.css `@theme`)

| Token | Value | Use |
| --- | --- | --- |
| `carbon` | #0B0B0B | Dark surfaces, text on light |
| `graphite` / `graphite-2` | #1C1C1C / #262626 | Raised dark surfaces |
| `iron` | #3A3A3A | Dark borders |
| `steel` | #A3A3A3 | Secondary text on dark (7.9:1 on carbon) |
| `paper` / `paper-2` / `paper-3` | #F4F3EF / #E9E7E1 / #DCD9D1 | Light surfaces |
| `ink-muted` | #5E5D59 | Secondary text on paper (5.9:1) |
| `signal` | #FF4D00 | Orange: type on dark surfaces (5.9:1), fills, UI graphics. Only 3.0:1 on paper: never for text there |
| `signal-ink` | #E64500 | Orange type ≥ 24px on light surfaces (3.6:1 paper, 3.3:1 paper-2). `.text-signal` inside `data-theme="light"` switches to it automatically |
| `signal-deep` | #B33700 | Orange for small text on light surfaces (5.5:1 paper, 4.9:1 paper-2): use `in-data-[theme=light]:text-signal-deep` |

Primary buttons are **orange with carbon text** (5.9:1). Never paper text on orange.

Fonts (`lib/fonts.ts`): Barlow Condensed 600/800 (`font-display`, the `display`
utility = 800 uppercase), Barlow 400/500 (`font-sans`, body), IBM Plex Mono
400/500 (`font-mono`, `font-label`, `font-micro`). Barlow descends from
California highway signage, which suits a company called Route44.

Type scale: `text-mega`, `text-giant`, `text-huge`, `text-big`, `text-title`,
`text-subtitle`, `text-lede`, `text-label`, `text-micro`, or art-directed
`text-[clamp(...)]` values for headlines.

## Utilities and variants

- Layout: `shell` (max 120rem + fluid gutter), `grid-12` (12 columns, fluid gap), `section-y` (fluid vertical padding).
- Type: `display`, `font-label` (mono 12px uppercase), `font-micro` (mono 11px uppercase), `tabular`.
- Texture: `blueprint` (drafting grid; set `[--bp-line:rgb(11_11_11/0.05)]` on paper), `hazard` (orange/carbon stripe, sparingly), `grain`, `no-scrollbar`.
- Variants: `hocus:` (hover + focus-visible), `group-hocus/btn:`, `pointer-fine:`, `motion-safe:` / `motion-reduce:`, `in-data-[theme=light]:`.

## Sections and theming

Every top-level `<section>` sets `data-theme="dark"` or `"light"`; the fixed
header reads it to switch colours. Alternate dark and light sections. Orange
sections add `data-surface="signal"` (focus rings switch to carbon).

## Motion

- Reveal on scroll with attributes; CSS in globals.css does the work and the
  global `RevealObserver` marks elements in view:
  `data-reveal="up" | "fade" | "lines" | "image" | "draw"`, stagger with `style={{ '--i': n }}`.
  `lines` expects `.line > span` children: use `<RevealLines lines={[...]} />`.
  `image` is a curtain reveal on an `overflow-hidden` frame whose first child is the image.
- Above-the-fold intros (`PageIntro`, `ServiceHero`, `ProjectHero`) carry
  `data-reveal-load` on their section: the same reveals then play as CSS
  keyframes from first paint, without waiting for JavaScript, and
  `RevealObserver` skips them. Use it for any new page-opening section: a
  JavaScript-gated reveal there delays the largest contentful paint by about
  a second on mobile.
- Scroll progress is the 2px signal line along the top of the viewport
  (`.r44-scroll-progress` in globals.css): a CSS scroll-driven animation with
  no JavaScript, hidden in browsers without `animation-timeline`.
- Everything respects `prefers-reduced-motion` (CSS gates on `no-preference`).
- Lenis smooth scrolling runs only for fine pointers; never hijack scrolling.
- Page transitions: wrap each page's content in
  `<ViewTransition enter="page-in" exit="page-out" default="none">` (from `react`).
  Project images morph between card and case page with
  `<ViewTransition name={`project-${slug}`} share="morph" default="none">`.
- Contextual cursor: add `data-cursor="View"` (any short label) to links over imagery.
- Do not animate everything. One idea per section.

## Components

| Component | Path | Notes |
| --- | --- | --- |
| `ButtonLink`, `ButtonAnchor`, `Button` | components/ui/button.tsx | Variants `primary`, `outline` (on dark), `outline-dark` (on light), `carbon` (on orange). `ButtonLink` needs a typed `Route`. |
| `SectionLabel` | components/ui/section-label.tsx | `03 ── Services`. `as="h2"` when it is the section's only title. |
| `RevealLines` | components/ui/reveal-lines.tsx | Masked line reveal; one array entry per visual line. |
| `PageIntro` | components/ui/page-intro.tsx | Inner-page opening: breadcrumbs, label, giant `h1`, lede, aside, meta rail. |
| `Breadcrumbs` | components/ui/breadcrumbs.tsx | Visible trail + BreadcrumbList JSON-LD. Include Home. |
| `MediaFrame`, `RenderTag` | components/ui/media-frame.tsx | Image frame with blur placeholder and optional curtain reveal; `RenderTag` labels concept renders. |
| `CropMarks`, `RegistrationMark` | components/ui/crop-marks.tsx | Print-production details for frames. |
| `ProjectCard` | components/work/project-card.tsx | Work card with morph name, hover zoom, labels. |
| `FinalCta` | components/sections/final-cta.tsx | Orange closing band; props for label, lines, body, primary link. |
| `JsonLd` | components/seo/json-ld.tsx | Renders schema from `lib/schema.ts`. |
| `CountUp` | components/ui/count-up.tsx | Restrained count-up for verified figures only. |

## Content

All copy and media come from typed modules in `/content` (see docs/CONTENT.md).
Do not write facts that are not in those files: no invented clients, metrics,
prices, specs, availability, awards or history. When something is missing,
design around the gap (for example, a typographic spec plate for a rental with
no approved photo) rather than filling it.

Images use `next/image` with static imports, `placeholder="blur"`, an accurate
`sizes`, and `quality` from `[55, 70, 80, 90]` (configured in next.config.ts).
Items with `kind: 'render'` must show `<RenderTag />`.

## Routes

Use `routes` from `lib/routes.ts` (`routes.project(slug)`, `routes.service(slug)`,
`routes.inquiry({ service, reference })`, ...). Typed routes are on: build dynamic
hrefs through those helpers (they return `Route`).

## Accessibility

- One `h1` per page; headings in order. Landmarks: header, main, footer, nav with labels.
- Focus is always visible (2px orange outline; carbon on orange surfaces).
- Targets at least 44 × 44px for primary controls (`min-h-11`, `size-11`+).
- Nothing depends on hover alone; touch gets an equivalent.
- Alt text comes from content; decorative images use `alt=""`.
- External links: `target="_blank" rel="noopener noreferrer"` plus a visually hidden "(opens in a new tab)".
