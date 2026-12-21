import type { CSSProperties } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { MediaFrame } from '@/components/ui/media-frame'
import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import { company } from '@/content/company'
import { routes } from '@/lib/routes'

import laserCutter from '@/assets/studio/laser-cutter.jpg'
import shopFloor from '@/assets/studio/shop-floor.jpg'
import uvPrinter from '@/assets/studio/uv-flatbed-printer.jpg'

const equipment = [
  'HP Latex roll-to-roll',
  'AGFA Anapurna UV flatbed',
  'Graphtec cutter',
  'Kongsberg router',
  'Vacuum forming',
  'Epilog Fusion Pro laser',
]

export function Statement() {
  return (
    <section data-theme="light" aria-labelledby="statement-title" className="section-y relative overflow-hidden bg-paper text-carbon">
      <div className="shell">
        <SectionLabel index="01">The production house</SectionLabel>
        <RevealLines
          id="statement-title"
          className="display mt-8 text-[clamp(3.1rem,10.4vw,12.5rem)] leading-[0.84] tracking-[-0.015em]"
          lines={[
            'From a sketch',
            <>
              to a show<span className="text-signal">stopper.</span>
            </>,
          ]}
        />

        <div className="grid-12 mt-[clamp(3.5rem,8vw,8rem)] gap-y-14">
          <figure className="col-span-12 md:col-span-6 lg:col-span-5">
            <MediaFrame
              media={{ src: shopFloor, alt: 'Route44 fabrication shop with workbenches, a cutting table and builds in progress.' }}
              sizes="(min-width: 1024px) 40vw, (min-width: 768px) 50vw, 100vw"
              className="r44-parallax aspect-[4/5]"
              reveal
            />
            <figcaption className="font-micro mt-3 flex justify-between text-ink-muted">
              <span>Fig. 01 — Fabrication shop</span>
              <span>Route44 HQ</span>
            </figcaption>
          </figure>

          <div className="col-span-12 flex flex-col justify-between gap-12 md:col-span-6 lg:col-span-6 lg:col-start-7">
            <div className="max-w-[38rem]">
              <p data-reveal="up" className="text-lede text-carbon">
                {company.positioning}
              </p>
              <p data-reveal="up" style={{ '--i': 1 } as CSSProperties} className="mt-6 text-ink-muted">
                {company.endToEnd} Design, print, fabrication, transport and install sit under one roof, with offices
                in Ontario, British Columbia and Florida.
              </p>
              <Link
                href={routes.about}
                data-reveal="up"
                style={{ '--i': 2 } as CSSProperties}
                className="group font-label mt-8 inline-flex items-center gap-3 border-b border-carbon pb-1.5"
              >
                Inside Route44
                <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-500 group-hover:translate-x-1.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-[var(--grid-gap)]">
              <figure>
                <MediaFrame
                  media={{ src: laserCutter, alt: 'Epilog Fusion Pro laser cutter in the Route44 facility.' }}
                  sizes="(min-width: 1024px) 24vw, 50vw"
                  className="aspect-[3/4]"
                  reveal
                  revealIndex={1}
                />
                <figcaption className="font-micro mt-3 text-ink-muted">Fig. 02 — Laser cutting</figcaption>
              </figure>
              <figure className="mt-[clamp(2rem,6vw,6rem)]">
                <MediaFrame
                  media={{ src: uvPrinter, alt: 'Large-format UV flatbed printer in the Route44 print facility.' }}
                  sizes="(min-width: 1024px) 24vw, 50vw"
                  className="aspect-[3/4]"
                  reveal
                  revealIndex={2}
                />
                <figcaption className="font-micro mt-3 text-ink-muted">Fig. 03 — Large-format print</figcaption>
              </figure>
            </div>
          </div>
        </div>

        {/* Facility strip */}
        <div className="mt-[clamp(4rem,8vw,7rem)] border-y border-carbon/20 py-5">
          <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center md:gap-10">
            <p className="font-label">Print facility · Build facility · Vehicle facility</p>
            <ul className="font-micro flex flex-wrap gap-x-6 gap-y-2 text-ink-muted md:justify-end">
              {equipment.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-1.5 bg-signal" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
