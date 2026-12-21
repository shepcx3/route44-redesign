# Editing content

All copy, figures, projects, services, rentals, people and locations are typed
data in `content/`. Components never hard-code business facts, so most
updates touch a single file. Images live in `assets/` and are imported
statically. If a file is missing the build fails, and Next.js reads each
image's size and blur placeholder automatically, then serves AVIF/WebP at the
right size for every screen.

```
content/
  types.ts       The content model: every field, documented. Start here.
  company.ts     Name, tagline, email, sales contact, socials, stats, testimonial, founder
  locations.ts   Offices: addresses, phones, map links, map coordinates
  projects.ts    Portfolio entries, featured list
  services.ts    The eight services: copy, capabilities, equipment, FAQs, related work
  process.ts     The six production stages on the homepage
  rentals.ts     Rental assets, categories, wrap-template links
  clients.ts     Client logo marquee
  team.ts        About page roster
  about.ts       About page copy, facilities, field notes
assets/
  work/<project>/01.jpg …   Portfolio photography (01 is the cover)
  rentals/  studio/  team/  clients/  brand/
```

Before changing content, read **Rules** at the end of this file and
`docs/APPROVALS.md`.

After any edit, run:

```bash
npm run typecheck && npm run lint && npm run build
```

TypeScript catches wrong categories, missing fields and wrong slugs.
`npm test` then checks every page, link and the sitemap.

---

## Preparing photos

Export the best original you have: a JPEG, PNG or TIFF at least 2400 px on
the long edge where possible. Then normalize it:

```bash
node scripts/optimize-images.mjs ~/Downloads/IMG_1234.jpg assets/work/new-project/01.jpg
```

The script auto-rotates, strips metadata (including GPS), resizes to a 2400 px
long edge and saves an optimized JPEG. Options: `--max 3200` for hero-grade
images, `--quality 80`. Output paths ending in `.png` are treated as logos:
transparent edges are trimmed and the logo is scaled to 160 px tall. Supply
logos as white artwork on a transparent background.

For batches, write a mapping file and run
`node scripts/optimize-images.mjs --map mapping.json`:

```json
[{ "src": "raw/a.jpg", "out": "assets/work/new-project/01.jpg" },
 { "src": "raw/b.jpg", "out": "assets/work/new-project/02.jpg", "max": 3200 }]
```

## Adding a project

1. Put the photos in `assets/work/<folder>/01.jpg`, `02.jpg` and so on. `01`
   is the cover used on cards, in share images and in the case-study hero.
2. In `content/projects.ts`, import them at the top of the file:

   ```ts
   import newProject01 from '@/assets/work/new-project/01.jpg'
   import newProject02 from '@/assets/work/new-project/02.jpg'
   ```

3. Add an entry to `projects`. Order matters: the archive lists projects in
   this order.

   ```ts
   {
     slug: 'brand-short-title',          // becomes /work/brand-short-title, never change it later
     client: 'Brand',                    // as shown in the photos; null if no brand is visible
     title: 'Short title',
     caption: 'One factual line describing what the photos show.',
     categories: ['experiential', 'fabrication'], // first = primary; see WORK_CATEGORIES
     services: ['custom-fabrication', 'experiential-activations'],
     source: ['xm-production'],          // where Route44 published it (provenance)
     media: [
       { src: newProject01, alt: 'What is visible, specifically.' },
       { src: newProject02, alt: '…', position: '50% 30%' },     // crop focus, optional
       { src: newProject03, alt: '…', kind: 'render' },          // concept render: labelled "Render"
     ],
   },
   ```

4. Optional: to show it on the homepage, add the slug to
   `featuredProjectSlugs` and set `featured: true` on the entry. The
   "Selected work" grid shows them in that order. Its asymmetric layout
   repeats every four cards and is tuned for eight, so swap a project out
   rather than adding a ninth.

The case-study page, filter counts, related work, next-project link, share
image, sitemap entry and schema.org data are all generated from this entry.

**If you only have photos**, that's enough. Case pages are designed as visual
pages, so don't add narrative, results or quotes that the client hasn't
approved. If a client provides an approved project write-up later, add it as a
new field in `types.ts` and render it on the case page.

**Renaming a slug** breaks existing links. Add a redirect from the old URL in
`config/redirects.ts` (see `docs/REDIRECTS.md`).

**Removing a project:** delete the entry and its folder in `assets/work/`.
If the slug is also listed in `featuredProjectSlugs`, `HERO_SLUGS`
(`components/home/hero.tsx`) or a service's `relatedProjects`, remove it
there too. The build stops with an error naming any slug that is still
referenced. Add a redirect if the page was public.

## Replacing photos

- **Same project, better photo:** overwrite the file at the same path, for
  example `assets/work/aperol/02.jpg`. Update the `alt` text if the picture
  changed.
- **Different crop:** set `position` on the media entry (CSS
  `object-position`, for example `'50% 30%'` keeps the upper part).
