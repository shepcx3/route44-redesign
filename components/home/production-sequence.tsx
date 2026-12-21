import type { CSSProperties } from 'react'
import Image from 'next/image'

import { SequenceScroller } from '@/components/home/sequence-scroller'
import { CropMarks } from '@/components/ui/crop-marks'
import { RenderTag } from '@/components/ui/media-frame'
import { SectionLabel } from '@/components/ui/section-label'
import { company } from '@/content/company'
import { processStages } from '@/content/process'

/**
 * H — Production sequence, 01 Concept → 06 Activation.
 * Vertical by default; SequenceScroller upgrades it to a scroll-scrubbed
 * horizontal track on large screens.
 */
export function ProductionSequence() {
  const total = String(processStages.length).padStart(2, '0')

  return (
    <SequenceScroller
      id="process"
      data-theme="dark"
      aria-labelledby="process-title"
      className="r44-seq relative bg-carbon text-paper"
    >
      <div data-seq-sticky className="r44-seq-sticky">
        <div data-seq-track className="r44-seq-track">
          <header className="r44-seq-intro">
            <SectionLabel index="04">Production sequence</SectionLabel>
            <h2 id="process-title" className="display mt-6 text-[clamp(3.25rem,8.6vw,9rem)] leading-[0.84]">
              How it
              <br />
              gets made<span className="text-signal">.</span>
            </h2>
            <p className="mt-8 max-w-[26rem] text-paper/75">{company.endToEnd}</p>
            <p aria-hidden="true" className="r44-seq-hint font-label mt-10 items-center gap-3 text-steel">
              Keep scrolling
              <span className="r44-seq-hint-line h-px w-16 bg-signal" />
            </p>
          </header>

          <ol className="r44-seq-stages">
            {processStages.map((stage, index) => (
              <li
                key={stage.number}
                id={`stage-${stage.number}`}
                data-seq-stage
                className="r44-seq-stage [container-type:inline-size]"
                style={{ '--stage': index } as CSSProperties}
              >
                <div className="flex items-baseline justify-between gap-4 border-b border-paper/15 pb-3">
                  <span className="font-label tabular text-signal">
                    Stage {stage.number} / {total}
                  </span>
                  <span className="font-micro text-steel">Fig. {stage.number}</span>
                </div>

                <figure className="mt-5">
                  <div data-reveal="image" className="r44-seq-media relative overflow-hidden bg-graphite">
                    <Image
                      src={stage.media.src}
                      alt={stage.media.alt}
                      fill
                      placeholder="blur"
                      sizes="(min-width: 1024px) 46vw, 100vw"
                      quality={70}
                      className="object-cover"
                    />
                    {stage.media.kind === 'render' ? <RenderTag /> : null}
                    <CropMarks className="text-paper/70" inset="0.75rem" />
                  </div>
                  <figcaption className="font-micro mt-3 text-steel">{stage.caption}</figcaption>
                </figure>

                <div className="r44-seq-copy mt-6 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-5">
                  <span aria-hidden="true" className="r44-seq-number display tabular text-paper/20">
                    {stage.number}
                  </span>
                  <div>
                    {/* Capped by the stage width so the longest name ("Transportation", 6.3em) never overflows. */}
                    <h3 className="display text-[length:min(clamp(2.4rem,4.4vw,4.5rem),calc((100cqi_-_clamp(3.75rem,9vw,6.5rem)_-_1.25rem)/6.5))] leading-[0.86]">
                      {stage.name}
                    </h3>
                    <p className="mt-3 text-lg font-medium text-paper">{stage.line}</p>
                    <p className="mt-2 max-w-[30rem] text-paper/70">{stage.detail}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <nav aria-label="Production stages" className="r44-seq-rail">
          <div className="r44-seq-road" aria-hidden="true">
            <span data-seq-fill className="r44-seq-fill" />
          </div>
          <ol className="r44-seq-markers">
            {processStages.map((stage) => (
              <li key={stage.number}>
                <a data-seq-marker href={`#stage-${stage.number}`} className="r44-seq-marker">
                  <span className="tabular">{stage.number}</span>
                  <span>{stage.name}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </SequenceScroller>
  )
}
