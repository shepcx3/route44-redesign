import type { CSSProperties } from 'react'

import { CropMarks, RegistrationMark } from '@/components/ui/crop-marks'
import type { Rental } from '@/content/types'

import { PLATE_SCALE_FEET, leadingLength } from './rental-utils'

/**
 * Stand-in for an asset with no approved photograph: a typographic plate,
 * never a fake image. Where the name carries a length ("26' Airstream") the
 * plate draws it as a dimension line, to the same scale on every plate. The
 * lettering repeats the listing's heading, so it is hidden from assistive tech;
 * "Photo on request" is not.
 */
export function RentalPlate({ rental }: { rental: Rental }) {
  const length = leadingLength(rental.name)

  return (
    <div className="blueprint @container relative aspect-[5/4] overflow-hidden bg-carbon text-paper">
      <CropMarks className="text-paper/45" inset="0.875rem" />
      <div className="absolute inset-0 flex flex-col justify-between p-[clamp(1.25rem,7cqw,2rem)]">
        <div className="font-micro flex items-start justify-between gap-4 text-steel">
          <p className="flex items-center gap-2 text-paper">
            <span aria-hidden="true" className="size-2 bg-signal" />
            Photo on request
          </p>
          <RegistrationMark className="size-5 shrink-0 text-paper/40" />
        </div>

        {length ? (
          <div aria-hidden="true">
            <p className="display flex items-start leading-[0.78]">
              <span className="text-[30cqw] tracking-[-0.03em]">{length.feet}</span>
              <span className="font-label mt-[0.35em] ml-2 text-signal">ft</span>
            </p>
            {/* Dimension line, to scale across the plates. */}
            <div
              className="relative mt-4 flex h-5 w-[calc(var(--span)*100%)] items-center"
              style={{ '--span': length.feet / PLATE_SCALE_FEET } as CSSProperties}
            >
              <span className="absolute inset-y-0 left-0 w-px bg-signal" />
              <span className="absolute inset-y-0 right-0 w-px bg-signal" />
              <span className="h-px flex-1 bg-signal" />
              <span className="font-micro tabular bg-carbon px-2 text-signal">{length.feet} ft</span>
              <span className="h-px flex-1 bg-signal" />
            </div>
            <p className="display mt-3 text-[11cqw] leading-[0.9]">{length.rest}</p>
          </div>
        ) : (
          <div aria-hidden="true">
            <p className="display text-[12.5cqw] leading-[0.86] tracking-[-0.01em]">{rental.name}</p>
            <div className="mt-4 h-2 w-2/5 bg-[repeating-linear-gradient(135deg,var(--color-signal)_0_2px,transparent_2px_7px)]" />
          </div>
        )}
      </div>
    </div>
  )
}
