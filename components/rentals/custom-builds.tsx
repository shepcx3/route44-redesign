import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'

import { RenderTag } from '@/components/ui/media-frame'
import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import { getProject } from '@/content/projects'
import { rentalLabel } from '@/content/rentals'
import { getService } from '@/content/services'
import { routes } from '@/lib/routes'

import { pad, rentalNumber, wrapTemplateRentals } from './rental-utils'

const BUILD_PROJECT = 'gay-lea-milk-and-cookie-delivery'

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
const countWord = (count: number) => WORDS[count] ?? String(count)

/**
 * Route44's own line — "Can’t find your ride? We build custom vehicles." —
 * with a build from the archive (design on screen, then the van in the
 * shop), and the wrap templates Route44 shares, for designers.
 */
export function CustomBuilds({ index }: { index: string }) {
  const vehicles = getService('vehicles-mobile-tours')
  const build = getProject(BUILD_PROJECT)
  // Design first, then the build: the render, then the shop photo.
  const frames = build ? [...build.media].sort((a, b) => Number(b.kind === 'render') - Number(a.kind === 'render')) : []

  return (
    <section data-theme="dark" aria-labelledby="custom-title" className="section-y relative bg-carbon text-paper">
      <div className="shell">
        <div className="grid-12 gap-y-14">
          <div className="col-span-12 lg:col-span-6">
            <SectionLabel index={index}>Custom builds</SectionLabel>
            <RevealLines
              id="custom-title"
              className="display mt-6 text-[clamp(3.25rem,8.5vw,9rem)] leading-[0.84]"
              lines={[
                'Can’t find',
                <>
                  your ride<span className="text-signal">?</span>
                </>,
              ]}
            />
            <Link
              href={routes.service('vehicles-mobile-tours')}
              className="group/build display mt-8 inline-flex items-center gap-4 text-[clamp(1.75rem,3.4vw,3.25rem)] leading-[0.95] text-signal"
            >
              <span className="underline decoration-signal/40 decoration-2 underline-offset-[0.18em] transition-colors duration-300 group-hocus/build:decoration-signal">
                We build custom vehicles.
              </span>
              <span
                aria-hidden="true"
                className="grid size-11 shrink-0 place-items-center bg-signal text-carbon transition-colors duration-300 group-hocus/build:bg-paper"
              >
                <ArrowRight className="size-5" strokeWidth={1.5} />
              </span>
            </Link>
            {vehicles ? (
              <p data-reveal="up" className="mt-8 max-w-[32rem] text-lg text-paper/75">
                {vehicles.intro[0]}
              </p>
            ) : null}
          </div>

          {build && frames.length > 0 ? (
            <figure className="col-span-12 self-end lg:col-span-6 lg:col-start-7">
              <div className="flex items-start gap-[var(--grid-gap)]">
                {frames.map((media, position) => {
                  const ratio = media.src.width / media.src.height
                  return (
                    <div
                      key={media.src.src}
                      className="min-w-0 [flex:var(--ratio)_1_0%]"
                      style={{ '--ratio': ratio } as CSSProperties}
                    >
                      <div
                        data-reveal="image"
                        className="relative overflow-hidden bg-graphite"
                        style={{ aspectRatio: ratio, '--i': position } as CSSProperties}
                      >
                        <Image
                          src={media.src}
                          alt={media.alt}
                          fill
                          placeholder="blur"
                          quality={80}
                          sizes="(min-width: 1920px) 640px, (min-width: 1024px) 33vw, 64vw"
                          className="object-cover"
                        />
                        {media.kind === 'render' ? <RenderTag /> : null}
                      </div>
                      <p aria-hidden="true" className="font-micro mt-3 text-steel">
                        <span className="tabular text-signal">Fig. {position === 0 ? 'A' : 'B'}</span>{' '}
                        {media.kind === 'render' ? 'Design' : 'Build'}
                      </p>
                    </div>
                  )
                })}
              </div>
              <figcaption className="mt-5 border-t border-paper/15 pt-4 text-sm leading-relaxed text-paper/70">
                <Link
                  href={routes.project(build.slug)}
                  className="font-label mb-1 inline-flex min-h-11 items-center gap-2 text-paper transition-colors hocus:text-signal"
                >
                  {build.client} — {build.title}
                  <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
                </Link>
                <span className="block">{build.caption}</span>
              </figcaption>
            </figure>
          ) : null}
        </div>

        {wrapTemplateRentals.length > 0 ? (
          <div className="grid-12 mt-[clamp(5rem,10vw,9rem)] gap-y-10 border-t border-paper/15 pt-8">
            <div className="col-span-12 lg:col-span-4">
              <h3 id="wrap-templates" className="display text-[clamp(2rem,3.6vw,3.5rem)] leading-[0.9]">
                Wrap templates
              </h3>
              <p className="mt-4 max-w-[24rem] text-paper/70">
                Designing a wrap? Route44 shares templates for {countWord(wrapTemplateRentals.length)} of its rentals.
                Each link opens Route44’s shared files in a new tab.
              </p>
            </div>
            <ul
              aria-labelledby="wrap-templates"
              className="col-span-12 border-t border-paper/30 lg:col-span-7 lg:col-start-6"
            >
              {wrapTemplateRentals.map((rental) => (
                <li key={rental.slug} className="border-b border-paper/15">
                  <a
                    href={rental.wrapTemplateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/wrap grid min-h-16 grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-x-4 py-3 sm:grid-cols-[4.5rem_minmax(0,1fr)_auto]"
                  >
                    <span aria-hidden="true" className="font-label tabular text-signal">
                      No. {pad(rentalNumber(rental))}
                    </span>
                    <span className="min-w-0">
                      <span className="display block text-[clamp(1.375rem,2.2vw,2rem)] leading-[0.95] transition-colors duration-300 group-hocus/wrap:text-signal">
                        {rentalLabel(rental)}
                      </span>
                      <span className="font-micro mt-1 block text-steel">
                        Wrap template<span className="sr-only"> (opens in a new tab)</span>
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="grid size-11 place-items-center ring-1 ring-paper/35 transition-colors duration-300 ring-inset group-hocus/wrap:bg-signal group-hocus/wrap:text-carbon group-hocus/wrap:ring-signal"
                    >
                      <ArrowUpRight className="size-5" strokeWidth={1.5} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  )
}
