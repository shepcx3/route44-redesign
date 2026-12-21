/**
 * Services.
 *
 * Copy is built from Route44's own published wording (route44.ca home page,
 * service pages, facilities page and earlier versions of those pages quoted
 * in search results). Capabilities and equipment are only those Route44
 * lists. FAQ answers restate published information; nothing here promises
 * turnaround times, prices or guarantees that Route44 has not published.
 */
import type { Route } from 'next'

import { routes } from '@/lib/routes'

import type { Service, ServiceSlug } from './types'

import acquaPanna01 from '@/assets/work/acqua-panna/01.jpg'
import aperol01 from '@/assets/work/aperol/01.jpg'
import audi01 from '@/assets/work/audi/01.jpg'
import bacardi01 from '@/assets/work/bacardi/01.jpg'
import budLight01 from '@/assets/work/bud-light/01.jpg'
import everie01 from '@/assets/work/everie/01.jpg'
import gayLea02 from '@/assets/work/gay-lea/02.jpg'
import gayLea04 from '@/assets/work/gay-lea/04.jpg'
import siriusxm01 from '@/assets/work/siriusxm/01.jpg'
import tacoBell01 from '@/assets/work/taco-bell/01.jpg'
import vodkaSoda01 from '@/assets/work/vodka-soda-displays/01.jpg'
import rbc01 from '@/assets/work/rbc-training-ground/01.jpg'
import cadRender from '@/assets/studio/cad-render-dimensions.jpg'
import craneLift from '@/assets/studio/crane-lift.jpg'
import designerAtDesk from '@/assets/studio/designer-at-desk.jpg'
import forkliftContainer from '@/assets/studio/forklift-container.jpg'
import laserCutter from '@/assets/studio/laser-cutter.jpg'
import scissorLift from '@/assets/studio/scissor-lift-install.jpg'
import shopFloor from '@/assets/studio/shop-floor.jpg'
import tourRockies from '@/assets/studio/tour-rockies.jpg'
import truckInShop from '@/assets/studio/truck-in-shop.jpg'
import uvPrinter from '@/assets/studio/uv-flatbed-printer.jpg'
import fleetAtHq from '@/assets/studio/fleet-at-hq.jpg'

