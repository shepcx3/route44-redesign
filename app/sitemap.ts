import type { MetadataRoute } from 'next'

import { projects } from '@/content/projects'
import { rentals } from '@/content/rentals'
import { getService, serviceDetailSlugs } from '@/content/services'
import type { Media } from '@/content/types'
import { routes } from '@/lib/routes'
import { absoluteUrl } from '@/lib/site'

type Entry = MetadataRoute.Sitemap[number]

/**
 * sitemap.xml — every indexable route, with absolute URLs.
 *
 * Generated unconditionally: whether search engines may index the deployment is
 * decided by robots.ts, the X-Robots-Tag header and page metadata (SITE_INDEXING).
 *
 * `lastModified` is deliberately omitted: the content has no real modification
 * dates, and a build timestamp on every URL teaches crawlers to ignore lastmod.
 * Image entries (original files under /_next/static/media) help image search
 * associate the photography with the page that shows it.
 */
/** Built once at build time (also required for the static GitHub Pages export). */
export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (
    path: string,
    changeFrequency: Entry['changeFrequency'],
    priority: number,
    media: readonly Media[] = [],
  ): Entry => ({
    url: absoluteUrl(path),
    changeFrequency,
    priority,
    ...(media.length > 0 ? { images: unique(media.map((item) => absoluteUrl(item.src.src))) } : {}),
  })

  return [
    page(routes.home, 'weekly', 1),
    page(routes.work, 'weekly', 0.9),
    page(routes.services, 'monthly', 0.9),
    ...serviceDetailSlugs.map((slug) => page(routes.service(slug), 'monthly', 0.8, getService(slug)?.media)),
    page(
      routes.rentals,
      'monthly',
      0.8,
      rentals.flatMap((rental) => rental.media),
    ),
    page(routes.about, 'monthly', 0.7),
    page(routes.contact, 'yearly', 0.6),
    ...projects.map((project) => page(routes.project(project.slug), 'monthly', 0.6, project.media)),
    page(routes.privacy, 'yearly', 0.2),
  ]
}

function unique(values: string[]): string[] {
  return [...new Set(values)]
}
