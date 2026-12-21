# SEO

How the redesign handles search: indexing, metadata, structured data, share
images, sitemap, redirects, and which page targets which search phrase.

## Indexing control

Indexing is **off unless `SITE_INDEXING=enabled`**. Set that variable only on
the production deployment of route44.ca. Everywhere else (previews, staging,
local builds) it is unset, and three independent switches keep the site out of
search indexes:

| Layer | Where | Effect when not enabled |
| --- | --- | --- |
| HTTP header | `next.config.ts` | `X-Robots-Tag: noindex, nofollow` on every response |
| robots.txt | `app/robots.ts` | `Disallow: /` (when enabled: `Allow: /`, `Disallow: /api/`, plus the sitemap URL) |
| Page metadata | `lib/metadata.ts` | `<meta name="robots" content="noindex, nofollow">` |

`site.url` (`lib/site.ts`) comes from `NEXT_PUBLIC_SITE_URL` (default
`https://route44.ca`) and is the base for canonical URLs, Open Graph URLs,
JSON-LD ids and the sitemap.

## Page metadata

Every page exports metadata built with `buildMetadata` from `lib/metadata.ts`:

```ts
export const metadata = buildMetadata({
  title: 'Rentals',              // "— Route44" is appended; use absoluteTitle for the home page
  description: '140–160 characters, written for the search result.',
  path: routes.rentals,          // canonical URL, og:url
  image: DEFAULT_OG_IMAGE,       // see the Open Graph rule below
})
```

It sets the canonical URL, the title, the description, Open Graph and Twitter
tags, and robots. Dynamic pages use `generateMetadata` and take
`title`/`description` from the content's `seo` fields (`content/services.ts`)
or from the project. The root layout supplies `metadataBase`, the title
template, `siteName`, `locale` and the Twitter card type.

**Open Graph rule (checked in a dev build).** Next merges `openGraph` one route
segment at a time, and `buildMetadata` always sets `openGraph`. A nested page
that passes no `image` therefore drops the site card entirely: no
`og:image`, no `twitter:image`.

- `/work`, `/services`, `/rentals`, `/about`, `/contact`, `/privacy`: pass
  `image: DEFAULT_OG_IMAGE` (from `lib/og/default-image.ts`, safe to import in
  pages).
- `/`, `/work/[slug]`, `/services/[slug]`: pass **no** `image`. Each has its
  own `opengraph-image` beside it, and that file is used only when the page
  sets no `images` of its own.

## Structured data (JSON-LD)

Builders are in `lib/schema.ts`. Render them with
`<JsonLd data={...} />` from `components/seo/json-ld.tsx`. Every node has a
stable `@id` (`https://route44.ca/#organization`, `…/#website`,
`…/#location-<slug>`, `<page url>#service`, `<page url>#work`), so the nodes
link to each other across pages.

| Where | Render |
| --- | --- |
| Root layout (every page) | `schemaGraph([organizationSchema(), websiteSchema()])` |
| `/about`, `/contact` | `localBusinessSchemas()`: one node per location. `geo` is included only for address-precise locations; `telephone` only where a number is published. |
| `/services/[slug]` | `serviceSchema(service)` |
| `/work/[slug]` | `projectSchema(project)` (CreativeWork; the client appears as `about: Brand`) |
| Every inner page | `breadcrumbSchema([...])`. Start the list with Home; the builder turns paths into absolute URLs. |

```tsx
<JsonLd data={serviceSchema(service)} />
<JsonLd
  data={breadcrumbSchema([
    { name: 'Home', path: routes.home },
    { name: 'Services', path: routes.services },
    { name: service.name, path: routes.service(service.slug) },
  ])}
/>
```

The builders use only facts from `content/` and never add any
(`numberOfEmployees`, ratings and founding dates are left out on purpose).
Validate changes at https://validator.schema.org or with Google's Rich Results
Test against a preview URL.

## Open Graph images

All 1200×630 and prerendered at build (`generateStaticParams` with
`dynamicParams = false`):

| Route | File | Format | Size range |
| --- | --- | --- | --- |
| `/opengraph-image` | `app/opengraph-image.tsx` | PNG (typographic) | 54.5 KB |
| `/work/<slug>/opengraph-image` | `app/work/[slug]/opengraph-image.tsx` | JPEG (cover photo, title band) | 52.5–185.8 KB (47 images) |
| `/services/<slug>/opengraph-image` | `app/services/[slug]/opengraph-image.tsx` | JPEG (title panel and photo) | 71.3–117.8 KB (7 images) |

