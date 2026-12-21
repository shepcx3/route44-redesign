import { ArrowUpRight } from 'lucide-react'
import type { CSSProperties } from 'react'

import { MediaFrame } from '@/components/ui/media-frame'
import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import { facilities, facilitiesDefinition } from '@/content/about'
import { locations } from '@/content/locations'
import { cn } from '@/lib/cn'

/** Facilities, opened with Route44's own dictionary entry. */
export function Facilities() {
  const d = facilitiesDefinition
  return (
    <section
      id="facilities"
      data-theme="light"
      aria-labelledby="facilities-title"
      className="section-y blueprint bg-paper-2 text-carbon [--bp-line:rgb(11_11_11/0.05)]"
    >
      <div className="shell">
        <div className="grid-12 items-end gap-y-10">
          <div className="col-span-12 lg:col-span-6">
            <SectionLabel index="03">Facilities</SectionLabel>
            <RevealLines
              id="facilities-title"
              className="display mt-6 text-[clamp(3rem,8vw,8.5rem)] leading-[0.84]"
              lines={['Where the', <>work happens<span className="text-signal">.</span></>]}
            />
          </div>
          {/* Dictionary entry, set like a reference manual. */}
          <dl data-reveal="up" className="col-span-12 border-l-2 border-carbon pl-6 lg:col-span-5 lg:col-start-8">
            <dt className="flex flex-wrap items-baseline gap-x-3">
              <span className="display text-4xl normal-case">{d.word}</span>
              <span className="font-mono text-sm text-ink-muted">{d.pronunciation}</span>
              <em className="text-ink-muted">{d.partOfSpeech}</em>
            </dt>
            <dd className="mt-3 text-lg">
              <span className="font-label mr-2 text-signal-deep">1.</span>
              {d.definition}
            </dd>
          </dl>
        </div>

        <ol className="mt-[clamp(3.5rem,7vw,6rem)] border-t border-carbon">
          {facilities.map((facility, index) => {
            const location = locations.find((l) => l.slug === facility.mapsLocationSlug)
            const hasMedia = facility.media.length > 0
            return (
              <li key={facility.slug} className="grid-12 gap-y-8 border-b border-carbon/20 py-[clamp(2.5rem,5vw,4.5rem)]">
                <div className="col-span-12 md:col-span-5 lg:col-span-4">
                  <p className="font-label tabular text-signal-deep">{String(index + 1).padStart(2, '0')}</p>
                  <h3 className="display mt-3 text-[clamp(2.25rem,4vw,3.75rem)] leading-[0.9]">{facility.name}</h3>
                  <address className="mt-4 text-ink-muted not-italic">
                    {facility.address.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                  {location ? (
                    <a
                      href={location.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-label mt-3 inline-flex min-h-11 items-center gap-2 transition-colors hocus:text-signal-deep"
                    >
                      Open in Google Maps
                      <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ) : null}
                  {location?.phone ? (
                    <a
                      href={location.phone.href}
                      className="mt-1 block w-fit underline decoration-carbon/30 underline-offset-4 hover:decoration-signal"
                    >
                      {location.phone.label}
                    </a>
                  ) : null}
                </div>

                <div className={cn('col-span-12 md:col-span-7', hasMedia ? 'lg:col-span-3' : 'lg:col-span-4')}>
                  <p className="text-lede">{facility.line}</p>
                  <p className="font-label mt-6 text-ink-muted">{facility.listTitle}</p>
                  <ul className="mt-3 border-t border-carbon/15">
                    {facility.list.map((item) => (
                      <li key={item} className="flex items-center gap-3 border-b border-carbon/15 py-2">
                        <span aria-hidden="true" className="size-1.5 bg-signal" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {hasMedia ? (
                  <div className="col-span-12 grid grid-cols-2 gap-[var(--grid-gap)] lg:col-span-5">
                    {facility.media.map((media, i) => (
                      <MediaFrame
                        key={i}
                        media={media}
                        reveal
                        revealIndex={i}
                        sizes="(min-width: 1024px) 20vw, 50vw"
                        className={cn('aspect-[4/5]', facility.media.length === 1 && 'col-span-2 aspect-[16/10]')}
                      />
                    ))}
                  </div>
                ) : (
                  <div
                    aria-hidden="true"
                    className="font-micro col-span-12 hidden min-h-48 flex-col justify-between border border-dashed border-carbon/30 p-5 text-ink-muted lg:col-span-4 lg:flex"
                    style={{ '--i': index } as CSSProperties}
                  >
                    <span>{facility.slug === 'north' ? 'Location: classified' : facility.address.join(' · ')}</span>
                    <span className="display text-[clamp(4rem,7vw,7rem)] leading-[0.8] text-carbon/10">
                      {facility.name.replace('Route44 ', '')}
                    </span>
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
