import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { RailControls } from '@/components/home/rail-controls'
import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import { ProjectCard } from '@/components/work/project-card'
import type { Project, Service } from '@/content/types'
import { routes } from '@/lib/routes'

/** Projects that used this discipline, on a native, swipeable rail. */
export function RelatedWork({
  service,
  projects,
  index,
  id,
}: {
  service: Service
  projects: readonly Project[]
  index: string
  id: string
}) {
  if (projects.length === 0) return null
  const railId = `${id}-rail`

  return (
    <section
      id={id}
      data-theme="dark"
      aria-labelledby={`${id}-title`}
      className="section-y relative scroll-mt-16 overflow-hidden bg-carbon text-paper"
    >
      <div className="shell">
        <div className="grid-12 items-end gap-y-8">
          <div className="col-span-12 lg:col-span-8">
            <SectionLabel index={index}>Related work</SectionLabel>
            <RevealLines
              id={`${id}-title`}
              className="display mt-6 text-[clamp(2.75rem,7vw,7.5rem)] leading-[0.86]"
              lines={['Made by', <>Route44<span className="text-signal">.</span></>]}
            />
          </div>
          <p data-reveal="up" className="col-span-12 max-w-sm text-paper/75 lg:col-span-4">
            Selected projects that called on {service.name.toLowerCase()}, from the Route44 archive.
          </p>
        </div>

        <div className="mt-[clamp(2.5rem,5vw,4rem)] flex items-center justify-between gap-6 border-t border-paper/15 pt-6">
          <p className="font-label text-steel">
            <span className="tabular text-paper">{String(projects.length).padStart(2, '0')}</span> projects
          </p>
          <RailControls targetId={railId} label="Scroll related projects" />
        </div>
      </div>

      <ul
        id={railId}
        aria-label={`Projects using ${service.name}`}
        className="r44-rail no-scrollbar mt-8 flex snap-x snap-mandatory gap-[var(--grid-gap)] overflow-x-auto overscroll-x-contain"
      >
        {projects.map((project, position) => (
          <li key={project.slug} className="w-[min(78vw,22rem)] shrink-0 snap-start md:w-[clamp(18rem,28vw,27rem)]">
            <ProjectCard
              project={project}
              index={position + 1}
              revealIndex={position}
              sizes="(min-width: 768px) 28vw, 78vw"
            />
          </li>
        ))}
      </ul>

      <div className="shell mt-[clamp(2.5rem,5vw,4rem)]">
        <Link
          href={routes.work}
          className="group font-label inline-flex min-h-11 items-center gap-3 border-b border-paper/40 pb-1 transition-colors hocus:border-signal hocus:text-signal"
        >
          All work
          <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-500 group-hover:translate-x-1.5" />
        </Link>
      </div>
    </section>
  )
}
