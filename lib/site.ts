/**
 * Site-level configuration. URLs are absolute so canonical tags, Open Graph
 * and JSON-LD resolve correctly on every deployment.
 *
 * Production sets NEXT_PUBLIC_SITE_URL=https://route44.ca. A Vercel preview
 * without it uses its own deployment URL, so share images and links resolve on
 * the preview itself (previews are never indexed; see next.config.ts).
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL
  if (explicit) return explicit
  if (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return 'https://route44.ca'
}

const rawUrl = resolveSiteUrl()

export const site = {
  name: 'Route44',
  legalName: 'Route44 Productions Inc.',
  url: rawUrl.replace(/\/$/, ''),
  locale: 'en_CA',
  /** Search indexing only when explicitly enabled on the production domain. */
  indexable: process.env.SITE_INDEXING === 'enabled',
} as const

export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//.test(path)) return path
  return `${site.url}${path.startsWith('/') ? path : `/${path}`}`
}
