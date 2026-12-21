import Link from 'next/link'

import { SectionLabel } from '@/components/ui/section-label'
import type { Project } from '@/content/types'
import { cn } from '@/lib/cn'
import { routes } from '@/lib/routes'

import { ProjectCard } from './project-card'

/** Descending "stair" on wide screens; a swipeable rail on phones. */
const STEPS = ['md:mt-0', 'md:mt-[clamp(3rem,7vw,7rem)]', 'md:mt-[clamp(6rem,14vw,14rem)]'] as const

export function ProjectRelated({
  projects,
  numbers,
}: {
  projects: readonly Project[]
  /** Archive number per slug, printed on each card. */
  numbers: Readonly<Record<string, number>>
}) {
  if (projects.length === 0) return null
  return (
    <section data-theme="dark" aria-labelledby="related-title" className="relative bg-carbon text-paper">
      <div className="section-y">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-paper/15 pb-4">
            <SectionLabel index="03" as="h2" id="related-title">
              Related work
            </SectionLabel>
            <Link
              href={routes.work}
              className="font-label group/all -my-3 inline-flex min-h-11 items-center gap-2 text-steel transition-colors duration-300 hocus:text-paper"
            >
              Full archive
              <span aria-hidden="true" className="transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/all:translate-x-1">
                →
              </span>
            </Link>
          </div>
        </div>

        <ul
          className={cn(
            // Phones: rail that bleeds to the screen edges (r44-rail keeps the shell's inset).
            // md+: three columns stepping down.
            'r44-rail no-scrollbar mt-[clamp(2.5rem,6vw,5rem)] flex snap-x snap-mandatory gap-[var(--grid-gap)] overflow-x-auto overscroll-x-contain',
            'md:grid md:grid-cols-3 md:overflow-visible',
          )}
        >
          {projects.map((project, index) => (
            <li key={project.slug} className={cn('w-[78vw] max-w-[24rem] shrink-0 snap-start md:w-auto md:max-w-none', STEPS[index % STEPS.length])}>
              <ProjectCard
                project={project}
                index={numbers[project.slug]}
                aspect="aspect-[4/5]"
                sizes="(min-width: 768px) 31vw, 78vw"
                revealIndex={index}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
