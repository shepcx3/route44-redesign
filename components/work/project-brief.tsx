import type { Route } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { SectionLabel } from '@/components/ui/section-label'
import { getService, serviceHref, serviceName } from '@/content/services'
import type { Project } from '@/content/types'
import { cn } from '@/lib/cn'

import { categoryLabel, clientLabel, pad } from './labels'
import { figureBreakdown, type Figure } from './project-figures'

/**
 * The project's one-line caption (the only narrative the archive holds) and a
 * ruled title block of facts: client, disciplines, services, figure count.
 * Disciplines link to the filtered archive, services to their pages.
 */
export function ProjectBrief({
  project,
  figures,
}: {
  project: Pick<Project, 'client' | 'caption' | 'categories' | 'services'>
  figures: readonly Figure[]
}) {
  const services = project.services.flatMap((slug) => {
    const service = getService(slug)
    return service ? [{ slug, name: serviceName(slug), href: serviceHref(service) }] : []
  })

  return (
    <section data-theme="dark" aria-labelledby="brief-title" className="relative bg-carbon text-paper">
      <div className="shell pt-[clamp(4.5rem,9vw,9rem)] pb-[var(--section-y)]">
        <div className="grid-12 gap-y-8">
          <SectionLabel index="01" as="h2" id="brief-title" className="col-span-12 self-start lg:col-span-3 lg:pt-[clamp(0.5rem,1.1vw,1.25rem)]">
            The project
          </SectionLabel>
          <p
            data-reveal="up"
            className="col-span-12 max-w-[34ch] text-[clamp(1.625rem,3.3vw,3.25rem)] leading-[1.1] tracking-[-0.012em] text-pretty lg:col-span-9"
          >
            {project.caption}
          </p>
        </div>

        <dl className="mt-[clamp(3.5rem,8vw,7rem)] grid border-t border-paper/20 sm:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,0.8fr)]">
          <SpecCell label="Client" index={1}>
            <p className="display text-[clamp(1.5rem,2.2vw,2.125rem)] leading-[0.95]">{clientLabel(project)}</p>
          </SpecCell>

          <SpecCell label="Discipline" index={2}>
            <ul className="space-y-1">
              {project.categories.map((category) => (
                <li key={category}>
                  <SpecLink href={`/work?category=${category}` as const}>{categoryLabel(category)}</SpecLink>
                </li>
              ))}
            </ul>
          </SpecCell>

          <SpecCell label="Services" index={3}>
            <ul className="space-y-1">
              {services.map((service) => (
                <li key={service.slug}>
                  <SpecLink href={service.href}>{service.name}</SpecLink>
                </li>
              ))}
            </ul>
          </SpecCell>

          <SpecCell label="Figures" index={4}>
            <p className="display tabular text-[clamp(2.5rem,4vw,3.75rem)] leading-[0.8]">{pad(figures.length)}</p>
            <p className="font-micro mt-3 text-steel">{figureBreakdown(figures)}</p>
          </SpecCell>
        </dl>
      </div>
    </section>
  )
}

function SpecCell({ label, index, children }: { label: string; index: number; children: ReactNode }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4 border-b border-paper/20 py-6 sm:py-7 lg:border-b-0 lg:px-6 lg:pb-2',
        // Hairline column rules on the wide title block; the first cell sits on the margin.
        index > 1 && 'lg:border-l',
        index === 1 && 'lg:pl-0',
        index % 2 === 0 && 'sm:border-l sm:pl-6 lg:pl-6',
      )}
    >
      <dt className="font-micro flex items-center justify-between text-steel">
        <span>{label}</span>
        <span aria-hidden="true" className="tabular text-steel">
          {pad(index)}
        </span>
      </dt>
      <dd>{children}</dd>
    </div>
  )
}

function SpecLink({ href, children }: { href: Route; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group/spec inline-flex min-h-10 items-center gap-2 font-display text-[clamp(1.25rem,1.6vw,1.5rem)] font-semibold tracking-[0.02em] uppercase transition-colors duration-300 hocus:text-signal"
    >
      <span className="underline decoration-paper/25 decoration-1 underline-offset-[0.22em] transition-[text-decoration-color] duration-300 group-hover/spec:decoration-signal">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="text-[0.8em] opacity-50 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/spec:translate-x-1 group-hover/spec:opacity-100"
      >
        →
      </span>
    </Link>
  )
}
