/**
 * About page copy. Every line below is Route44's own wording from the
 * "Our Team" and "Facilities" pages on route44.ca (crawled December 2026),
 * lightly edited for length. Photos are Route44's own.
 */
import type { Media } from './types'

import citroenOnTrailer from '@/assets/studio/citroen-on-trailer.jpg'
import containerTiltDeck from '@/assets/studio/container-tilt-deck.jpg'
import deckDelivery from '@/assets/studio/deck-delivery.jpg'
import fleetAtHq from '@/assets/studio/fleet-at-hq.jpg'
import hqExterior from '@/assets/studio/hq-exterior-snow.jpg'
import neonProps from '@/assets/studio/neon-props-bw.jpg'
import nightTrailer from '@/assets/studio/night-trailer-ferris.jpg'
import route44West from '@/assets/studio/route44-west.jpg'
import scissorLift from '@/assets/studio/scissor-lift-install.jpg'
import tourFogTruck from '@/assets/studio/tour-fog-truck.jpg'
import truckInShop from '@/assets/studio/truck-in-shop.jpg'
import uvPrinter from '@/assets/studio/uv-flatbed-printer.jpg'
import warehouse from '@/assets/studio/warehouse-bw.jpg'

export const aboutIntro =
  'Route44 is a full service production house for agencies of every size.'

export const aboutHero: Media = {
  src: fleetAtHq,
  alt: 'White Route 44 van and a black vintage pickup parked outside a grey building with a Route 44 shield sign.',
  position: '50% 60%',
}

/** “Who we work with”, from the Our Team page. */
export const audiences = [
  {
    who: 'A scrappy boutique outfit',
    need: 'who needs a shop that can pivot on a moment’s notice?',
    answer: 'We got you.',
  },
  {
    who: 'A growing agency',
    need: 'in need of a partner who can provide killer builds and peace of mind for you and your clients?',
    answer: 'That’s us.',
  },
  {
    who: 'An established brand',
    need: 'looking for a production house who can guarantee jaw-dropping results at any scale?',
    answer: 'Perfect, let’s get started.',
  },
] as const

export const audiencesClose = {
  line: 'Whether it’s in a small spot for a single hour, or travelling across the country for a month straight, there’s no project we won’t happily do…',
  emphasis: 'As long as it gets our hands dirty and puts a smile on our face.',
}

/** The dictionary entry that opens Route44's Facilities page. */
export const facilitiesDefinition = {
  word: 'fa·cil·i·ties',
  pronunciation: '/fəˈsilədēs/',
  partOfSpeech: 'noun',
  definition:
    'A place, or piece of equipment used for a specific purpose. In our case, a print facility, build facility and vehicle facility. In simple terms, our home.',
}

export interface Facility {
  slug: string
  name: string
  /** Address lines, or Route44's own joke when the address is not published. */
  address: readonly string[]
  mapsLocationSlug?: 'toronto' | 'vancouver' | 'florida'
  line: string
  listTitle: string
  list: readonly string[]
  media: readonly Media[]
}

export const facilities: readonly Facility[] = [
  {
    slug: 'hq',
    name: 'Route44 HQ',
    address: ['819 Canal Rd.', 'Bradford, ON L3Z 4C6'],
    mapsLocationSlug: 'toronto',
    line: 'Print, build and vehicle facilities under one roof.',
    listTitle: 'Big, loud & crazy cool equipment',
    list: ['HP Latex roll-to-roll', 'AGFA Anapurna', 'Graphtec cutter', 'Kongsberg router', 'Vacuum forming'],
    media: [
      { src: hqExterior, alt: 'Route44 HQ building in winter, with branded trucks and containers in the snowy yard.' },
      { src: uvPrinter, alt: 'Large UV flatbed printer on the print floor.' },
    ],
  },
  {
    slug: 'north',
    name: 'Route44 North',
    address: ['Shh…', 'Top secret.'],
    line: 'Super top secret. Route44 North is where the wood gets cut.',
    listTitle: 'You want saws?',
    list: ['Jig saw', 'Table saw', 'Miter saw', 'Hand saw', 'See-saw'],
    media: [],
  },
  {
    slug: 'west',
    name: 'Route44 West',
    address: ['117-2455 Dollarton Hwy.', 'North Vancouver, BC V7H 0A2'],
    mapsLocationSlug: 'vancouver',
    line: 'Route44 West, in the heart of North Vancouver.',
    listTitle: 'North stole our saws!',
    list: ['Printing', 'Large format printing', 'Storage', 'Cross-docking', 'Logistics'],
    media: [{ src: route44West, alt: 'Exterior of the Route44 West unit in North Vancouver, with a roll-up loading door.' }],
  },
  {
    slug: 'florida',
    name: 'Route44 Florida',
    address: ['3341 W McNab Road', 'Pompano Beach, FL 33069'],
    mapsLocationSlug: 'florida',
    line: 'Got a project in the US that needs immediate attention? We’re interested.',
    listTitle: 'No saws… yet!',
    list: ['Logistics', 'Account servicing', 'Installations', 'Activations'],
    media: [],
  },
]

/** Photos from the shop and the road, for the About page strip. */
export const fieldNotes: readonly (Media & { caption: string })[] = [
  {
    src: tourFogTruck,
    alt: 'White Route 44 pickup towing an enclosed trailer on a misty mountain road.',
    caption: 'On tour',
  },
  {
    src: scissorLift,
    alt: 'White Route 44 pickup in an event hall while crew on a scissor lift work on overhead signage.',
    caption: 'Install day',
  },
  {
    src: neonProps,
    alt: 'Black-and-white photo of neon signs in storage, including Route 44, Aperol Spritz and Bud Light.',
    caption: 'Prop storage',
  },
  {
    src: citroenOnTrailer,
    alt: 'Vintage Citroën H van strapped to a flatbed trailer, with its driver at the open door.',
    caption: 'Loading out',
  },
  {
    src: containerTiltDeck,
    alt: 'Blue shipping container being unloaded from a tilt-deck trailer.',
    caption: 'Delivery',
  },
  {
    src: nightTrailer,
    alt: 'Black Route 44 trailer lit green at night, with a lit Ferris wheel in the distance.',
    caption: 'After dark',
  },
  { src: truckInShop, alt: 'White Route 44 pickup parked inside the shop.', caption: 'In the bay' },
  {
    src: deckDelivery,
    alt: 'White pickup towing a blue container build with a raised deck.',
    caption: 'Container deck',
  },
  { src: warehouse, alt: 'Black-and-white photo of a workshop with benches and racking.', caption: 'Workshop' },
]
