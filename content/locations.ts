/**
 * Route44 locations, as listed in the route44.ca footer and facilities page.
 *
 * Coordinates: the HQ point comes from the Google Maps link on Route44's
 * contact page (`precision: 'address'`). The other two are city-level
 * approximations used only to place markers on the map (`precision: 'city'`);
 * they are not published in structured data.
 */
import type { Location } from './types'

import hqExterior from '@/assets/studio/hq-exterior-snow.jpg'
import route44West from '@/assets/studio/route44-west.jpg'

function mapsSearch(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

export const locations: readonly Location[] = [
  {
    slug: 'toronto',
    name: 'Route44 HQ',
    role: 'Main HQ — print, build & vehicle facility',
    region: 'Toronto, Canada',
    street: '819 Canal Rd.',
    city: 'Bradford',
    province: 'ON',
    postalCode: 'L3Z 4C6',
    country: 'CA',
    coordinates: { lat: 44.0438571, lng: -79.6234139, precision: 'address' },
    mapsUrl: mapsSearch('819 Canal Rd, Bradford, ON L3Z 4C6, Canada'),
    capabilities: ['Design', 'Print production', 'Fabrication', 'Vehicle facility', 'Logistics & warehousing'],
    description:
      'A print facility, build facility and vehicle facility where the production happens. In simple terms, our home.',
    media: {
      src: hqExterior,
      alt: 'Route44 HQ building in winter, with branded trucks and containers in the snowy yard.',
    },
  },
  {
    slug: 'vancouver',
    name: 'Route44 West',
    role: 'West Coast',
    region: 'Vancouver, Canada',
    street: '117-2455 Dollarton Hwy.',
    city: 'North Vancouver',
    province: 'BC',
    postalCode: 'V7H 0A2',
    country: 'CA',
    coordinates: { lat: 49.31, lng: -123.0, precision: 'city' },
    mapsUrl: mapsSearch('117-2455 Dollarton Hwy, North Vancouver, BC V7H 0A2, Canada'),
    capabilities: ['Printing', 'Large-format printing', 'Storage', 'Cross-docking', 'Logistics'],
    description: 'Printing, large-format printing, storage, cross-docking and logistics for the West Coast.',
    media: {
      src: route44West,
      alt: 'Exterior of the Route44 West unit in North Vancouver, with a roll-up loading door.',
    },
  },
  {
    slug: 'florida',
    name: 'Route44 Florida',
    role: 'United States',
    region: 'Florida, USA',
    street: '3341 W McNab Road',
    city: 'Pompano Beach',
    province: 'FL',
    postalCode: '33069',
    country: 'US',
    phone: { label: '(954) 697-1319', href: 'tel:+19546971319' },
    coordinates: { lat: 26.21, lng: -80.17, precision: 'city' },
    mapsUrl: mapsSearch('3341 W McNab Road, Pompano Beach, FL 33069, USA'),
    capabilities: ['Logistics', 'Account servicing', 'Installations', 'Activations'],
    description: 'Got a project in the US that needs immediate attention? We’re interested.',
  },
]

export const headquarters = locations[0]!

/** Degrees–minutes–seconds string, e.g. 44°02′38″N 79°37′24″W. */
export function formatCoordinates(lat: number, lng: number): string {
  const part = (value: number, positive: string, negative: string) => {
    const abs = Math.abs(value)
    const degrees = Math.floor(abs)
    const minutesFloat = (abs - degrees) * 60
    const minutes = Math.floor(minutesFloat)
    const seconds = Math.round((minutesFloat - minutes) * 60)
    return `${degrees}°${String(minutes).padStart(2, '0')}′${String(seconds).padStart(2, '0')}″${value >= 0 ? positive : negative}`
  }
  return `${part(lat, 'N', 'S')} ${part(lng, 'E', 'W')}`
}

export function formatAddress(location: Location): string {
  return `${location.street}, ${location.city}, ${location.province} ${location.postalCode}`
}
