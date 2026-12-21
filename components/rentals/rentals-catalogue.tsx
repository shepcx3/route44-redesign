import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import { rentals } from '@/content/rentals'
import { RENTAL_CATEGORIES } from '@/content/types'

import { RentalListing } from './rental-listing'
import { pad } from './rental-utils'
import { RentalsFilter, type RentalGroup } from './rentals-filter'

/**
 * The rental register: every asset Route44 lists, grouped by category,
 * with a category filter. Listings are server components; only the filter
 * (and the one multi-photo gallery) ship JavaScript.
 */
export function RentalsCatalogue({ index }: { index: string }) {
  const groups: RentalGroup[] = RENTAL_CATEGORIES.map((category, position) => {
    const items = rentals.filter((rental) => rental.category === category.value)
    return {
      value: category.value,
      label: category.label,
      header: (
        <div className="flex items-end justify-between gap-6 border-t border-carbon/25 pt-5">
          <div className="min-w-0">
            <p className="font-micro tabular text-ink-muted">
              Category {pad(position + 1)} / {pad(RENTAL_CATEGORIES.length)}
            </p>
            <h3
              id={`rentals-${category.value}`}
              className="display mt-3 text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.84] tracking-[-0.015em]"
            >
              {category.label}
            </h3>
          </div>
          <p className="font-label tabular shrink-0 pb-1 text-ink-muted">
            <span className="text-carbon">{pad(items.length)}</span> listed
          </p>
        </div>
      ),
      items: items.map((rental) => ({
        slug: rental.slug,
        wide: Boolean(rental.specs?.length),
        node: <RentalListing rental={rental} />,
      })),
    }
  })

  return (
    <section data-theme="light" aria-labelledby="catalogue-title" className="relative bg-paper text-carbon">
      <div className="shell grid-12 items-end gap-y-8 pt-[var(--section-y)] pb-[clamp(3rem,6vw,5rem)]">
        <div className="col-span-12 lg:col-span-7">
          <SectionLabel index={index}>Rental register</SectionLabel>
          <RevealLines
            id="catalogue-title"
            className="display mt-6 text-[clamp(3.25rem,9vw,9.5rem)] leading-[0.84]"
            lines={[
              'Pick your',
              <>
                ride<span className="text-signal">.</span>
              </>,
            ]}
          />
        </div>
        <div className="col-span-12 md:col-span-8 lg:col-span-4 lg:col-start-9">
          <p data-reveal="up" className="max-w-[30rem] text-lg text-ink-muted">
            Vehicles, trailers, containers, bars, games and walls, as Route44 lists them. Filter by category, then check
            availability: the inquiry form opens with the asset already filled in.
          </p>
        </div>
      </div>

      <RentalsFilter groups={groups} total={rentals.length} />
    </section>
  )
}
