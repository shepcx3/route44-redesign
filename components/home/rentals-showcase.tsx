import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'

import { RailControls } from '@/components/home/rail-controls'
import { ButtonLink } from '@/components/ui/button'
import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import { rentalInquiryHref, rentalLabel, rentals } from '@/content/rentals'
import { RENTAL_CATEGORIES, type Rental } from '@/content/types'
import { routes } from '@/lib/routes'

const SHOWCASE = [
  '1969-volkswagen-bus',
  '1971-fiat-500',
  '20ft-shipping-container',
  '1939-ford-custom',
  '1970-citroen-milk-truck',
  'tap-trailer',
  '1951-ford-f100',
  'event-cubes',
  'billboard-trailer',
  '1978-corvette-stingray',
  'piaggio-ape',
  '2010-horsebox-trailer',
] as const

function categoryName(rental: Rental) {
  return RENTAL_CATEGORIES.find((category) => category.value === rental.category)?.label ?? ''
}

/** J — A rail of real rental assets, each with a pre-filled availability inquiry. */
export function RentalsShowcase() {
  const items = SHOWCASE.map((slug) => rentals.find((rental) => rental.slug === slug)).filter(
    (rental): rental is Rental => Boolean(rental?.media[0]),
  )

  return (
    <section data-theme="dark" aria-labelledby="rentals-title" className="section-y relative overflow-hidden bg-graphite text-paper">
      <div className="shell">
        <div className="grid-12 items-end gap-y-8">
          <div className="col-span-12 lg:col-span-7">
            <SectionLabel index="06">Rentals</SectionLabel>
            <RevealLines
              id="rentals-title"
              className="display mt-6 text-[clamp(3.25rem,9vw,10rem)] leading-[0.84]"
              lines={['Ready to', <>roll out<span className="text-signal">.</span></>]}
            />
          </div>
          <div className="col-span-12 lg:col-span-4 lg:col-start-9">
            <p data-reveal="up" className="text-paper/75">
              100+ rental assets — classic vehicles, trailers, containers and popular builds — ready to be wrapped,
              dressed and put to work. Availability is confirmed by inquiry.
            </p>
          </div>
        </div>

        <div className="mt-[clamp(3rem,6vw,5rem)] flex items-center justify-between gap-6 border-t border-paper/15 pt-6">
          <p className="font-label text-steel">
            <span className="tabular text-paper">{String(items.length).padStart(2, '0')}</span> of the fleet
          </p>
          <RailControls targetId="rental-rail" label="Scroll rentals" />
        </div>
      </div>

      <ul
        id="rental-rail"
        aria-label="Rental assets"
        className="r44-rail no-scrollbar mt-8 flex snap-x snap-mandatory gap-[var(--grid-gap)] overflow-x-auto overscroll-x-contain"
      >
        {items.map((rental, index) => {
          const media = rental.media[0]!
          return (
            <li
              key={rental.slug}
              className="w-[min(78vw,22rem)] shrink-0 snap-start md:w-[clamp(18rem,26vw,26rem)]"
              style={{ '--i': index } as CSSProperties}
            >
              <Link href={`${routes.rentals}#${rental.slug}`} data-cursor="View" className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-carbon">
                  <Image
                    src={media.src}
                    alt={media.alt}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 768px) 26vw, 78vw"
                    quality={70}
                    className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                  />
                  <span className="font-micro absolute top-3 left-3 bg-carbon/80 px-2 py-1 text-paper">
                    {categoryName(rental)}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 ring-0 ring-signal ring-inset transition-[box-shadow] duration-300 group-hover:ring-2 group-focus-visible:ring-2"
                  />
                </div>
                <h3 className="mt-4 flex items-baseline gap-3">
                  {rental.year ? <span className="font-label tabular text-signal">{rental.year}</span> : null}
                  <span className="display text-[1.75rem] leading-none">{rental.name}</span>
                </h3>
              </Link>
              <Link
                href={rentalInquiryHref(rental)}
                className="font-label mt-3 inline-flex min-h-11 items-center gap-2 text-steel underline decoration-paper/25 underline-offset-4 transition-colors hocus:text-paper hocus:decoration-signal"
              >
                Check availability<span className="sr-only"> for {rentalLabel(rental)}</span>
              </Link>
            </li>
          )
        })}
      </ul>

      <div className="shell mt-[clamp(3rem,6vw,5rem)] flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <p className="display text-[clamp(1.5rem,2.6vw,2.25rem)] leading-tight">
          Can’t find your ride? <span className="text-signal">We build custom vehicles.</span>
        </p>
        <ButtonLink href={routes.rentals}>Explore rentals</ButtonLink>
      </div>
    </section>
  )
}
