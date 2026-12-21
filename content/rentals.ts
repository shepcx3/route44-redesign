/**
 * Rental assets, as listed on route44.ca/vehicles ("Rental Assets").
 *
 * Names and groups follow Route44's list. Specifications appear only where
 * Route44 has published them (the 20' shipping container page). There are no
 * prices, availability or inventory counts here on purpose: availability is
 * confirmed by inquiry.
 *
 * Assets without approved photography render as typographic spec plates:
 * - the three Airstreams (the images on route44.ca are AI-generated);
 * - the Arch Trailer, Serving Containers and New Shape Service Container
 *   (their current photos appear to be supplier or catalogue images).
 * See docs/APPROVALS.md.
 */
import type { Route } from 'next'

import { routes } from '@/lib/routes'

import type { Rental, RentalCategory } from './types'

import chrysler1928 from '@/assets/rentals/1928-chrysler-model-52.jpg'
import ford1939 from '@/assets/rentals/1939-ford-custom.jpg'
import utility1941 from '@/assets/rentals/1941-6x6-utility-truck.jpg'
import f1001951 from '@/assets/rentals/1951-ford-f100.jpg'
import ghia1968 from '@/assets/rentals/1968-karmann-ghia.jpg'
import vwBus1969 from '@/assets/rentals/1969-volkswagen-bus.jpg'
import citroen1970 from '@/assets/rentals/1970-citroen-milk-truck.jpg'
import fiat1971 from '@/assets/rentals/1971-fiat-500.jpg'
import gmc1971 from '@/assets/rentals/1971-gmc-1500.jpg'
import corvette1978 from '@/assets/rentals/1978-corvette-stingray.jpg'
import horsebox2010 from '@/assets/rentals/2010-horsebox-trailer.jpg'
import sprinter2019 from '@/assets/rentals/2019-ford-sprinter.jpg'
import porsche2022 from '@/assets/rentals/2022-porsche-gt4.jpg'
import hellcat2023 from '@/assets/rentals/2023-dodge-challenger-hellcat.jpg'
import containerDeck from '@/assets/rentals/20ft-container-viewing-deck.jpg'
import shippingContainer from '@/assets/rentals/20ft-shipping-container.jpg'
import eventTrailer from '@/assets/rentals/22ft-event-trailer.jpg'
import bigRig from '@/assets/rentals/big-rig.jpg'
import billboardTrailer from '@/assets/rentals/billboard-trailer.jpg'
import boxBikes from '@/assets/rentals/box-bikes.jpg'
import eventCubesBestBuy from '@/assets/rentals/event-cubes-best-buy.jpg'
import eventCubesSephora from '@/assets/rentals/event-cubes-sephora.jpg'
import eventCubes from '@/assets/rentals/event-cubes.jpg'
import expandableSpace from '@/assets/rentals/expandable-event-space.jpg'
import metalBars from '@/assets/rentals/metal-bars.jpg'
import piaggioApe from '@/assets/rentals/piaggio-ape.jpg'
import plexiBars from '@/assets/rentals/plexi-bars.jpg'
import popAShot from '@/assets/rentals/pop-a-shot.jpg'
import samplingCart from '@/assets/rentals/sampling-cart.jpg'
import tapTrailer from '@/assets/rentals/tap-trailer.jpg'
import wallRentals from '@/assets/rentals/wall-rentals.jpg'
import workhorse from '@/assets/rentals/workhorse.jpg'

