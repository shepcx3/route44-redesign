import Image from 'next/image'
import type { CSSProperties } from 'react'

import { CropMarks, RegistrationMark } from '@/components/ui/crop-marks'
import { RenderTag } from '@/components/ui/media-frame'
import { SectionLabel } from '@/components/ui/section-label'
import type { Service } from '@/content/types'

/**
 * The service's photographs laid out like a contact sheet: every frame keeps
 * its own proportions (nothing is cropped, so dimensioned renders stay
 * legible) and all frames in the row share one height. Renders carry a tag.
 */
export function ServiceMedia({ service, index }: { service: Service; index: string }) {
  const media = service.media
  if (media.length === 0) return null
  const totalRatio = media.reduce((sum, item) => sum + item.src.width / item.src.height, 0)

  return (
    <section data-theme="light" aria-labelledby="media-title" className="section-y relative bg-paper text-carbon">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-carbon/20 pb-4">
          <SectionLabel as="h2" id="media-title" index={index}>
            Contact sheet — {service.name}
          </SectionLabel>
          <p className="font-micro tabular flex items-center gap-3 text-ink-muted">
            <span>
              {String(media.length).padStart(2, '0')} frames · {media.filter((item) => item.kind === 'render').length > 0
                ? 'photographs & concept renders'
                : 'photographs'}
            </span>
            <RegistrationMark className="size-4 text-carbon/40" />
          </p>
        </div>

        <div className="mt-[clamp(2rem,4vw,3.5rem)] flex flex-col gap-x-[var(--grid-gap)] gap-y-12 md:flex-row md:items-start">
          {media.map((item, position) => {
            const ratio = item.src.width / item.src.height
            const share = ratio / totalRatio
            return (
              <figure
                key={item.src.src}
                className="min-w-0 md:[flex:var(--ratio)_1_0%]"
                style={{ '--ratio': ratio } as CSSProperties}
              >
                <div className="relative">
                  <div
                    data-reveal="image"
                    style={{ '--i': position, aspectRatio: `${item.src.width} / ${item.src.height}` } as CSSProperties}
                    className="relative overflow-hidden bg-paper-3"
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      placeholder="blur"
                      quality={80}
                      sizes={`(min-width: 1920px) ${Math.round(share * 1800)}px, (min-width: 768px) ${Math.round(share * 94)}vw, 100vw`}
                      className="object-cover"
                    />
                    {item.kind === 'render' ? <RenderTag /> : null}
                  </div>
                  {position === 0 ? <CropMarks className="hidden text-carbon/45 sm:block" /> : null}
                </div>
                <figcaption className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 border-t border-carbon/15 pt-3">
                  <span className="font-micro tabular text-signal-deep">
                    Fig. {service.number}.{position + 1}
                  </span>
                  {/* The alt text already describes the frame to assistive tech. */}
                  <span aria-hidden="true" className="font-mono text-[0.75rem] leading-relaxed text-ink-muted">
                    {item.alt}
                  </span>
                </figcaption>
              </figure>
            )
          })}
        </div>
      </div>
    </section>
  )
}
