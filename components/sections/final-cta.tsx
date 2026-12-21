import type { Route } from 'next'

import { ButtonAnchor, ButtonLink } from '@/components/ui/button'
import { RevealLines } from '@/components/ui/reveal-lines'
import { company } from '@/content/company'
import { formatAddress, headquarters } from '@/content/locations'
import { routes } from '@/lib/routes'

interface FinalCtaProps {
  index?: string
  label?: string
  /** Two art-directed lines. */
  lines?: readonly [string, string]
  body?: string
  primary?: { label: string; href: Route }
}

/** M — The closing call to action, set like an oversized shipping label. Reused at the end of inner pages. */
export function FinalCta({
  index = '09',
  label = 'Start a project',
  lines = ['Have something', 'big in mind?'],
  body = 'Tell us what you’re building, where it needs to be and when. The more you share, the faster we can scope it.',
  primary = { label: 'Start a project', href: routes.contact },
}: FinalCtaProps = {}) {
  return (
    <section
      data-theme="light"
      data-surface="signal"
      aria-labelledby="cta-title"
      className="relative overflow-hidden bg-signal text-carbon"
    >
      <div className="shell section-y">
        <p className="font-label flex items-center gap-3">
          {index ? <span className="tabular">{index}</span> : null}
          {index ? <span aria-hidden="true" className="h-px w-8 bg-current opacity-50" /> : null}
          <span>{label}</span>
        </p>

        <RevealLines
          id="cta-title"
          className="display mt-8 text-[clamp(3.6rem,13.2vw,17rem)] leading-[0.82] tracking-[-0.02em]"
          lines={lines}
        />

        <div className="mt-[clamp(3rem,7vw,6rem)] grid gap-10 border-t border-carbon pt-8 lg:grid-cols-12 lg:gap-x-[var(--grid-gap)]">
          <div className="lg:col-span-6">
            <p className="display text-[clamp(1.75rem,3vw,2.75rem)] leading-[0.95]">{company.tagline}</p>
            <p className="mt-4 max-w-md text-carbon/80">{body}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={primary.href} variant="carbon">
                {primary.label}
              </ButtonLink>
              <ButtonAnchor href={`mailto:${company.email}`} variant="outline-dark">
                {company.email}
              </ButtonAnchor>
            </div>
          </div>

          {/* Shipping-label detail: the real HQ address. */}
          <div aria-hidden="true" className="hidden lg:col-span-4 lg:col-start-9 lg:block">
            <div className="font-micro border-2 border-carbon">
              <div className="flex items-center justify-between border-b-2 border-carbon px-4 py-2">
                <span>Ship to</span>
                <span>Route 44 · HQ</span>
              </div>
              <div className="px-4 py-4 text-[0.8125rem] leading-relaxed">
                <p className="font-semibold">{company.legalName}</p>
                <p>{formatAddress(headquarters)}</p>
              </div>
              <div className="flex items-end justify-between gap-4 border-t-2 border-carbon px-4 py-3">
                <span className="r44-barcode h-10 flex-1" />
                <span className="tabular">44°N</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="hazard h-3 w-full" />
    </section>
  )
}
