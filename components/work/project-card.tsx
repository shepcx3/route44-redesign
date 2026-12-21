import Image from 'next/image'
import Link from 'next/link'
import { ViewTransition, type CSSProperties } from 'react'

import { RenderTag } from '@/components/ui/media-frame'
import { clientLabel, projectCategoryLabel } from '@/components/work/labels'
import type { Project } from '@/content/types'
import { cn } from '@/lib/cn'
import { routes } from '@/lib/routes'

/** The fields a card reads. Any `Project` fits; the archive passes a trimmed copy. */
export type ProjectCardData = Pick<Project, 'slug' | 'client' | 'title' | 'categories' | 'media'>

/**
 * Portfolio card. The cover image shares a view-transition name with the
 * case-study hero, so it morphs into place on navigation.
 */
export function ProjectCard({
  project,
  index,
  aspect = 'aspect-[4/5]',
  sizes,
  className,
  revealIndex = 0,
  priority = false,
  headingLevel = 'h3',
  reveal = true,
}: {
  project: ProjectCardData
  index?: number
  aspect?: string
  sizes: string
  className?: string
  revealIndex?: number
  priority?: boolean
  headingLevel?: 'h2' | 'h3'
  /** Curtain reveal on scroll (default). Off where another animation already introduces the card. */
  reveal?: boolean
}) {
  const cover = project.media[0]
  if (!cover) return null
  const Heading = headingLevel
  return (
    <Link
      href={routes.project(project.slug)}
      data-cursor="View"
      className={cn('group block', className)}
      transitionTypes={['nav-forward']}
    >
      <div
        className={cn('relative overflow-hidden bg-graphite', aspect)}
        data-reveal={reveal ? 'image' : undefined}
        style={reveal ? ({ '--i': revealIndex } as CSSProperties) : undefined}
      >
        <ViewTransition name={`project-${project.slug}`} share="morph" default="none">
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            sizes={sizes}
            preload={priority}
            className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.045]"
            style={cover.position ? { objectPosition: cover.position } : undefined}
          />
        </ViewTransition>
        {cover.kind === 'render' ? <RenderTag /> : null}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 ring-0 ring-signal transition-[box-shadow] duration-500 ring-inset group-hover:ring-2 group-focus-visible:ring-2"
        />
      </div>
      <div className="mt-4 flex items-start justify-between gap-4 border-t border-current/15 pt-3">
        <div className="min-w-0">
          <p className="font-micro opacity-65">{clientLabel(project)}</p>
          <Heading className="mt-1.5 text-[clamp(1.5rem,2.2vw,2.25rem)] leading-[0.95]">{project.title}</Heading>
        </div>
        <p className="font-micro shrink-0 pt-0.5 text-right opacity-65">
          {index !== undefined ? <span className="tabular block">{String(index).padStart(2, '0')}</span> : null}
          {projectCategoryLabel(project)}
        </p>
      </div>
    </Link>
  )
}
