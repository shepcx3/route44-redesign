import type { MetadataRoute } from 'next'
import { absoluteUrl, site } from '@/lib/site'

/** Built once at build time (also required for the static GitHub Pages export). */
export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  if (!site.indexable) {
    // Previews, staging and local builds stay out of search indexes.
    return { rules: [{ userAgent: '*', disallow: '/' }] }
  }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: site.url,
  }
}