- **Rendering:** `next/og` `ImageResponse`, re-encoded to JPEG with sharp for
  the photo cards. A full-bleed photo as PNG would be over 1 MB.
- **Fonts:** Barlow Condensed ExtraBold and IBM Plex Mono Medium TTFs in
  `assets/fonts/` (SIL OFL, licence files beside them), read with `fs`.
  `lib/og/fonts.ts` turns kerning off in the copies passed to Satori: Satori
  measures text without kerning but draws it with kerning, which opened gaps
  after words like "WAVE". It also draws U+2032 (′) with an apostrophe, because
  Barlow's prime glyph has a broken advance width.
- **Fitting:** titles are measured with the real font metrics
  (`lib/og/font-metrics.ts`) and stepped down through fixed sizes. Text is
  never clipped; an ellipsis is the last resort. Characters the fonts lack are
  folded to a base letter or dropped, so the build never fetches fallback fonts.
- **Photos:** `lib/og/assets.ts` maps each imported image (`StaticImageData`)
  back to its file in `assets/work/**` or `assets/studio/**` via Turbopack's
  `import.meta.glob`, then reads it with `fs`. If a cover ever comes from
  another folder, add that folder to the glob; the build fails with a clear
  message otherwise. `import.meta.glob` needs Turbopack, the default bundler.
- **Alt text:** one alt per route file, because Next reads `alt` once per file.
  The project or service name is carried by `og:title`.
- **sharp** is a devDependency. That is fine because every image is rendered at
  build time. Move it to `dependencies` if these routes ever render at runtime.
- **Preview:** open `/opengraph-image`, `/work/<slug>/opengraph-image` or
  `/services/<slug>/opengraph-image` in `next dev`.

## Icons and manifest

`app/icon.svg` (favicon), `app/apple-icon.png` (180×180),
`public/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` and
`app/manifest.ts` (`/manifest.webmanifest`). All are generated from
`lib/brand/shield.ts`. After changing the shield, run:

```sh
node scripts/generate-icons.mjs
```

## Sitemap

`app/sitemap.ts` serves `/sitemap.xml` with absolute URLs for `/`, `/work`,
`/services`, `/rentals`, `/about`, `/contact`, `/privacy`, every project and
every service detail page, including image entries for each page's
photographs. It is generated in every environment; robots and noindex keep
non-production deployments out of indexes. There is no `lastModified`: the
content has no reliable dates, and a build timestamp would claim every page
changed on every deploy. Add it when content gains real dates. After launch,
submit `https://route44.ca/sitemap.xml` in Google Search Console.

## Redirects

Every URL of the old Webflow site gets a one-hop 308 redirect to its new home:
`config/redirects.ts`, documented in [REDIRECTS.md](./REDIRECTS.md).

## Keyword → page map

One primary page per phrase, so pages don't compete with each other. The
"already in" column shows where the phrase or its parts already appear in
`content/`. Keep the phrase in the page's H1 or intro copy too.

| Target phrase | Page | Already in | Notes |
| --- | --- | --- | --- |
| experiential marketing production Canada | `/services/experiential-activations` | seo title "Experiential Marketing Production in Canada & the US" | Primary commercial term. Link to it from home and from project pages. |
| brand activation production | `/services/experiential-activations` | seo description | Same page as above. Use the phrase in body copy, not a second page. |
| experiential production Toronto | `/` | home title "Experiential Production, Fabrication & Print" | Mention Toronto in the home description and intro; HQ is in Bradford, ON. |
| custom fabrication Toronto | `/services/custom-fabrication` | seo title "Custom Fabrication in Toronto" | |
| event fabrication Ontario | `/services/custom-fabrication` | seo description ("…for brand activations and events across Ontario") | |
| brand activation fabrication | `/services/custom-fabrication` | seo description | Link from activation projects tagged Fabrication. |
| large format printing Toronto | `/services/print-production` | seo title "Large Format Printing in Toronto" | Old `/print-production` redirects here. |
| mobile marketing vehicles Canada | `/services/vehicles-mobile-tours` | seo title "Mobile Marketing Vehicles in Canada" | |
| custom promotional trailers | `/rentals` and `/services/vehicles-mobile-tours` | vehicles seo description | `/rentals` for renting a trailer, the service page for building one. Cross-link the two. |
| experiential marketing Vancouver | `/about` (Route44 West) and `/contact` | location data (North Vancouver, BC) | `localBusinessSchemas()` covers the West location on both pages. |
| experiential production Florida | `/about` (Route44 Florida) and `/contact` | location data (Pompano Beach, FL) | Same as Vancouver; the Florida location has a published phone number. |
