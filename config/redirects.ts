/**
 * Legacy URL redirect map — route44.ca (current Webflow site) → redesigned routes.
 *
 * Built from the crawl of the live site (research/raw/pages: sitemap.xml,
 * _pages.json and the saved HTML) plus the legacy URLs named in the brief.
 * docs/REDIRECTS.md has the full table with old statuses and rationale.
 *
 * Rules:
 * - Every entry is permanent: next.config.ts adds `permanent: true` (308).
 * - Every destination is a route the new site serves, and none matches a
 *   source below, so there are no chains.
 * - No source matches a route the new site serves. /services/print-production
 *   is a live route in the new IA, so it is deliberately absent.
 * - Next matches case-insensitively, `:path*` also matches the bare prefix
 *   (`/blog/:path*` covers `/blog`), and the query string is passed on.
 * - First match wins.
 */
export type LegacyRedirect = {
  source: string
  destination: string
}

/** One page per discipline on the old site → the matching service page. */
const disciplinePages: LegacyRedirect[] = [
  { source: '/xm-production', destination: '/services/experiential-activations' },
  { source: '/print-production', destination: '/services/print-production' },
  { source: '/design', destination: '/services/design-engineering' },
  { source: '/logistics', destination: '/services/installation-logistics' },
  // Titled "Retail", headed "Brand Packaging" in the old nav.
  { source: '/retail', destination: '/services/packaging-displays' },
  // Safety net: plausible guess at an old or shared URL.
  { source: '/fabrication', destination: '/services/custom-fabrication' },
]

/** Old /services/<name> URLs whose slug changed. /services/print-production keeps its path. */
const renamedServices: LegacyRedirect[] = [
  { source: '/services/xm-production', destination: '/services/experiential-activations' },
  { source: '/services/design', destination: '/services/design-engineering' },
  { source: '/services/logistics', destination: '/services/installation-logistics' },
  { source: '/services/retail', destination: '/services/packaging-displays' },
  // Safety net: rentals is a top-level page, not a service detail page.
  { source: '/services/rentals', destination: '/rentals' },
]

/** The "Rental Assets" section and its CMS items (/vehicles, /vehicles/shipping-container, …). */
const rentalAssets: LegacyRedirect[] = [
  { source: '/vehicles/:path*', destination: '/rentals' },
  // Unlisted vehicles demo page ("EXAMPLE"); its meta was copied from /vehicles.
  { source: '/video', destination: '/rentals' },
]

/** Company pages. */
const companyPages: LegacyRedirect[] = [
  { source: '/our-team', destination: '/about' },
  // HQ, shop equipment and locations: covered by About.
  { source: '/facilities', destination: '/about' },
  // Safety net.
  { source: '/our-work', destination: '/work' },
]

/** Webflow utility pages from the "Legend" template. */
const utilityPages: LegacyRedirect[] = [
  { source: '/coming-soon', destination: '/' },
  { source: '/search', destination: '/' },
]

/**
 * Unused "Legend" template collections still in the old sitemap. All are
 * password-protected (401) on the old site and none is Route44 content
 * (/works/high-park is a template item, not the High Park project).
 */
const templateLeftovers: LegacyRedirect[] = [
  { source: '/blog/:path*', destination: '/' },
  { source: '/blog-tags/:path*', destination: '/' },
  { source: '/blog-categories/:path*', destination: '/' },
  { source: '/works/:path*', destination: '/work' },
  { source: '/work-category/:path*', destination: '/work' },
  { source: '/team/:path*', destination: '/about' },
]

export const legacyRedirects: LegacyRedirect[] = [
  ...disciplinePages,
  ...renamedServices,
  ...rentalAssets,
  ...companyPages,
  ...utilityPages,
  ...templateLeftovers,
]
