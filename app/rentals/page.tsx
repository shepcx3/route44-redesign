import { ViewTransition } from 'react'

import { CustomBuilds } from '@/components/rentals/custom-builds'
import { RentalsCatalogue } from '@/components/rentals/rentals-catalogue'
import { pad, wrapTemplateRentals } from '@/components/rentals/rental-utils'
import { FinalCta } from '@/components/sections/final-cta'
import { JsonLd } from '@/components/seo/json-ld'
import { PageIntro } from '@/components/ui/page-intro'
import { company } from '@/content/company'
import { getService } from '@/content/services'
import { RENTAL_CATEGORIES } from '@/content/types'
import { buildMetadata } from '@/lib/metadata'
import { DEFAULT_OG_IMAGE } from '@/lib/og/default-image'
import { routes } from '@/lib/routes'
import { serviceSchema } from '@/lib/schema'

export const metadata = buildMetadata({
  title: 'Vintage Vehicle, Trailer & Container Rentals',
  description:
    'Rent vintage vehicles, custom promotional trailers, containers, bars, games and walls for brand activations. 100+ rental assets, customized in-house.',
  path: routes.rentals,
  image: DEFAULT_OG_IMAGE,
})

const rentalsService = getService('rentals')
const fleet = company.stats.find((stat) => stat.label === 'Rental assets')

export default function RentalsPage() {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>
        {rentalsService ? <JsonLd data={serviceSchema(rentalsService)} /> : null}
        <PageIntro
          breadcrumbs={[
            { name: 'Home', path: routes.home },
            { name: 'Rentals', path: routes.rentals },
          ]}
          index="08"
          label="Rentals"
          title={[
            'Rent it.',
            <>
              Make it yours<span className="text-signal">.</span>
            </>,
          ]}
          lede={
            <>
              <p className="text-paper">{rentalsService?.intro[0]}</p>
              <p className="mt-4">
                Wraps, interiors, service windows, full conversions: the customization is done in-house.
              </p>
            </>
          }
          aside={
            fleet ? (
              <FleetPlate value={fleet.value} suffix={fleet.suffix} label={fleet.label} detail={fleet.detail} />
            ) : null
          }
          meta={[
            `${pad(RENTAL_CATEGORIES.length)} categories`,
            `${pad(wrapTemplateRentals.length)} wrap templates`,
            'Customization in-house',
            'Availability by inquiry',
          ]}
        />
        <RentalsCatalogue index="08.1" />
        <CustomBuilds index="08.2" />
        <FinalCta
          index="08.3"
          label="Rentals"
          lines={['Need it', 'on site?']}
          body="Tell us which asset, where it needs to be and when. Availability is confirmed by inquiry, and every asset can be customized in-house."
          primary={{ label: 'Check availability', href: routes.inquiry({ service: 'rentals' }) }}
        />
      </div>
    </ViewTransition>
  )
}

/** The published fleet figure, set like a stamped asset tag. */
function FleetPlate({
  value,
  suffix,
  label,
  detail,
}: {
  value: number
  suffix: string
  label: string
  detail: readonly string[]
}) {
  return (
    <div className="w-full border border-paper/25 sm:max-w-[22rem]">
      <p className="font-micro flex items-center justify-between gap-4 border-b border-paper/25 px-4 py-2.5 text-steel">
        <span>Fleet</span>
        <span>Route44 rentals</span>
      </p>
      <p className="px-4 pt-4">
        <span className="display block text-[clamp(4.5rem,8vw,7rem)] leading-[0.8] tracking-[-0.02em]">
          {value}
          <span className="text-signal">{suffix}</span>
        </span>
        <span className="font-label mt-3 block text-paper">{label}</span>
      </p>
      <p className="font-micro px-4 pt-1 pb-4 text-steel">{detail.join(' · ')}</p>
      <div aria-hidden="true" className="hazard h-1.5" />
    </div>
  )
}
