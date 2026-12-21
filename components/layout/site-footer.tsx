import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

import { Route44Shield } from '@/components/brand/route44-mark'
import { BackToTop } from '@/components/layout/back-to-top'
import { CurrentYear } from '@/components/layout/current-year'
import { company } from '@/content/company'
import { formatCoordinates, headquarters, locations } from '@/content/locations'
import { serviceHref, services } from '@/content/services'
import { primaryNav, routes } from '@/lib/routes'

const BUILD_YEAR = new Date().getFullYear()

export function SiteFooter() {
  return (
    <footer data-theme="dark" className="relative overflow-hidden bg-carbon text-paper">
      <div className="shell pt-[clamp(4rem,9vw,8rem)] pb-6">
        <div className="grid-12 gap-y-10 border-t border-paper/15 pt-10">
          <div className="col-span-12 lg:col-span-8">
            <p className="font-label text-steel">Got a project?</p>
            <a
              href={`mailto:${company.email}`}
              className="display mt-4 inline-block text-[clamp(2.5rem,6.4vw,6rem)] leading-[0.88] transition-colors duration-300 hover:text-signal focus-visible:text-signal"
            >
              {company.email}
            </a>
          </div>
          <div className="col-span-12 self-end sm:col-span-6 lg:col-span-4">
            <p className="text-steel">
              {company.sales.name}, {company.sales.role}
            </p>
            <a
              href={company.sales.phoneHref}
              className="mt-1 inline-flex min-h-11 items-center text-lg text-paper underline decoration-paper/25 underline-offset-4 hover:decoration-signal"
            >
              {company.sales.phoneDisplay}
            </a>
          </div>
        </div>

        <div className="grid-12 mt-[clamp(3.5rem,7vw,6rem)] gap-y-12">
          <nav aria-label="Footer" className="col-span-6 md:col-span-3 lg:col-span-2">
            <p className="font-label text-steel">Index</p>
            <ul className="mt-4 grid gap-1">
              {[{ label: 'Home', href: routes.home }, ...primaryNav, { label: 'Contact', href: routes.contact }].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-9 items-center text-paper/90 underline-offset-4 hover:text-signal hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-6 md:col-span-4 lg:col-span-3">
            <p className="font-label text-steel">Services</p>
            <ul className="mt-4 grid gap-1">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={serviceHref(service)}
                    className="inline-flex min-h-9 items-center text-paper/90 underline-offset-4 hover:text-signal hover:underline"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-12 md:col-span-5 lg:col-span-7">
            <p className="font-label text-steel">Offices</p>
            <ul className="mt-4 grid gap-x-[var(--grid-gap)] gap-y-6 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3">
              {locations.map((location) => (
                <li key={location.slug}>
                  <address className="not-italic">
                    <span className="block font-medium text-paper">{location.region}</span>
                    <span className="mt-1 block text-steel">
                      {location.street}
                      <br />
                      {location.city}, {location.province} {location.postalCode}
                    </span>
                  </address>
                  <a
                    href={location.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-micro mt-1 inline-flex min-h-9 items-center gap-1 text-paper/80 hover:text-signal"
                  >
                    Map <ArrowUpRight aria-hidden="true" className="size-3.5" />
                    <span className="sr-only">for {location.name} (opens Google Maps)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative mt-[clamp(4rem,8vw,7rem)] [container-type:inline-size]" aria-hidden="true">
          <div className="font-micro flex items-center justify-between gap-4 text-steel">
            <span>{formatCoordinates(headquarters.coordinates.lat, headquarters.coordinates.lng)}</span>
            <span className="hidden sm:block">Bradford · North Vancouver · Pompano Beach</span>
            <Route44Shield className="w-5 text-steel" />
          </div>
          <div className="mt-3 h-px w-full bg-paper/15" />
          {/* Sized so the letters span the container exactly (ink width ≈ 3.254em). */}
          <p className="display mt-2 -mb-[0.06em] -ml-[0.03em] text-[calc(100cqi/3.262)] leading-[0.8] tracking-[-0.015em] whitespace-nowrap">
            Route44
          </p>
        </div>

        <div className="font-micro mt-6 flex flex-col gap-4 border-t border-paper/15 pt-5 text-steel md:flex-row md:items-center md:justify-between">
          <p>
            © <CurrentYear fallback={BUILD_YEAR} /> {company.legalName}
          </p>
          <p className="md:text-center">{company.footerLine}</p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {company.socials.map((social) => (
              <li key={social.href}>
                <a href={social.href} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center hover:text-paper">
                  {social.label}
                </a>
              </li>
            ))}
            <li>
              <Link href={routes.privacy} className="inline-flex min-h-9 items-center hover:text-paper">
                Privacy
              </Link>
            </li>
            <li>
              <BackToTop className="inline-flex min-h-9 items-center gap-2 uppercase hover:text-paper" />
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
