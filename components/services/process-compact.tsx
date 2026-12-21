import Image from 'next/image'
import type { CSSProperties } from 'react'

import { RenderTag } from '@/components/ui/media-frame'
import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import { processStages } from '@/content/process'
import { cn } from '@/lib/cn'

/**
 * The six production stages as one compact strip (the homepage has the
 * scroll-driven version). On a service page, `highlight` marks the stages that
 * discipline covers, and the road under them turns orange.
 */
export function ProcessCompact({
  index,
  theme = 'dark',
  highlight,
  serviceName,
}: {
  index: string
  theme?: 'dark' | 'light'
  /** Stage numbers (e.g. `['03']`) covered by the current service. */
  highlight?: readonly string[]
  serviceName?: string
}) {
  const dark = theme === 'dark'
  const total = String(processStages.length).padStart(2, '0')
  const marked = highlight && highlight.length > 0 ? highlight : null
  const everyStage = marked !== null && marked.length === processStages.length

  return (
    <section
      data-theme={theme}
      aria-labelledby="process-title"
      className={cn('section-y relative', dark ? 'bg-carbon text-paper' : 'bg-paper text-carbon')}
    >
      <div className="shell">
        <div className="grid-12 items-end gap-y-8">
          <div className="col-span-12 lg:col-span-7">
            <SectionLabel index={index}>Production sequence</SectionLabel>
            <RevealLines
              id="process-title"
              className="display mt-6 text-[clamp(2.75rem,7vw,7.5rem)] leading-[0.86]"
              lines={['Concept to', <>activation<span className="text-signal">.</span></>]}
            />
          </div>
          <div className="col-span-12 lg:col-span-4 lg:col-start-9">
            <p data-reveal="up" className={dark ? 'text-paper/75' : 'text-ink-muted'}>
              Six stages, one team. Design, fabrication, transport and installation are handled end to end, so the
              drawings and the build stay connected.
            </p>
            {marked && serviceName ? (
              <p
                data-reveal="up"
                style={{ '--i': 1 } as CSSProperties}
                className={cn('font-micro mt-5 flex items-start gap-2.5', dark ? 'text-steel' : 'text-ink-muted')}
              >
                <span aria-hidden="true" className="mt-[0.2em] size-2 shrink-0 bg-signal" />
                <span>
                  {serviceName}:{' '}
                  {everyStage ? 'every stage, end to end' : `stage${marked.length > 1 ? 's' : ''} ${marked.join(' & ')}`}
                </span>
              </p>
            ) : null}
          </div>
        </div>

        <ol className="mt-[clamp(3rem,6vw,5rem)] grid grid-cols-2 gap-x-[var(--grid-gap)] gap-y-12 md:grid-cols-3 lg:grid-cols-6 lg:gap-x-0">
          {processStages.map((stage, position) => {
            const active = marked?.includes(stage.number) ?? false
            const nextActive = marked?.includes(processStages[position + 1]?.number ?? '') ?? false
            return (
              <li
                key={stage.number}
                data-reveal="up"
                style={{ '--i': position } as CSSProperties}
                className="@container flex flex-col lg:pr-[var(--grid-gap)]"
              >
                {/* The road: a marker per stage, dashed between them, orange where this service runs. */}
                <div aria-hidden="true" className="flex items-center gap-2">
                  <span
                    className={cn(
                      'size-3 shrink-0 ring-1 ring-current ring-inset',
                      active ? 'bg-signal text-signal' : dark ? 'text-paper/50' : 'text-carbon/45',
                    )}
                  />
                  <span
                    className={cn(
                      'h-0.5 flex-1',
                      active && (nextActive || position === processStages.length - 1)
                        ? 'bg-signal'
                        : dark
                          ? 'bg-[repeating-linear-gradient(to_right,rgb(244_243_239/0.3)_0_14px,transparent_14px_24px)]'
                          : 'bg-[repeating-linear-gradient(to_right,rgb(11_11_11/0.28)_0_14px,transparent_14px_24px)]',
                      position === processStages.length - 1 && !active && 'lg:hidden',
                    )}
                  />
                </div>

                <p className={cn('font-micro mt-4 flex items-center justify-between gap-3', dark ? 'text-steel' : 'text-ink-muted')}>
                  <span className="tabular">
                    {stage.number} / {total}
                  </span>
                  {active && !everyStage ? (
                    <span className={dark ? 'text-signal' : 'text-signal-deep'}>This service</span>
                  ) : null}
                </p>

                <div className="relative mt-3 aspect-[4/5] overflow-hidden bg-graphite">
                  <Image
                    src={stage.media.src}
                    alt={stage.media.alt}
                    fill
                    placeholder="blur"
                    quality={70}
                    sizes="(min-width: 1920px) 300px, (min-width: 1024px) 15vw, (min-width: 768px) 30vw, 46vw"
                    className="object-cover"
                  />
                  {stage.media.kind === 'render' ? <RenderTag /> : null}
                </div>

                {/* Sized to the column so "Transportation" (6.34em) always fits. */}
                <h3 className="mt-5 text-[length:min(clamp(1.5rem,2.1vw,2rem),calc(100cqi/6.65))] leading-[0.9]">
                  <span className="sr-only">Stage {stage.number}: </span>
                  {stage.name}
                </h3>
                <p className={cn('mt-2 text-[0.9375rem] font-medium leading-snug', dark ? 'text-paper' : 'text-carbon')}>
                  {stage.line}
                </p>
                <p className={cn('mt-1.5 text-sm leading-snug', dark ? 'text-paper/65' : 'text-ink-muted')}>{stage.detail}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