- **Homepage hero:** the montage uses the cover photo (`01`) of each slug in
  `HERO_SLUGS` in `components/home/hero.tsx`, and `POSITIONS` sets the crop.
  Use landscape images at least 2400 px wide.
- **Homepage statement and production-stage images** are imported in
  `components/home/statement.tsx` and `content/process.ts`, mostly from
  `assets/studio/`.
- **About page:** hero, facilities and field notes are in `content/about.ts`.
- **Rental with no photo:** it renders as a typographic spec plate. Add
  `media: [{ src, alt }]` to the rental to replace the plate.
- **Team portraits:** `assets/team/<first-last>.jpg`, square, at least 800 px.
  Import it in `content/team.ts` and set `photo`. People without a portrait
  get an initials plate.

## Updating services

`content/services.ts` has one entry per service. The `ServiceSlug` type in
`types.ts` lists the eight slugs. Each entry has:

| Field | Shown |
|-------|-------|
| `number`, `name`, `summary` | Homepage services index, `/services`, menus, footer |
| `headline`, `intro` | Service page hero and introduction |
| `capabilities` | Capabilities list |
| `equipment` | Equipment block (only equipment Route44 actually has) |
| `media` | Service photography (first image = hero and share image) |
| `relatedProjects` | Project slugs shown as related work |
| `faqs` | FAQ accordion on the service page. Only answers Route44 has published or approved. (No FAQPage markup is emitted: Google shows FAQ rich results only for well-known government and health sites.) |
| `seo.title`, `seo.description` | Search result title and description (keep the title ≤ 60 characters and the description 120–160) |

To add a ninth service: add the slug to `ServiceSlug`, add the entry, add a
matching option to `SERVICE_OPTIONS` in `lib/contact/schema.ts` if the
inquiry form should offer it, and run the checks above.

## Rentals

`content/rentals.ts`. Categories are defined in `types.ts`
(`RENTAL_CATEGORIES`). Each asset has `name`, `category`, optional `year`,
`specs` (label/value pairs, **only published specifications**), `note`,
`media` and `wrapTemplateUrl`. Never add prices, availability or quantities.
The site deliberately sends every rental to an availability inquiry, with
the form pre-filled with the asset name.

Listing photos are cropped to 5:4. To move the crop, set `position` (CSS
`object-position`, e.g. `'50% 70%'`) on the photo in `content/rentals.ts`.
That overrides the default crops in `components/rentals/rental-utils.ts`
(`CROP`). Photos wider than 1.6:1 are shown whole on a mat instead.

## Contact details, offices, figures

| What | Where |
|------|-------|
| Public email (footer, CTAs, fallback text) | `content/company.ts` → `email` |
| Who receives form submissions | `CONTACT_TO_EMAIL` environment variable (see `docs/DEPLOYMENT.md`) |
| Sales contact name/phone | `content/company.ts` → `sales` |
| Instagram / LinkedIn | `content/company.ts` → `socials` |
| Homepage figures (30+, 3, 100+) | `content/company.ts` → `stats` (only use figures Route44 publishes) |
| Testimonial | `content/company.ts` → `testimonials` (verbatim, with approved attribution) |
| Office addresses, phones, map links | `content/locations.ts` |
| Map pin positions | `components/home/map/north-america.generated.ts` → `MAP_MARKERS` |

**Moving or adding an office.** Edit `content/locations.ts`, then add the
location's longitude/latitude to `scripts/generate-map.mjs` and run
`npm run map:generate` to regenerate the projected map and pin positions.
Only use `precision: 'address'` for coordinates taken from an exact address,
because address-level coordinates are published in schema.org data.

## Legal pages

`app/privacy/page.tsx`. Update `LAST_UPDATED` whenever the text changes, and
have changes reviewed (see `docs/APPROVALS.md`).

## Rules

- **Only verified facts.** No invented clients, results, budgets, dates,
  awards, quotes, prices, availability or specifications. If something isn't
  published or approved by Route44, leave it out. Every layout works with
  missing optional fields.
- **Alt text describes what is visible**, specifically ("Orange delivery
  truck with Skip branding at an outdoor event"), not marketing claims.
- **Renders are labelled.** Any image that isn't a photo of built work gets
  `kind: 'render'`.
- **Feet and inches:** write `20'` and `22'` with a plain apostrophe. The
  display font's prime glyph (′) renders badly at large sizes.
- **Typography:** use real punctuation in copy: ’ “ ” – — ×.

## Moving to a CMS later

`content/types.ts` is the content schema. Each type maps one-to-one to a CMS
model (Sanity, Contentful, Payload, Storyblok and similar). To migrate, keep the
types, replace the arrays in `content/*.ts` with fetch functions that return
the same shapes, and switch the image `src` from static imports to the CMS
image URL (add its host to `images.remotePatterns` in `next.config.ts`). The
pages are statically generated, so add on-demand revalidation from the CMS
webhook.
