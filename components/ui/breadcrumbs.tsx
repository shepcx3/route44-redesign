import type { Route } from 'next'
import Link from 'next/link'

import { JsonLd } from '@/components/seo/json-ld'
import { cn } from '@/lib/cn'
import { breadcrumbSchema } from '@/lib/schema'

export interface Crumb {
  name: string
  path: Route
}

/**
 * Visible breadcrumb trail plus matching BreadcrumbList JSON-LD.
 * Pass the full trail including Home; the last item is the current page.
 */
export function Breadcrumbs({ items, className }: { items: readonly Crumb[]; className?: string }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className={cn('font-micro text-steel', className)}>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {items.map((item, index) => {
            const current = index === items.length - 1
            return (
              <li key={item.path} className="flex items-center gap-2">
                {index > 0 ? (
                  <span aria-hidden="true" className="text-steel/60">
                    /
                  </span>
                ) : null}
                {current ? (
                  <span aria-current="page" className="text-paper in-data-[theme=light]:text-carbon">
                    {item.name}
                  </span>
                ) : (
                  <Link
                    href={item.path}
                    className="-mx-2 -my-1.5 inline-flex min-h-11 items-center px-2 underline-offset-4 transition-colors hover:text-paper hover:underline in-data-[theme=light]:hover:text-carbon"
                  >
                    {item.name}
                  </Link>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbSchema(items.map((item) => ({ name: item.name, path: item.path })))} />
    </>
  )
}
