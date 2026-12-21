import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { RenderTag } from '@/components/ui/media-frame'
import { rentalInquiryHref, rentalLabel } from '@/content/rentals'
import type { Media, Rental } from '@/content/types'
import { cn } from '@/lib/cn'

import { RentalGallery } from './rental-gallery'
import { RentalPlate } from './rental-plate'
import { RentalSpecs } from './rental-specs'
import { categoryLabel, cropFor, isPanoramic, pad, rentalNumber } from './rental-utils'

/** One column of the catalogue grid (1 → 2 → 3 → 4 columns). Wide listings put the photo in the same column width. */
const SIZES = '(min-width: 1920px) 424px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw'

/**
 * One rental asset: photo (or photos, or a typographic plate when no
 * approved photo exists), name, published specs and note, then the
 * actions: the wrap template where Route44 shares one, and an availability
 * inquiry pre-filled with the asset. Actions sit at the foot of the card,
 * so "Check availability" lines up along each row of the grid.
 *
 * `id` is the asset's slug, so /rentals#<slug> lands here; scroll-margin
 * clears the fixed header and the sticky filter bar.
 */
export function RentalListing({ rental }: { rental: Rental }) {
  const label = rentalLabel(rental)
  const number = pad(rentalNumber(rental))
  const nameId = `${rental.slug}-name`
  const specs = rental.specs ?? []
  const wide = specs.length > 0

  return (
    <article id={rental.slug} aria-labelledby={nameId} className="flex h-full scroll-mt-16 flex-col">
      <p className="font-micro flex min-h-10 items-center justify-between gap-4 border-t-2 border-carbon text-ink-muted">
        <span className="tabular text-signal-deep">No. {number}</span>
        <span className="truncate">{categoryLabel(rental.category)}</span>
      </p>

      {/* Wide listings (published specs) put the spec plate in a second column from 1024px (two grid columns wide). */}
      <div
        className={cn(
          'flex flex-1 flex-col',
          wide && 'lg:grid lg:grid-cols-2 lg:grid-rows-[auto_auto_auto_1fr] lg:gap-x-[var(--grid-gap)]',
        )}
      >
        <div className={cn(wide && 'lg:col-start-1 lg:row-start-1')}>
          <RentalVisual rental={rental} label={label} />
        </div>

        <h4
          id={nameId}
          className={cn(
            'display mt-5 text-[clamp(1.75rem,2.35vw,2.5rem)] leading-[0.92]',
            wide && 'lg:col-start-1 lg:row-start-2',
          )}
        >
          {rental.year ? (
            <>
              <span className="tabular text-signal-ink">{rental.year}</span>{' '}
            </>
          ) : null}
          {rental.name}
        </h4>
        {rental.note ? (
          <p
            className={cn(
              'mt-3 max-w-[30rem] text-[0.9375rem] leading-relaxed text-ink-muted',
              wide && 'lg:col-start-1 lg:row-start-3',
            )}
          >
            {rental.note}
          </p>
        ) : null}

        {wide ? (
          <RentalSpecs
            specs={specs}
            number={number}
            className="mt-6 lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:mt-0 lg:self-start"
          />
        ) : null}

        <ul className={cn('mt-auto pt-6', wide && 'lg:col-start-1 lg:row-start-4 lg:self-end')}>
          {rental.wrapTemplateUrl ? (
            <li>
              <a
                href={rental.wrapTemplateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group/act flex min-h-14 items-center justify-between gap-4 border-t border-carbon/25 py-1.5"
              >
                <span className="font-display text-[1.0625rem] font-semibold tracking-[0.06em] uppercase">
                  Download wrap template
                  <span className="sr-only"> for the {label} (opens in a new tab)</span>
                </span>
                <span
                  aria-hidden="true"
                  className="grid size-11 shrink-0 place-items-center ring-1 ring-carbon/30 transition-colors duration-300 ring-inset group-hocus/act:bg-carbon group-hocus/act:text-paper group-hocus/act:ring-carbon"
                >
                  <ArrowUpRight className="size-5" strokeWidth={1.5} />
                </span>
              </a>
            </li>
          ) : null}
          <li>
            <Link
              href={rentalInquiryHref(rental)}
              className="group/act flex min-h-14 items-center justify-between gap-4 border-t border-carbon/25 py-1.5"
            >
              <span className="font-display text-[1.0625rem] font-semibold tracking-[0.06em] uppercase">
                Check availability<span className="sr-only"> for the {label}</span>
              </span>
              <span
                aria-hidden="true"
                className="grid size-11 shrink-0 place-items-center bg-carbon text-paper transition-colors duration-300 group-hocus/act:bg-signal group-hocus/act:text-carbon"
              >
                <ArrowRight className="size-5" strokeWidth={1.5} />
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </article>
  )
}

function RentalVisual({ rental, label }: { rental: Rental; label: string }) {
  if (rental.media.length === 0) return <RentalPlate rental={rental} />
  if (rental.media.length === 1) return <RentalPhoto rental={rental} media={rental.media[0]!} />
  return (
    <RentalGallery
      label={label}
      slides={rental.media.map((media) => (
        <RentalPhoto key={media.src.src} rental={rental} media={media} />
      ))}
    />
  )
}

function RentalPhoto({ rental, media }: { rental: Rental; media: Media }) {
  const panoramic = isPanoramic(media)
  return (
    <div className="relative aspect-[5/4] overflow-hidden bg-paper-2">
      {panoramic ? (
        // Shown whole on a mat: a 5:4 crop would cut the asset in half.
        <div className="absolute inset-x-[5%] inset-y-[8%]">
          <Image
            src={media.src}
            alt={media.alt}
            fill
            placeholder="blur"
            quality={80}
            sizes={SIZES}
            style={{ objectFit: 'contain' }}
          />
        </div>
      ) : (
        <Image
          src={media.src}
          alt={media.alt}
          fill
          placeholder="blur"
          quality={70}
          sizes={SIZES}
          style={{ objectFit: 'cover', objectPosition: cropFor(rental, media) }}
        />
      )}
      {media.kind === 'render' ? <RenderTag /> : null}
    </div>
  )
}