export const services: readonly Service[] = [
  {
    slug: 'design-engineering',
    number: '01',
    name: 'Design & Engineering',
    summary: 'Concepts, renderings, CAD and engineer drawings. Where ideas become build-ready.',
    headline: 'Where ideas become build-ready.',
    intro: [
      'Every Route44 build starts as a plan, rendering or drawing that shows the complete concept before anything is manufactured.',
      'Creative and mechanical design at nearly any scale: first ideas and concepting, renderings, CAD and engineer drawings, then production-ready files and specs that go straight to the shop floor.',
    ],
    capabilities: [
      'Creative concept & ideation',
      'Renderings, CAD & engineer drawings',
      'Production-ready files & specs',
      'Design for print, fabrication and vehicles',
    ],
    media: [
      { src: designerAtDesk, alt: 'Route44 designer in a Route 44 cap working across two monitors at a studio desk.' },
      {
        src: cadRender,
        alt: 'Dimensioned render of a printed display wall with product shelving, marked in feet and inches.',
        kind: 'render',
      },
      {
        src: gayLea02,
        alt: 'Monitor showing the design for the Milk & Cookie Delivery Co. van with Gay Lea branding.',
        kind: 'render',
      },
    ],
    relatedProjects: [
      'gay-lea-milk-and-cookie-delivery',
      'aperol-spritz',
      'corona-beach-bar',
      'pirelli-event-trailer',
      'big-wave-beach-bar-concept',
      'appleton-estate-brand-room',
    ],
    faqs: [
      {
        question: 'Can you take a project from concept all the way to install?',
        answer:
          'Yes. Route44 is a full-service experiential production partner: design, fabrication, transport and installation are handled end-to-end by one team, so the drawings and the build stay connected.',
      },
      {
        question: 'We already have creative from our agency. Can you work from it?',
        answer:
          'Yes. Route44 is a production house for agencies of every size and works directly with brands too. Existing creative becomes renderings, CAD and engineer drawings, and production-ready files.',
      },
      {
        question: 'What do we receive before production starts?',
        answer:
          'Renderings, CAD and engineer drawings, and production-ready files and specs, so everyone signs off on the same plan before anything is built.',
      },
    ],
    seo: {
      title: 'Design & Engineering for Brand Activations',
      description:
        'Concept, renderings, CAD and engineer drawings for experiential builds, retail displays and vehicles. Route44 turns ideas into build-ready plans in Toronto, Vancouver and Florida.',
    },
  },
  {
    slug: 'print-production',
    number: '02',
    name: 'Print Production',
    summary: 'Large-format, speciality and tactile print, produced in-house.',
    headline: 'Large-format, speciality and tactile.',
    intro: [
      'Premium print and imaging, produced in-house: digital and wide-format printing, vehicle wraps, 3M vinyl and large-format UV inkjet.',
      'From window graphics to a barn wrapped end to end, Route44 prints direct to substrate, on vinyl and on dye-sublimation fabric, and finishes retail packaging with specialty effects.',
    ],
    capabilities: [
      'Vinyl, wraps & direct-to-substrate',
      'Dye-sublimation fabric',
      'Retail packaging & specialty finishes',
      'Vehicle wraps & 3M vinyl',
      'Wide-format & large-format UV printing',
      'Large-format printing at Route44 West',
    ],
    equipment: ['HP Latex roll-to-roll printing', 'AGFA Anapurna UV flatbed', 'Graphtec cutter', 'Kongsberg router'],
    media: [
      {
        src: uvPrinter,
        alt: 'Large-format UV flatbed printer in the Route44 print facility, with print stock on carts.',
      },
      {
        src: siriusxm01,
        alt: 'Black barn wrapped with large SiriusXM logos and the words “Get Closer” under a clear blue sky.',
      },
      {
        src: audi01,
        alt: 'Wall-sized mural of an Audi Formula 1 car in red light with the line “Entering the Apex of Racing in 2026”.',
      },
    ],
    relatedProjects: [
      'siriusxm-get-closer-barn',
      'audi-f1-mural',
      'metro-moi-window-graphics',
      'xbox-game-pass-ice-hut',
      'kfc-festive-fizz',
      'nutrl-billboard-trailer',
      'partner-kickoff-2026',
    ],
    faqs: [
      {
        question: 'What can you print on?',
        answer:
          'Vinyl and vehicle wraps, rigid boards printed direct to substrate, dye-sublimation fabric, and retail packaging with specialty finishes, with routing and cutting in the same facility.',
      },
      {
        question: 'Do you install what you print?',
        answer:
          'Yes. Install, teardown and on-site support are part of the service, from window graphics and murals to building and vehicle wraps.',
      },
      {
        question: 'Can you print on the West Coast?',
        answer:
          'Yes. Route44 West in North Vancouver offers printing and large-format printing, alongside storage, cross-docking and logistics.',
      },
    ],
    seo: {
      title: 'Large Format Printing in Toronto',
      description:
        'Large format printing, vehicle wraps, 3M vinyl, UV direct-to-substrate, dye-sublimation fabric and retail packaging, printed in-house by Route44 in Bradford, Ontario and North Vancouver.',
    },
  },
  {
    slug: 'custom-fabrication',
    number: '03',
    name: 'Custom Fabrication',
    summary: 'Custom builds in wood and metal, made in-house.',
    headline: 'Custom builds, made in-house.',
    intro: [
      'Custom wood and metal fabrication, CNC cutting and laser etching, all in-house. Route44 North is where the wood gets cut.',
      'Facades, stages, pop-ups, displays, floats and mobile builds, made to be transported, installed, taken down and used again.',
    ],
    capabilities: [
      'Custom wood & metal fabrication',
      'CNC cutting & laser etching',
      'Vehicles, trailers & mobile builds',
      'Vacuum forming',
      'Storage, asset management & reuse',
    ],
    equipment: ['Kongsberg router', 'Epilog Fusion Pro laser', 'Vacuum forming', 'Wood shop at Route44 North'],
    media: [
      { src: shopFloor, alt: 'Route44 fabrication shop with workbenches, a cutting table and materials in progress.' },
      { src: laserCutter, alt: 'Epilog Fusion Pro laser cutter in the Route44 facility.' },
      { src: truckInShop, alt: 'White Route 44 pickup parked inside the Route44 shop.' },
    ],
    relatedProjects: [
      'prime-video-beast-games',
      'casa-bacardi',
      'kraft-heinz-parade-float',
      'lindt-lindor-holiday-facade',
      'adidas-foosball-table',
      'cottage-springs',
      'timber-sun-stage',
    ],
    faqs: [
      {
        question: 'What do you build with?',
        answer:
          'Wood and metal, with CNC routing, laser cutting and etching, and vacuum forming in-house. Printed finishes come from Route44’s own print facility.',
      },
      {
        question: 'Can a build travel from city to city?',
        answer:
          'That is the brief Route44 builds for: hands-on, detail-obsessed and built to travel, from one-day installs to national tours.',
      },
      {
        question: 'What happens to a build after the activation?',
        answer: 'Route44 offers storage, asset management and reuse, so a build can be stored and brought back out.',
      },
    ],
    seo: {
      title: 'Custom Fabrication in Toronto',
      description:
        'Custom fabrication for brand activations and events across Ontario: wood and metal builds, CNC cutting, laser etching and mobile builds, made in-house by Route44.',
    },
  },
  {
    slug: 'experiential-activations',
    number: '04',
    name: 'Experiential Activations',
    summary: 'Full-service experiential events, from concept to on-site execution.',
    headline: 'From concept to on-site execution.',
    intro: [
      'Full-service experiential events, brought to life through design, fabrication, logistics, vehicle rental and on-site setup.',
      'From one-day installs to national tours, Route44 handles the execution end-to-end, so you can focus on the idea, not the logistics.',
    ],
    capabilities: [
      'Creative concept & ideation',
      'Fabrication & print in-house',
      'Vehicle & asset rental',
      'Site visits, surveys & logistics',
      'Install, teardown & on-site support',
      'Storage, asset management & reuse',
    ],
    media: [
      {
        src: bacardi01,
        alt: 'Crowd outside a turquoise Casa Bacardí building façade with a “Cocktails Givrés” sign at an outdoor festival.',
      },
      {
        src: rbc01,
        alt: 'RBC Training Ground course inside an arena lit in blue, with lane markings, barriers and branded signage.',
      },
      { src: budLight01, alt: 'Crowd in front of a blue Bud Light booth topped with oversized drink cans.' },
    ],
    relatedProjects: [
      'prime-video-beast-games',
      'casa-bacardi',
      'rbc-training-ground',
      'shein-light-arches',
      'rogers-activation',
      'sephora-pop-ups',
      'michelob-ultra-fifa-world-cup-26',
    ],
    faqs: [
      {
        question: 'How big a project can you take on?',
        answer:
          'Whether it’s in a small spot for a single hour, or travelling across the country for a month straight, there’s no project Route44 won’t happily take on.',
      },
      {
        question: 'Do you work with agencies or brands?',
        answer:
          'Both. Route44 is a full-service production partner for brands and agencies, and a production house for agencies of every size.',
      },
      {
        question: 'Can you support the activation on-site?',
        answer: 'Yes. Install, teardown and on-site support are part of every end-to-end project.',
      },
    ],
    seo: {
      title: 'Experiential Marketing Production in Canada & the US',
      description:
        'Experiential production and brand activation production from Toronto, Vancouver and Florida: design, fabrication, logistics, vehicles and on-site execution by Route44.',
    },
  },
  {
    slug: 'vehicles-mobile-tours',
    number: '05',
    name: 'Vehicles & Mobile Tours',
    summary: 'Custom, oversized and vintage vehicles, trailers and mobile builds.',
    headline: 'Built to travel.',
    intro: [
      'Custom, unique, oversized and vintage vehicles, ready for complete in-house customization of almost any kind: wraps, interiors, service windows and full conversions.',
      'Can’t find your ride? Route44 builds custom vehicles too. Need something special? Give us a shout and let’s talk about building your dream vehicle.',
    ],
    capabilities: [
      'Vehicles, trailers & mobile builds',
      'Vehicle wraps & 3M vinyl',
      'Complete in-house customization',
      'Custom vehicle builds',
      'Road transportation for tours',
      '100+ rental assets',
    ],
    media: [
      {
        src: tourRockies,
        alt: 'White Route 44 pickup towing an enclosed trailer at a mountain roadside stop.',
      },
      {
        src: aperol01,
        alt: 'Orange 1969 Volkswagen bus wrapped for Aperol “Aperitivo 1919”, with a server at the window and guests walking past.',
      },
      {
        src: acquaPanna01,
        alt: 'White vintage Fiat 500 with Acqua Panna branding and a roof rack, with a man in white posing beside it.',
      },
    ],
    relatedProjects: [
      'aperol-spritz',
      'toronto-blue-jays-world-series-truck',
      'skip-petsmart',
      'kfc-festive-fizz',
      'nimbooz-tuk-tuk',
      'gay-lea-bake-it-forward',
      'minute-maid-tap-trailer',
    ],
    faqs: [
      {
        question: 'Can you brand one of your rental vehicles for us?',
        answer:
          'Yes. The fleet is ready for complete in-house customization, and wrap templates are available for the VW Bus, Sprinter, Citroën, Workhorse and box bikes.',
      },
      {
        question: 'Can you build a vehicle that doesn’t exist yet?',
        answer: 'Yes. Route44 builds custom vehicles. Tell us what you have in mind and we’ll talk through the build.',
      },
      {
        question: 'Do you run multi-stop tours?',
        answer:
          'Yes. Route44 handles national tours as well as one-day installs. A cross-country event with 50 different setups and tear-downs? No problem.',
      },
    ],
    seo: {
      title: 'Mobile Marketing Vehicles in Canada',
      description:
        'Mobile marketing vehicles, custom promotional trailers and vintage vehicle rentals, wrapped and built in-house for brand tours across Canada and the US by Route44.',
    },
  },
  {
    slug: 'installation-logistics',
    number: '06',
    name: 'Installation & Logistics',
    summary: 'Site surveys, transport, install, teardown and on-site support.',
    headline: 'Handled with ease from start to finish.',
    intro: [
      'Logistics is the detailed coordination of a complex operation involving people, products, facilities and supplies. Route44 provides road transportation, international logistics and supply-chain management for experiential events.',
      'A cross-country event with 50 different setups and tear-downs? No problem. Site visits and surveys come first; install, teardown and on-site support follow, with storage and reuse after the event.',
    ],
    capabilities: [
      'Site visits, surveys & logistics',
      'Road transportation',
      'International logistics',
      'Install, teardown & on-site support',
      'Storage, asset management & reuse',
      'Cross-docking at Route44 West',
    ],
    media: [
      {
        src: craneLift,
        alt: 'Crane hook and chains lifting a load against a bright cloudy sky on an install site.',
      },
      {
        src: forkliftContainer,
        alt: 'Red forklift lifting a turquoise container module beside a building on install day.',
      },
      {
        src: scissorLift,
        alt: 'Installer on a scissor lift inside a venue, with a white Route 44 pickup parked below.',
      },
    ],
    relatedProjects: [
      'siriusxm-get-closer-barn',
      'audi-f1-mural',
      'metro-moi-window-graphics',
      'rbc-training-ground',
      'rogers-activation',
      'partner-kickoff-2026',
    ],
    faqs: [
      {
        question: 'Can you handle projects in the United States?',
        answer:
          'Yes. Route44 Florida in Pompano Beach covers logistics, account servicing, installations and activations in the US, and the logistics team handles international shipments.',
      },
      {
        question: 'Do you visit the site before install?',
        answer: 'Yes. Site visits and surveys are part of the logistics scope, before anything is loaded onto a truck.',
      },
      {
        question: 'Can you store our assets between events?',
        answer:
          'Yes. Storage, asset management and reuse are part of the service, with storage and cross-docking at Route44 West in North Vancouver.',
      },
    ],
    seo: {
      title: 'Event Installation & Logistics',
      description:
        'Site surveys, road transportation, international logistics, installation, teardown and storage for brand activations and tours, from Route44 in Ontario, BC and Florida.',
    },
  },
  {
    slug: 'packaging-displays',
    number: '07',
    name: 'Packaging & Displays',
    summary: 'Retail displays, packaging, custom kitting and in-store builds.',
    headline: 'Retail displays, packaging & custom kitting.',
    intro: [
      'Trade tools, in-store retail displays, pop-up stores and window displays, plus packaging, product displays, marketing materials and custom kitting.',
      'Printed, finished and built under one roof at Route44 HQ, which houses the print, build and vehicle facilities.',
    ],
    capabilities: [
      'In-store retail displays',
      'Pop-up stores & window displays',
      'Packaging & specialty finishes',
      'Product displays & trade tools',
      'Marketing materials',
      'Custom kitting',
    ],
    media: [
      {
        src: tacoBell01,
        alt: 'Purple Taco Bell floor display shaped like a food truck, stocked with sauce and snack products.',
      },
      {
        src: gayLea04,
        alt: 'Open Gay Lea Baking Puzzle kit with an illustrated lid, a printed puzzle box and a pack of Gay Lea butter.',
      },
      { src: everie01, alt: 'Tall yellow Everie floor display with circular product shelves against a white wall.' },
      {
        src: vodkaSoda01,
        alt: 'Two illuminated four-sided retail displays stocked with canned drinks in a liquor store.',
      },
    ],
    relatedProjects: [
      'taco-bell-food-truck-display',
      'gay-lea-baking-puzzle',
      'everie-floor-display',
      'kolab-project-counter-display',
      'vodka-soda-retail-displays',
      'wildlife-stickers-and-mailers',
      'babe-wine-in-the-sky',
    ],
    faqs: [
      {
        question: 'Do you produce kits and mailers?',
        answer:
          'Yes. Custom kitting sits alongside packaging, product displays and marketing materials in Route44’s retail work.',
      },
      {
        question: 'Do you make window and pop-up displays?',
        answer: 'Yes. Route44 produces trade tools, in-store retail displays, pop-up stores and window displays.',
      },
    ],
    seo: {
      title: 'Retail Displays, Packaging & Custom Kitting',
      description:
        'In-store retail displays, pop-ups, window displays, packaging with specialty finishes and custom kitting, designed, printed and built by Route44 in Ontario.',
    },
  },
  {
    slug: 'rentals',
    number: '08',
    name: 'Rentals',
    summary: '100+ rental assets: vintage vehicles, trailers, containers and event builds.',
    headline: 'Can’t find your ride? We build custom vehicles.',
    intro: [
      'More than 100 rental assets: vintage vehicles, trailers, containers, bars, games and walls, ready for complete in-house customization.',
    ],
    capabilities: ['Vintage & specialty vehicles', 'Event trailers & containers', 'Bars, games & walls', 'Wraps & customization'],
    media: [
      {
        src: fleetAtHq,
        alt: 'Route 44 cargo van and pickup parked outside the Route44 facility.',
      },
    ],
    relatedProjects: ['aperol-spritz', 'acqua-panna-fiat-500', 'minute-maid-tap-trailer', 'best-buy-event-cubes'],
    faqs: [],
    seo: {
      title: 'Rentals',
      description: 'Vintage vehicles, trailers, containers and event builds for rent from Route44.',
    },
  },
]

export function getService(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug)
}

/** Services that have their own /services/[slug] page (Rentals lives at /rentals). */
export const serviceDetailSlugs = services.filter((service) => service.slug !== 'rentals').map((service) => service.slug)

export function serviceHref(service: Pick<Service, 'slug'>): Route {
  return service.slug === 'rentals' ? routes.rentals : routes.service(service.slug)
}

export function serviceName(slug: ServiceSlug): string {
  return getService(slug)?.name ?? slug
}
