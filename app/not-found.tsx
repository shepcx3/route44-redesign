import type { Metadata } from 'next'
import Link from 'next/link'

import { ButtonLink } from '@/components/ui/button'
import { CropMarks } from '@/components/ui/crop-marks'
import { company } from '@/content/company'
import { primaryNav, routes } from '@/lib/routes'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
}

/** Custom 404: a detour sign. */
export default function NotFound() {
  return (
    <section
      data-theme="dark"
      aria-labelledby="not-found-title"
      className="blueprint relative flex min-h-svh items-center bg-carbon pt-32 pb-20 text-paper"
    >
      <div className="shell grid-12 items-end gap-y-12">
        <div className="col-span-12 lg:col-span-7">
          <p className="font-label flex items-center gap-3 text-steel">
            <span className="tabular text-signal">404</span>
            <span aria-hidden="true" className="h-px w-8 bg-current opacity-40" />
            <span>Page not found</span>
          </p>
          <h1 id="not-found-title" className="display mt-6 text-[clamp(4rem,14vw,14rem)] leading-[0.8] tracking-[-0.02em]">
            Off
            <br />
            route<span className="text-signal">.</span>
          </h1>
          <p className="mt-8 max-w-md text-lg text-paper/75">
            This page doesn’t exist, or it moved when the site was rebuilt. Pick a new direction below, or email{' '}
            <a href={`mailto:${company.email}`} className="text-paper underline decoration-signal underline-offset-4">
              {company.email}
            </a>
            .
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={routes.home}>Back to home</ButtonLink>
            <ButtonLink href={routes.contact} variant="outline">
              Start a project
            </ButtonLink>
          </div>
        </div>

        {/* Detour sign */}
        <nav aria-label="Detour" className="col-span-12 lg:col-span-4 lg:col-start-9">
          <div className="relative bg-signal p-6 text-carbon">
            <p className="display text-4xl leading-none">Detour</p>
            <div aria-hidden="true" className="hazard mt-4 h-3 opacity-90" />
            <ul className="mt-5 grid">
              {primaryNav.map((item, index) => (
                <li key={item.href} className="border-b border-carbon/25 last:border-b-0">
                  <ButtonLinkRow href={item.href} index={index + 1} label={item.label} />
                </li>
              ))}
            </ul>
            {/* The marks sit outside the sign: only where the page gutter has room for them. */}
            <CropMarks className="hidden text-paper/40 sm:block" inset="-0.75rem" />
          </div>
        </nav>
      </div>
    </section>
  )
}

function ButtonLinkRow({ href, index, label }: { href: (typeof primaryNav)[number]['href']; index: number; label: string }) {
  return (
    <Link
      href={href}
      className="group flex min-h-12 items-center justify-between gap-4 py-2 font-display text-2xl font-semibold uppercase"
    >
      <span className="flex items-baseline gap-3">
        <span className="font-label tabular">{String(index).padStart(2, '0')}</span>
        {label}
      </span>
      <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </Link>
  )
}
