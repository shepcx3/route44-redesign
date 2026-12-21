import { company } from '@/content/company'
import { locations } from '@/content/locations'

/** Size of every Open Graph image on the site. */
export const OG_SIZE = { width: 1200, height: 630 } as const

const places = locations.map((location) => `${location.city} ${location.province}`)
const placeList = places.length > 1 ? `${places.slice(0, -1).join(', ')} and ${places.at(-1)}` : (places[0] ?? '')

/**
 * The site-wide card that app/opengraph-image.tsx serves at /opengraph-image.
 *
 * Next.js merges `openGraph` one route segment at a time. A nested page that
 * sets `openGraph` (buildMetadata always does) without `images` drops this
 * card, and its `twitter:image` with it. Pages without an opengraph-image of
 * their own (/work, /services, /rentals, /about, /contact, /privacy) pass it on:
 *
 *   buildMetadata({ title, description, path, image: DEFAULT_OG_IMAGE })
 *
 * `/` and the /work/[slug] and /services/[slug] pages keep the image that
 * sits beside them without this.
 *
 * Safe to import from pages: no next/og, fonts or sharp.
 */
export const DEFAULT_OG_IMAGE = {
  url: '/opengraph-image',
  ...OG_SIZE,
  alt: `${company.legalName}, ${company.descriptor.toLowerCase()}: “${company.tagline}” With the Route 44 shield and locations in ${placeList}.`,
} as const
