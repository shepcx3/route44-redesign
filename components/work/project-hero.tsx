import Image from 'next/image'
import { ViewTransition, type CSSProperties } from 'react'

import { Breadcrumbs, type Crumb } from '@/components/ui/breadcrumbs'
import { CropMarks } from '@/components/ui/crop-marks'
import type { Project } from '@/content/types'
import { cn } from '@/lib/cn'

import { clientLabel, pad } from './labels'
import { FULL_BLEED_MIN_WIDTH, type Figure } from './project-figures'

/**
 * Case-study opening: the cover edge to edge under a thin spec strip, with
 * the title set on carbon "label tape" over its lower edge. The cover shares
 * its view-transition name with the archive card, so it morphs into place.
 *
 * Covers too small to fill the screen sharply are mounted as a plate on the
 * blueprint grid instead, never upscaled past what the file can hold.
 */
export function ProjectHero({
  project,
  cover,
  crumbs,
  number,
  total,
}: {
  project: Pick<Project, 'slug' | 'client' | 'title'>
  cover: Figure
  crumbs: readonly Crumb[]
  number: number
  total: number
}) {
  const plate = cover.width < FULL_BLEED_MIN_WIDTH

  const image = (
    <ViewTransition name={`project-${project.slug}`} share="morph" default="none">
      <Image
        src={cover.src}
        alt={cover.alt}
        fill
        preload
        fetchPriority="high"
        quality={80}
        sizes={plate ? `min(100vw, ${cover.width}px)` : '100vw'}
        className="object-cover"
        style={cover.position ? { objectPosition: cover.position } : undefined}
      />
    </ViewTransition>
  )

  return (
    <section
      data-theme="dark"
      data-reveal-load=""
      aria-labelledby="project-title"
      className="relative flex flex-col bg-carbon pt-[var(--header-h)] text-paper"
    >
      {/* Spec strip */}
      <div className="border-b border-paper/12">
        <div className="shell font-micro flex min-h-11 items-center justify-between gap-x-6 gap-y-1 py-1.5 text-steel">
          <Breadcrumbs items={crumbs} className="min-w-0" />
          <p className="tabular hidden shrink-0 sm:block">
            No. <span className="text-paper">{pad(number)}</span> / {pad(total)}
          </p>
        </div>
      </div>

      <div
        className={cn(
          // A definite height (not flex-grow): the plate below sizes itself with container query units.
          'relative isolate flex min-h-[22rem] flex-col overflow-hidden lg:min-h-[34rem]',
          'h-[min(calc(100svh-var(--header-h)-2.75rem),150vw)] lg:h-[calc(100svh-var(--header-h)-2.75rem)]',
          plate && 'blueprint',
        )}
      >
        {plate ? (
          <>
            {/* Phones/tablets: plate above the title. lg+: plate fills the right of the stage and the
                title tape runs across its lower corner. */}
            <div className="relative min-h-0 flex-1 px-[var(--page-gutter)] pt-[4.5rem] pb-6 [container-type:size] lg:absolute lg:inset-y-0 lg:right-0 lg:w-[min(58%,64rem)] lg:flex-none lg:pt-[clamp(4.5rem,10svh,6.5rem)] lg:pb-[clamp(2rem,6svh,3.5rem)]">
              <div
                className="relative mx-auto lg:mr-0"
                style={
                  {
                    width: `min(100cqw, ${cover.ratio.toFixed(4)} * 100cqh, ${cover.width}px)`,
                    aspectRatio: `${cover.width} / ${cover.height}`,
                  } as CSSProperties
                }
              >
                <div className="absolute inset-0 overflow-hidden bg-graphite">{image}</div>
                <CropMarks className="text-paper/45" inset="-0.375rem" />
              </div>
            </div>
            <div className="hidden flex-1 lg:block" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 -z-10 bg-graphite">{image}</div>
            <div className="flex-1" />
          </>
        )}

        {/* Stage furniture: render label, full-frame button (enhanced by the lightbox). */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10">
          <div className="shell flex items-start justify-between gap-4 pt-4">
            {cover.render ? (
              <span className="font-micro bg-carbon/85 px-2 py-1 text-paper">Concept render</span>
            ) : (
              <span />
            )}
            <button
              type="button"
              data-lightbox-index={cover.index}
              aria-haspopup="dialog"
              className="font-micro pointer-events-auto hidden min-h-11 items-center gap-2.5 bg-carbon/85 px-3 text-paper ring-1 ring-paper/20 transition-colors duration-300 ring-inset hocus:bg-paper hocus:text-carbon in-[.js]:inline-flex"
            >
              <span>
                <span className="sr-only">View </span>Fig. {cover.number}
                <span className="hidden sm:inline"> — full frame</span>
                <span className="sr-only sm:hidden"> full frame</span>
              </span>
              <FrameGlyph />
            </button>
          </div>
        </div>

        {/* Title on label tape */}
        <div className="relative z-10 shell pb-[clamp(1.25rem,3.5svh,2.75rem)]" data-reveal="up">
          <p className="font-label flex flex-wrap items-stretch">
            <span className="tabular bg-carbon px-2.5 py-1.5 text-signal">No. {pad(number)}</span>
            <span className="bg-signal px-2.5 py-1.5 text-carbon">{clientLabel(project)}</span>
          </p>
          <h1
            id="project-title"
            className="display mt-2 max-w-[22ch] text-[clamp(2.75rem,min(9vw,15svh),10.5rem)] leading-[0.98] tracking-[-0.015em]"
          >
            <span className="bg-carbon px-[0.12em] [box-decoration-break:clone] [-webkit-box-decoration-break:clone]">
              {project.title}
            </span>
          </h1>
        </div>
      </div>
    </section>
  )
}

function FrameGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M1.5 5.5v-4h4M10.5 1.5h4v4M14.5 10.5v4h-4M5.5 14.5h-4v-4" />
    </svg>
  )
}
