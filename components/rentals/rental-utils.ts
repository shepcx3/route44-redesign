import { rentals } from '@/content/rentals'
import { RENTAL_CATEGORIES, type Media, type Rental, type RentalCategory } from '@/content/types'

export const pad = (value: number) => String(value).padStart(2, '0')

export function categoryLabel(category: RentalCategory): string {
  return RENTAL_CATEGORIES.find((option) => option.value === category)?.label ?? category
}

/** Catalogue number: position in Route44's list, kept under every filter. */
export function rentalNumber(rental: Rental): number {
  return rentals.indexOf(rental) + 1
}

/**
 * Crops for the 5:4 catalogue frame (CSS object-position), chosen photo by
 * photo so the asset stays whole and centred. A `position` set on the media
 * in content wins.
 */
const CROP: Record<string, string> = {
  '1928-chrysler-model-52': '50% 62%',
  '1939-ford-custom': '50% 85%',
  '1941-6x6-utility-truck': '50% 75%',
  '1951-ford-f100': '45% 50%',
  '1970-citroen-milk-truck': '50% 80%',
  '1971-fiat-500': '50% 85%',
  '2010-horsebox-trailer': '50% 75%',
  '2019-ford-sprinter': '40% 50%',
  'big-rig': '50% 55%',
  'expandable-event-space': '50% 90%',
  'metal-bars': '50% 45%',
  'plexi-bars': '50% 60%',
  'pop-a-shot': '50% 30%',
  'sampling-cart': '50% 90%',
  workhorse: '50% 55%',
}

export function cropFor(rental: Rental, media: Media): string | undefined {
  return media.position ?? (media === rental.media[0] ? CROP[rental.slug] : undefined)
}

/**
 * Panoramic photos (the Karmann Ghia, the 22' trailer render) lose the
 * asset in a 5:4 crop, so they are shown whole on a mat instead.
 */
export function isPanoramic(media: Media): boolean {
  return media.src.width / media.src.height >= 1.6
}

/**
 * Leading length in an asset's name ("26' Airstream" → 26, "Airstream"), for
 * the typographic plates. Matches the apostrophe and the prime, so the plate
 * follows whatever the content uses.
 */
export function leadingLength(name: string): { feet: number; rest: string } | null {
  const match = /^(\d+)\s*(?:'|′|ft\b)\s*(.+)$/i.exec(name)
  if (!match) return null
  return { feet: Number(match[1]), rest: match[2]! }
}

/** Longest asset among the photo-less plates: their dimension lines are drawn to this scale. */
export const PLATE_SCALE_FEET = Math.max(
  1,
  ...rentals.filter((rental) => rental.media.length === 0).map((rental) => leadingLength(rental.name)?.feet ?? 0),
)

export const wrapTemplateRentals = rentals.filter((rental) => Boolean(rental.wrapTemplateUrl))
