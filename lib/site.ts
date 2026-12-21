/**
 * Site-level configuration. URLs are absolute so canonical tags, Open Graph
 * and JSON-LD resolve correctly on every deployment.
 */
const rawUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://route44.ca'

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
