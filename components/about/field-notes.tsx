import Image from 'next/image'
import type { CSSProperties } from 'react'

import { RailControls } from '@/components/home/rail-controls'
import { SectionLabel } from '@/components/ui/section-label'
import { fieldNotes } from '@/content/about'

/** A contact-sheet strip of shop and road photography. */
export function FieldNotes() {
  return (
    <section data-theme="dark" aria-labelledby="field-notes-title" className="section-y overflow-hidden bg-carbon text-paper">
      <div className="shell flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <SectionLabel index="04">Field notes</SectionLabel>
          <h2 id="field-notes-title" className="display mt-6 text-[clamp(3rem,8vw,8.5rem)] leading-[0.84]">
            Shop &amp; road
          </h2>
        </div>
        <RailControls targetId="field-notes" label="Scroll photos" />
      </div>

      {/* Focusable so keyboard users can scroll it with the arrow keys (it holds no links). */}
      <ul
        id="field-notes"
        tabIndex={0}
        aria-label="Photos from the shop and the road"
        className="r44-rail no-scrollbar mt-[clamp(2.5rem,5vw,4rem)] flex snap-x snap-mandatory items-end gap-[var(--grid-gap)] overflow-x-auto overscroll-x-contain"
      >
        {fieldNotes.map((note, index) => {
          const landscape = note.src.width > note.src.height
          return (
            <li
              key={note.caption}
              className="shrink-0 snap-start"
              style={{ '--i': index } as CSSProperties}
            >
              <figure>
                <div
                  className={
                    landscape
                      ? 'relative aspect-[4/3] w-[min(86vw,34rem)] overflow-hidden bg-graphite'
                      : 'relative aspect-[3/4] w-[min(64vw,20rem)] overflow-hidden bg-graphite'
                  }
                >
                  <Image
                    src={note.src}
                    alt={note.alt}
                    fill
                    placeholder="blur"
                    sizes={landscape ? '(min-width: 768px) 34rem, 86vw' : '(min-width: 768px) 20rem, 64vw'}
                    quality={70}
                    className="object-cover"
                  />
                </div>
                <figcaption className="font-micro mt-3 flex justify-between gap-4 text-steel">
                  <span className="tabular text-signal">Fig. {String(index + 1).padStart(2, '0')}</span>
                  <span>{note.caption}</span>
                </figcaption>
              </figure>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
