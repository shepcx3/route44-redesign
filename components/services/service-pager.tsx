import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'

import { adjacentServices, SERVICE_COUNT } from '@/components/services/service-utils'
import { serviceHref } from '@/content/services'
import type { Service } from '@/content/types'
import { cn } from '@/lib/cn'
import { routes } from '@/lib/routes'

/** Previous / next sheet in the services set, wrapping from 08 back to 01. */
export function ServicePager({ service }: { service: Service }) {
  const { previous, next } = adjacentServices(service)

  return (
    <nav data-theme="dark" aria-label="More services" className="relative bg-carbon text-paper">
      <div className="shell">
        <div className="font-micro flex items-center justify-between gap-6 border-t border-paper/15 py-4 text-steel">
          <span className="tabular">
            Sheet {service.number} / {SERVICE_COUNT}
          </span>
          <Link
            href={routes.services}
            className="inline-flex min-h-11 items-center underline-offset-4 transition-colors hocus:text-paper hocus:underline"
          >
            All services
          </Link>
        </div>
        <div className="grid border-t border-paper/15 md:grid-cols-2">
          <PagerLink service={previous} direction="previous" />
          <PagerLink service={next} direction="next" />
        </div>
      </div>
    </nav>
  )
}

function PagerLink({ service, direction }: { service: Service; direction: 'previous' | 'next' }) {
  const next = direction === 'next'
  return (
    <Link
      href={serviceHref(service)}
      rel={next ? 'next' : 'prev'}
      className={cn(
        'group relative isolate flex min-h-[clamp(11rem,20vw,17rem)] flex-col justify-between gap-8 py-8 transition-colors duration-500 hocus:text-carbon',
        // Orange fill rises from the bottom and bleeds into the page gutter.
        'before:absolute before:inset-y-0 before:-right-[var(--page-gutter)] before:-left-[var(--page-gutter)] before:-z-10 before:origin-bottom before:scale-y-0 before:bg-signal before:transition-transform before:duration-500 before:ease-[var(--ease-out-expo)] hocus:before:scale-y-100',
        'focus-visible:outline-offset-[-4px] focus-visible:outline-carbon',
        next
          ? 'items-end text-right md:pl-8 md:before:left-0'
          : 'border-b border-paper/15 md:border-r md:border-b-0 md:pr-8 md:before:right-0',
      )}
    >
      <span className="font-label flex items-center gap-3 text-steel transition-colors duration-500 group-hocus:text-carbon">
        {next ? null : <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.75} />}
        <span>
          {next ? 'Next' : 'Previous'} · <span className="tabular">{service.number}</span>
        </span>
        {next ? <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.75} /> : null}
      </span>
      <span className="display max-w-[14ch] text-[clamp(2.25rem,4.6vw,4.75rem)] leading-[0.88]">{service.name}</span>
    </Link>
  )
}
