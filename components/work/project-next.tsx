import Image from 'next/image'
import Link from 'next/link'
import { ViewTransition } from 'react'

import { CropMarks } from '@/components/ui/crop-marks'
import { RenderTag } from '@/components/ui/media-frame'
import { SectionLabel } from '@/components/ui/section-label'
import type { Project } from '@/content/types'
import { routes } from '@/lib/routes'

import { clientLabel, pad, projectCategoryList } from './labels'

/**
 * Oversized link to the next case study in archive order. Its cover peeks
 * in from the right edge and opens fully on hover or focus (fine pointers);
 * on touch it is shown whole. The cover carries the project's
 * view-transition name, so it morphs into the next hero.
 */
export function ProjectNext({ project, number, total }: { project: Project; number: number; total: number }) {
  const cover = project.media[0]
  return (
    <section data-theme="light" aria-labelledby="next-title" className="relative bg-paper text-carbon">
      <div className="shell pt-[clamp(4rem,8vw,7rem)] pb-[clamp(4.5rem,9vw,8rem)]">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-carbon pb-4">
          <SectionLabel index="04" as="h2" id="next-title">
            Next project
          </SectionLabel>
          <p className="font-micro tabular text-ink-muted">
            No. {pad(number)} / {pad(total)}
          </p>
        </div>

        <Link
          href={routes.project(project.slug)}
          transitionTypes={['nav-forward']}
          data-cursor="Next"
          className="group/next mt-[clamp(2rem,4vw,3.5rem)] grid grid-cols-1 items-end gap-x-[var(--grid-gap)] gap-y-8 lg:grid-cols-12"
        >
          <div className="lg:col-span-8">
            <p className="font-label text-ink-muted">
              <span className="sr-only">Next project: </span>
              {clientLabel(project)}
            </p>
            <p className="display mt-4 text-[clamp(3.25rem,9.5vw,10.5rem)] leading-[0.84] tracking-[-0.02em]">
              {project.title}
              <span
                aria-hidden="true"
                className="ml-[0.18em] inline-block text-signal transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover/next:translate-x-[0.12em] group-focus-visible/next:translate-x-[0.12em]"
              >
                →
              </span>
            </p>
            <p className="font-micro mt-6 text-ink-muted">{projectCategoryList(project)}</p>
          </div>

          {cover ? (
            <div className="relative lg:col-span-4">
              {/* The frame is drawn in full; the cover slides out of it on hover or focus. */}
              <div className="relative">
                <div className="relative aspect-[16/9] overflow-hidden bg-paper-3 transition-[clip-path] duration-[900ms] ease-[var(--ease-out-expo)] lg:aspect-[4/5] pointer-fine:[clip-path:inset(0_0_0_58%)] pointer-fine:group-hover/next:[clip-path:inset(0)] pointer-fine:group-focus-visible/next:[clip-path:inset(0)]">
                  <ViewTransition name={`project-${project.slug}`} share="morph" default="none">
                    <Image
                      src={cover.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 32vw, 92vw"
                      className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover/next:scale-[1.04]"
                      style={cover.position ? { objectPosition: cover.position } : undefined}
                    />
                  </ViewTransition>
                  {cover.kind === 'render' ? <RenderTag /> : null}
                </div>
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 hidden ring-1 ring-carbon/20 ring-inset pointer-fine:block" />
                <CropMarks className="text-carbon/45" inset="-0.375rem" />
              </div>
              <p aria-hidden="true" className="font-micro mt-3 flex justify-between gap-4 text-ink-muted">
                <span className="tabular text-signal-deep">No. {pad(number)}</span>
                <span>Cover</span>
              </p>
            </div>
          ) : null}
        </Link>
      </div>
    </section>
  )
}
