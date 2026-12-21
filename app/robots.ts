import type { MetadataRoute } from 'next'
import { absoluteUrl, site } from '@/lib/site'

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
