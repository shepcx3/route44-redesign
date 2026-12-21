import Image from 'next/image'
import type { CSSProperties } from 'react'

import { CropMarks } from '@/components/ui/crop-marks'
import { RenderTag } from '@/components/ui/media-frame'
import { SectionLabel } from '@/components/ui/section-label'
import { cn } from '@/lib/cn'

import { pad } from './labels'
import { figureKindLabel, type Figure, type FigureOrientation } from './project-figures'

/** Columns (of 12) a figure takes, by shape. Every frame keeps its own proportions: no crops in the gallery. */
const SPAN_LG: Record<FigureOrientation, number> = { portrait: 5, square: 6, landscape: 8, wide: 9 }
const SPAN_MD: Record<FigureOrientation, number> = { portrait: 7, square: 8, landscape: 10, wide: 11 }

interface Placement {
  figure: Figure
  /** `start / span n` on the 12-column grid. */
  lg: string
  md: string
  /** Hugs the right margin rather than the left. */
  end: boolean
  /** Second figure of a pair: set lower than the first. */
  dropped: boolean
}

/**
 * Art direction for two or more figures. Two frames share a row when their
 * widths fit the 12 columns (the second dropped lower); otherwise single
 * frames zigzag from margin to margin.
 */
function layout(figures: readonly Figure[]): Placement[][] {
  const rows: Placement[][] = []
  let i = 0
  let slot = 0
  while (i < figures.length) {
    const first = figures[i]!
    const second = figures[i + 1]
    const spanA = SPAN_LG[first.orientation]
    const spanB = second ? SPAN_LG[second.orientation] : 0
    const rowStartsLeft = rows.length % 2 === 0

    if (second && spanA + spanB <= 12) {
      // Pair: lead frame on one margin, partner on the other, dropped.
      const a = place(first, rowStartsLeft ? 1 : 13 - spanA, spanA, !rowStartsLeft, slot)
      const b = place(second, rowStartsLeft ? 13 - spanB : 1, spanB, rowStartsLeft, slot + 1)
      rows.push([a, { ...b, dropped: true }])
      i += 2
      slot += 2
    } else {
      // Single: alternate margins, nudged one column in on every other pass.
      const inset = rows.length % 4 >= 2 ? 1 : 0
      const start = rowStartsLeft ? 1 + inset : 13 - spanA - inset
      rows.push([place(first, start, spanA, !rowStartsLeft, slot)])
      i += 1
      slot += 1
    }
  }
  return rows
}

function place(figure: Figure, lgStart: number, lgSpan: number, end: boolean, slot: number): Placement {
  const mdSpan = SPAN_MD[figure.orientation]
  const mdEnd = slot % 2 === 1
  return {
    figure,
    lg: `${lgStart} / span ${lgSpan}`,
    md: `${mdEnd ? 13 - mdSpan : 1} / span ${mdSpan}`,
    end,
    dropped: false,
  }
}

export function ProjectGallery({ figures }: { figures: readonly Figure[] }) {
  const single = figures.length === 1
  return (
    <section data-theme="light" aria-labelledby="figures-title" className="relative bg-paper text-carbon">
      <div className="shell section-y">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-carbon pb-4">
          <SectionLabel index="02" as="h2" id="figures-title">
            Figures
          </SectionLabel>
          <p className="font-micro tabular text-ink-muted">
            {pad(figures.length)} {single ? 'frame, uncropped' : 'frames, uncropped'}
            <span className="hidden in-[.js]:inline"> — select to enlarge</span>
          </p>
        </div>

        {single ? <SinglePlate figure={figures[0]!} /> : <FigureRows rows={layout(figures)} />}
      </div>
    </section>
  )
}

/** One-image projects: the full frame mounted like a proof on the sheet, crop marks at the trim. */
function SinglePlate({ figure }: { figure: Figure }) {
  const maxWidth = Math.round(figure.width * 1.25)
  return (
    <figure
      className="mx-auto mt-[clamp(3.5rem,7vw,6rem)]"
      style={{ width: `min(100%, ${maxWidth}px, calc(76svh * ${figure.ratio.toFixed(4)}))` }}
    >
      <div className="relative">
        <FigureFrame figure={figure} sizes={`min(92vw, ${maxWidth}px, ${Math.round(76 * figure.ratio)}vh)`} />
        <CropMarks className="text-carbon/50" inset="-0.375rem" />
      </div>
      <FigureCaption figure={figure} />
    </figure>
  )
}

function FigureRows({ rows }: { rows: Placement[][] }) {
  return (
    <div className="mt-[clamp(3.5rem,7vw,6rem)] space-y-[clamp(3.5rem,8vw,8rem)]">
      {rows.map((row, r) => (
        <div key={r} className="grid-12 items-start gap-y-[clamp(3.5rem,8vw,8rem)]">
          {row.map(({ figure, lg, md, end, dropped }) => {
            const narrowOnPhone = figure.orientation === 'portrait'
            return (
              <figure
                key={figure.index}
                className={cn(
                  'w-full',
                  narrowOnPhone ? 'col-span-10' : 'col-span-12',
                  narrowOnPhone && figure.index % 2 === 1 && 'col-start-3',
                  'md:[grid-column:var(--md)] lg:[grid-column:var(--lg)]',
                  end ? 'lg:justify-self-end' : 'lg:justify-self-start',
                  dropped && 'lg:mt-[clamp(5rem,11vw,11rem)]',
                )}
                style={
                  {
                    '--md': md,
                    '--lg': lg,
                    // Never shown much larger than the file can hold.
                    maxWidth: `${Math.round(figure.width * 1.25)}px`,
                  } as CSSProperties
                }
              >
                <FigureFrame figure={figure} sizes={sizesFor(lg, md)} />
                <FigureCaption figure={figure} />
              </figure>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function sizesFor(lg: string, md: string): string {
  const span = (value: string) => Number(value.split('span ')[1] ?? 12)
  return `(min-width: 1024px) ${Math.round((span(lg) / 12) * 96)}vw, (min-width: 768px) ${Math.round((span(md) / 12) * 94)}vw, 92vw`
}

function FigureFrame({ figure, sizes }: { figure: Figure; sizes: string }) {
  return (
    <div
      data-reveal="image"
      className="group/fig relative overflow-hidden bg-paper-3"
      style={{ aspectRatio: `${figure.width} / ${figure.height}`, '--i': figure.index % 2 } as CSSProperties}
    >
      <Image
        src={figure.src}
        alt={figure.alt}
        fill
        sizes={sizes}
        quality={80}
        className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover/fig:scale-[1.025]"
        style={figure.position ? { objectPosition: figure.position } : undefined}
      />
      {figure.render ? <RenderTag /> : null}
      {/* Opens the lightbox (project-lightbox.tsx). Hidden until JavaScript is available. */}
      <button
        type="button"
        data-lightbox-index={figure.index}
        data-cursor="Enlarge"
        aria-haspopup="dialog"
        className="absolute inset-0 z-[3] hidden cursor-zoom-in ring-signal ring-inset focus-visible:ring-4 focus-visible:outline-none in-[.js]:block"
      >
        <span className="sr-only">Enlarge figure {figure.number}</span>
      </button>
    </div>
  )
}

function FigureCaption({ figure }: { figure: Figure }) {
  return (
    <figcaption className="font-micro mt-3 flex items-baseline justify-between gap-4 border-t border-carbon/15 pt-3 text-ink-muted">
      <span className="tabular text-signal-deep">Fig. {figure.number}</span>
      <span>{figureKindLabel(figure)}</span>
    </figcaption>
  )
}
