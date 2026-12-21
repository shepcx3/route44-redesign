import { ArrowUpRight } from 'lucide-react'

import { company } from '@/content/company'
import { locations } from '@/content/locations'
import { cn } from '@/lib/cn'

const linkClass =
  'underline decoration-carbon/40 underline-offset-4 transition-colors hocus:decoration-signal-deep focus-visible:outline-signal-deep'

/** Email, the sales contact and the three offices: the direct alternative to the form. */
export function DirectContact({ className }: { className?: string }) {
  return (
    <div className={cn('min-w-0', className)}>
      <h2 id="direct-contact-title" className="font-label text-ink-muted">
        Prefer to reach us directly?
      </h2>

      <div className="mt-4 grid gap-x-[var(--grid-gap)] border-t border-carbon md:grid-cols-2 xl:grid-cols-1">
        <div className="min-w-0">
          <div className="border-b border-carbon/30 py-6">
            <p className="font-micro text-ink-muted">Email</p>
            <a
              href={`mailto:${company.email}`}
              className="display mt-2 inline-flex min-h-11 max-w-full items-center text-[clamp(2rem,3vw,2.75rem)] leading-[0.9] break-all transition-colors duration-300 hocus:text-signal-deep focus-visible:outline-signal-deep"
            >
              {company.email}
            </a>
          </div>

          <div className="border-b border-carbon/30 py-6">
            <p className="font-micro text-ink-muted">Sales</p>
            <p className="mt-3 text-lg font-medium">{company.sales.name}</p>
            <p className="text-ink-muted">{company.sales.role}</p>
            <a
              href={company.sales.phoneHref}
              className={cn('mt-1 inline-flex min-h-11 items-center text-lg tabular', linkClass)}
            >
              {company.sales.phoneDisplay}
            </a>
          </div>
        </div>

        <div className="min-w-0 pt-6 pb-2 md:pt-6 xl:pt-6">
          <p className="font-micro text-ink-muted">Offices</p>
          <ul className="mt-1">
            {locations.map((location, index) => (
              <li key={location.slug} className="border-b border-carbon/30 py-5 last:border-b-0">
                <div className="flex items-baseline gap-3">
                  <span aria-hidden="true" className="font-label tabular text-signal-deep">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="display text-[1.5rem] leading-none">{location.name}</h3>
                </div>
                <p className="font-micro mt-2 text-ink-muted">{location.region}</p>
                <address className="mt-2 not-italic">
                  {location.street}
                  <br />
                  {location.city}, {location.province} {location.postalCode}
                </address>
                <div className="mt-1 flex flex-wrap items-center gap-x-6">
                  {location.phone ? (
                    <a href={location.phone.href} className={cn('inline-flex min-h-11 items-center tabular', linkClass)}>
                      {location.phone.label}
                    </a>
                  ) : null}
                  <a
                    href={location.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label inline-flex min-h-11 items-center gap-2 transition-colors hocus:text-signal-deep focus-visible:outline-signal-deep"
                  >
                    Google Maps
                    <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={1.75} />
                    <span className="sr-only"> for {location.name} (opens in a new tab)</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
