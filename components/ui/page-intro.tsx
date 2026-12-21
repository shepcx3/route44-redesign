import type { ReactNode } from 'react'

import { Breadcrumbs, type Crumb } from '@/components/ui/breadcrumbs'
import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import { cn } from '@/lib/cn'

/**
 * Opening block for inner pages: breadcrumb, technical label, oversized
 * title (art-directed lines), lede and an optional meta rail.
 */
export function PageIntro({
  breadcrumbs,
  index,
  label,
  title,
  lede,
  meta,
  aside,
  theme = 'dark',
  className,
  titleClassName,
  children,
}: {
  breadcrumbs: readonly Crumb[]
  index?: string
  label: string
  /** One entry per visual line. */
  title: readonly ReactNode[]
  lede?: ReactNode
  /** Small technical facts shown on the rule under the intro. */
  meta?: readonly ReactNode[]
  /** Optional content beside the lede on wide screens (e.g. a CTA). */
  aside?: ReactNode
  theme?: 'dark' | 'light'
  className?: string
  titleClassName?: string
  children?: ReactNode
}) {
  const dark = theme === 'dark'
  return (
    <section
      data-theme={theme}
      data-reveal-load=""
      aria-labelledby="page-title"
      className={cn(
        'relative pt-[clamp(8rem,15vw,12rem)] pb-[clamp(3rem,6vw,5rem)]',
        dark
          ? 'blueprint bg-carbon text-paper'
          : 'blueprint bg-paper text-carbon [--bp-line:rgb(11_11_11/0.05)]',
        className,
      )}
    >
      <div className="shell">
        <Breadcrumbs items={breadcrumbs} />
        <SectionLabel index={index} className="mt-10">
          {label}
        </SectionLabel>
        <RevealLines
          as="h1"
          id="page-title"
          lines={title}
          className={cn('display mt-6 text-[clamp(3.6rem,12.5vw,13.5rem)] leading-[0.82] tracking-[-0.02em]', titleClassName)}
        />
        {lede || aside ? (
          <div className="grid-12 mt-[clamp(2.5rem,5vw,4rem)] gap-y-8">
            {lede ? (
              <div
                data-reveal="up"
                className={cn('col-span-12 max-w-[38rem] text-lg md:col-span-7 lg:col-span-6', dark ? 'text-paper/80' : 'text-ink-muted')}
              >
                {lede}
              </div>
            ) : null}
            {aside ? (
              <div data-reveal="up" className="col-span-12 flex items-end md:col-span-5 md:col-start-8 md:justify-end lg:col-span-4 lg:col-start-9">
                {aside}
              </div>
            ) : null}
          </div>
        ) : null}
        {children}
        {meta && meta.length > 0 ? (
          <div
            className={cn(
              'font-micro mt-[clamp(2.5rem,5vw,4rem)] flex flex-wrap items-center gap-x-8 gap-y-2 border-t pt-4',
              dark ? 'border-paper/15 text-steel' : 'border-carbon/20 text-ink-muted',
            )}
          >
            {meta.map((item, i) => (
              <span key={i}>{item}</span>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}