const WRAP_TEMPLATE = {
  vwBus: 'https://netorg5471901.sharepoint.com/:f:/g/Et8-3jkm9fRDhwQDVBVwT2UBtnYcNaMTOXv4q3uCHq7fcQ?e=NVzAWi',
  sprinter: 'https://netorg5471901.sharepoint.com/:f:/g/Euh98qKStDVCtO9VTevP1fIBzqcbXOwgOgJ5XKvMkROB9A?e=dOi3GT',
  citroen: 'https://netorg5471901.sharepoint.com/:f:/g/EovG4t5xizZFuEXKPrSI8eYBZJcx1-atO-lGAaui6thPrA?e=bxNu0s',
  workhorse: 'https://netorg5471901.sharepoint.com/:u:/g/IQDCdSwbzc3uQpHBgLtcl7d6ARnmBziRfqGryydaROa7LaY?e=VBFCWU',
  boxBikes: 'https://netorg5471901.sharepoint.com/:f:/g/Ei-Ge5lixFVPnj3J_LfLz3oBbEKNFYbIGcouOvjb_1-CLw?e=pBbMyI',
} as const

export const rentals: readonly Rental[] = [
  /* Containers ------------------------------------------------------------ */
  {
    slug: 'event-cubes',
    name: 'Event Cubes',
    category: 'containers',
    note: 'Shown dressed as a Sephora Collection pop-up, a Best Buy lounge and a trailer-mounted speaker.',
    media: [
      {
        src: eventCubesSephora,
        alt: 'Event cube dressed as a Sephora Collection pop-up with pastel plinths and a patterned backdrop on a lawn.',
      },
      {
        src: eventCubesBestBuy,
        alt: 'Event cube with a Best Buy “Turn Summer On” wrap, a screen and white lounge furniture under umbrellas.',
      },
      {
        src: eventCubes,
        alt: 'Event cube on a trailer wrapped to look like a giant wooden speaker, with Best Buy branding.',
      },
    ],
  },
  {
    slug: '20ft-shipping-container',
    name: "20' Shipping Container",
    category: 'containers',
    specs: [
      { label: 'Model', value: '2020' },
      { label: 'Size', value: "20' container" },
      { label: 'Exterior', value: 'Gloss black' },
      { label: 'Roof', value: 'Gloss black' },
      { label: 'Floor', value: 'Finished flooring' },
      { label: 'Power', value: 'Full electrical' },
      { label: 'Access', value: "Open end · Opens along the 20' side" },
    ],
    media: [
      {
        src: shippingContainer,
        alt: '20-foot container opened along its side onto a timber deck, wrapped in a colourful geometric pattern.',
      },
    ],
  },
  {
    slug: '20ft-container-viewing-deck',
    name: "20' Container w/ Viewing Deck",
    category: 'containers',
    media: [
      {
        src: containerDeck,
        alt: 'Navy 20-foot container with a Cottage Springs Beverage Co. logo, white railings and a rooftop viewing deck under black umbrellas.',
      },
    ],
  },
  { slug: 'serving-containers', name: 'Serving Containers', category: 'containers', media: [] },
  {
    slug: 'tap-trailer',
    name: 'Tap Trailer',
    category: 'containers',
    media: [
      {
        src: tapTrailer,
        alt: 'Compact tap trailer wrapped in bright Minute Maid graphics with its service window open.',
      },
    ],
  },
  { slug: 'new-shape-service-container', name: 'New Shape Service Container', category: 'containers', media: [] },

  /* Trailers & mobile spaces ------------------------------------------------ */
  {
    slug: '2010-horsebox-trailer',
    name: 'Horsebox Trailer',
    year: '2010',
    category: 'trailers',
    media: [
      {
        src: horsebox2010,
        alt: 'White horsebox trailer converted into a bar with a timber interior and an open side door, inside the shop.',
      },
    ],
  },
  {
    slug: '22ft-event-trailer',
    name: "22' Event Trailer",
    category: 'trailers',
    note: 'Shown as a concept render for Pirelli.',
    media: [
      {
        src: eventTrailer,
        alt: 'Concept render of a yellow Pirelli 22-foot event trailer with merchandise displays and a stage deck.',
        kind: 'render',
      },
    ],
  },
  { slug: 'arch-trailer', name: 'Arch Trailer', category: 'trailers', media: [] },
  {
    slug: 'billboard-trailer',
    name: 'Billboard Trailer',
    category: 'trailers',
    media: [
      {
        src: billboardTrailer,
        alt: 'Large white billboard printed with giant NÜTRL vodka soda cans, with visitors standing in front.',
      },
    ],
  },
  {
    slug: 'big-rig',
    name: 'Big Rig',
    category: 'trailers',
    media: [
      {
        src: bigRig,
        alt: 'Red stage trailer with fold-out deck and stairs, set up on a gravel lot under a cloudy sky.',
      },
    ],
  },
  {
    slug: 'expandable-event-space',
    name: 'Expandable Event Space',
    category: 'trailers',
    media: [
      {
        src: expandableSpace,
        alt: 'Black expandable event unit with glass doors, parked beside an office building.',
      },
    ],
  },
  { slug: '26ft-airstream', name: "26' Airstream", category: 'trailers', media: [] },
  { slug: '16ft-airstream', name: "16' Airstream", category: 'trailers', media: [] },
  { slug: '11ft-airstream', name: "11' Airstream", category: 'trailers', media: [] },

  /* Vehicles ----------------------------------------------------------------- */
  {
    slug: '1941-6x6-utility-truck',
    name: '6x6 Utility Truck',
    year: '1941',
    category: 'vehicles',
    media: [{ src: utility1941, alt: 'Olive-green 1941 six-wheel military utility truck with a canvas-covered bed.' }],
  },
  {
    slug: '1968-karmann-ghia',
    name: 'Karmann Ghia',
    year: '1968',
    category: 'vehicles',
    media: [{ src: ghia1968, alt: 'Red 1968 Volkswagen Karmann Ghia convertible.' }],
  },
  {
    slug: '1951-ford-f100',
    name: 'Ford F100',
    year: '1951',
    category: 'vehicles',
    media: [{ src: f1001951, alt: 'Black 1951 Ford F100 pickup with a Route 44 shield on the door, outside a garage.' }],
  },
  {
    slug: '1939-ford-custom',
    name: 'Ford Custom',
    year: '1939',
    category: 'vehicles',
    media: [{ src: ford1939, alt: 'Black 1939 Ford Custom with white-wall tyres and a Bacardí bat logo on the door.' }],
  },
  {
    slug: '1978-corvette-stingray',
    name: 'Corvette Stingray',
    year: '1978',
    category: 'vehicles',
    media: [{ src: corvette1978, alt: 'Black 1978 Chevrolet Corvette Stingray parked inside a garage.' }],
  },
  {
    slug: '1971-fiat-500',
    name: 'Fiat 500',
    year: '1971',
    category: 'vehicles',
    media: [{ src: fiat1971, alt: 'White 1971 Fiat 500 with Acqua Panna branding and a roof rack.' }],
  },
  {
    slug: '1969-volkswagen-bus',
    name: 'Volkswagen Bus',
    year: '1969',
    category: 'vehicles',
    media: [
      {
        src: vwBus1969,
        alt: 'Orange 1969 Volkswagen bus wrapped for Aperol “Aperitivo 1919”, serving guests through its side window.',
      },
    ],
    wrapTemplateUrl: WRAP_TEMPLATE.vwBus,
  },
  {
    slug: '2019-ford-sprinter',
    name: 'Ford Sprinter',
    year: '2019',
    category: 'vehicles',
    media: [{ src: sprinter2019, alt: 'Van with a green jungle-print wrap, photographed from a low angle.' }],
    wrapTemplateUrl: WRAP_TEMPLATE.sprinter,
  },
  {
    slug: '1970-citroen-milk-truck',
    name: 'Citroën Milk Truck',
    year: '1970',
    category: 'vehicles',
    media: [
      {
        src: citroen1970,
        alt: 'White 1970 Citroën H van lettered “Bake It Forward”, parked on a residential street with its service window open.',
      },
    ],
    wrapTemplateUrl: WRAP_TEMPLATE.citroen,
  },
  {
    slug: '1971-gmc-1500',
    name: 'GMC 1500',
    year: '1971',
    category: 'vehicles',
    media: [{ src: gmc1971, alt: 'Black 1971 GMC 1500 pickup parked on grass.' }],
  },
  {
    slug: '2022-porsche-gt4',
    name: 'Porsche GT4',
    year: '2022',
    category: 'vehicles',
    media: [{ src: porsche2022, alt: 'White 2022 Porsche GT4 on a gravel drive.' }],
  },
  {
    slug: '1928-chrysler-model-52',
    name: 'Chrysler Model 52',
    year: '1928',
    category: 'vehicles',
    media: [{ src: chrysler1928, alt: 'Grey 1928 Chrysler Model 52 sedan parked on cracked pavement.' }],
  },
  {
    slug: '2023-dodge-challenger-hellcat',
    name: 'Dodge Challenger Hellcat',
    year: '2023',
    category: 'vehicles',
    media: [{ src: hellcat2023, alt: 'Dark blue 2023 Dodge Challenger SRT Hellcat on a country road.' }],
  },
  {
    slug: 'workhorse',
    name: 'Workhorse',
    category: 'vehicles',
    note: 'Dimensions are marked on the photo.',
    media: [
      {
        src: workhorse,
        alt: 'White Workhorse step van in the snow, annotated with red dimension lines.',
      },
    ],
    wrapTemplateUrl: WRAP_TEMPLATE.workhorse,
  },
  {
    slug: 'piaggio-ape',
    name: 'Piaggio Ape',
    category: 'vehicles',
    media: [{ src: piaggioApe, alt: 'Piaggio Ape three-wheeler wrapped in a bold geometric pattern, inside the shop.' }],
  },

  /* Bars, games & walls ------------------------------------------------------ */
  {
    slug: 'box-bikes',
    name: 'Box Bikes',
    category: 'additional',
    media: [
      {
        src: boxBikes,
        alt: 'Bud Light Mango box bike with a yellow branded cart and two staff members on a city sidewalk.',
      },
    ],
    wrapTemplateUrl: WRAP_TEMPLATE.boxBikes,
  },
  {
    slug: 'sampling-cart',
    name: 'Sampling Cart',
    category: 'additional',
    media: [{ src: samplingCart, alt: 'Orange Skip sampling cart with a canopy frame, inside the Route44 shop.' }],
  },
  {
    slug: 'plexi-bars',
    name: 'Plexi-Bars',
    category: 'additional',
    media: [{ src: plexiBars, alt: 'Clear acrylic bar dressed with a pink “The Fat Bao Experience” panel.' }],
  },
  {
    slug: 'pop-a-shot',
    name: 'Pop-A-Shot',
    category: 'additional',
    media: [{ src: popAShot, alt: 'Blue and red Pop-A-Shot basketball arcade game on a turf floor in a warehouse.' }],
  },
  {
    slug: 'metal-bars',
    name: 'Metal Bars',
    category: 'additional',
    media: [
      {
        src: metalBars,
        alt: 'Samsung Galaxy AI Sticker Studio counter with a wood-panelled bar front and a screen wall.',
      },
    ],
  },
  {
    slug: 'wall-rentals',
    name: 'Wall Rentals',
    category: 'additional',
    media: [{ src: wallRentals, alt: 'Long pixel-art wall graphic reading “Merchants with super powers” in an event hall.' }],
  },
]

export function getRentalsByCategory(category: RentalCategory): Rental[] {
  return rentals.filter((rental) => rental.category === category)
}

export function rentalLabel(rental: Rental): string {
  return rental.year ? `${rental.year} ${rental.name}` : rental.name
}

/** Contact page prefilled with this asset. */
export function rentalInquiryHref(rental: Rental): Route {
  return routes.inquiry({ service: 'rentals', reference: `Rental: ${rentalLabel(rental)}` })
}
