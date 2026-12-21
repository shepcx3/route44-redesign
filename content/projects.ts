/**
 * Portfolio entries.
 *
 * Source: the photography Route44 publishes on route44.ca (XM Production,
 * Print Production, Brand Packaging, Design, Vehicles and Our Team pages).
 * Each entry groups the photos of one brand. Captions describe only what the
 * photos show: no dates, locations, budgets, results or narratives that are
 * not visible or published. Brands are named as they appear in the images.
 * See docs/APPROVALS.md before launch: client permission is still required.
 */
import type { Project, WorkCategory } from './types'

import acquaPanna01 from '@/assets/work/acqua-panna/01.jpg'
import adidas01 from '@/assets/work/adidas/01.jpg'
import aperol01 from '@/assets/work/aperol/01.jpg'
import aperol02 from '@/assets/work/aperol/02.jpg'
import aperol03 from '@/assets/work/aperol/03.jpg'
import aperol04 from '@/assets/work/aperol/04.jpg'
import appleton01 from '@/assets/work/appleton-estate/01.jpg'
import audi01 from '@/assets/work/audi/01.jpg'
import babe01 from '@/assets/work/babe-wine/01.jpg'
import bacardi01 from '@/assets/work/bacardi/01.jpg'
import bacardi02 from '@/assets/work/bacardi/02.jpg'
import beast01 from '@/assets/work/beast-games/01.jpg'
import bestBuy01 from '@/assets/work/best-buy/01.jpg'
import bestBuy02 from '@/assets/work/best-buy/02.jpg'
import bigWave01 from '@/assets/work/big-wave/01.jpg'
import biogaia01 from '@/assets/work/biogaia/01.jpg'
import budLight01 from '@/assets/work/bud-light/01.jpg'
import budLight02 from '@/assets/work/bud-light/02.jpg'
import budLight03 from '@/assets/work/bud-light/03.jpg'
import budweiser01 from '@/assets/work/budweiser/01.jpg'
import budweiser02 from '@/assets/work/budweiser/02.jpg'
import budweiser03 from '@/assets/work/budweiser/03.jpg'
import corona01 from '@/assets/work/corona/01.jpg'
import corona02 from '@/assets/work/corona/02.jpg'
import corona03 from '@/assets/work/corona/03.jpg'
import cottage01 from '@/assets/work/cottage-springs/01.jpg'
import cottage02 from '@/assets/work/cottage-springs/02.jpg'
import everie01 from '@/assets/work/everie/01.jpg'
import gayLea01 from '@/assets/work/gay-lea/01.jpg'
import gayLea02 from '@/assets/work/gay-lea/02.jpg'
import gayLea03 from '@/assets/work/gay-lea/03.jpg'
import gayLea04 from '@/assets/work/gay-lea/04.jpg'
import highPark01 from '@/assets/work/high-park/01.jpg'
import kfc01 from '@/assets/work/kfc-festive-fizz/01.jpg'
import kolab01 from '@/assets/work/kolab-project/01.jpg'
import kraft01 from '@/assets/work/kraft-heinz/01.jpg'
import landRover01 from '@/assets/work/land-rover/01.jpg'
import lindt01 from '@/assets/work/lindt/01.jpg'
import metro01 from '@/assets/work/metro-moi/01.jpg'
import michelob01 from '@/assets/work/michelob-ultra-fifa-world-cup-26/01.jpg'
import minuteMaid01 from '@/assets/work/minute-maid/01.jpg'
import nimbooz01 from '@/assets/work/nimbooz/01.jpg'
import nutrl01 from '@/assets/work/nutrl/01.jpg'
import partner01 from '@/assets/work/partner-kickoff-2026/01.jpg'
import pirelli01 from '@/assets/work/pirelli/01.jpg'
import rbc01 from '@/assets/work/rbc-training-ground/01.jpg'
import recovery01 from '@/assets/work/recovery-studio/01.jpg'
import rogers01 from '@/assets/work/rogers/01.jpg'
import samsung01 from '@/assets/work/samsung/01.jpg'
import sephora01 from '@/assets/work/sephora/01.jpg'
import sephora02 from '@/assets/work/sephora/02.jpg'
import shein01 from '@/assets/work/shein/01.jpg'
import siriusxm01 from '@/assets/work/siriusxm/01.jpg'
import skip01 from '@/assets/work/skip/01.jpg'
import skip02 from '@/assets/work/skip/02.jpg'
import tacoBell01 from '@/assets/work/taco-bell/01.jpg'
import sunStage01 from '@/assets/work/timber-sun-stage/01.jpg'
import blueJays01 from '@/assets/work/toronto-blue-jays/01.jpg'
import vodkaSoda01 from '@/assets/work/vodka-soda-displays/01.jpg'
import volvo01 from '@/assets/work/volvo/01.jpg'
import wildlife01 from '@/assets/work/wildlife-cannabis/01.jpg'
import xbox01 from '@/assets/work/xbox-game-pass/01.jpg'

export const projects: readonly Project[] = [
  {
    slug: 'prime-video-beast-games',
    client: 'Prime Video',
    title: 'Beast Games prize cube',
    caption: 'A glass-fronted Beast Games cube for Prime Video, stacked with the show’s USD $5,000,000 prize in a downtown plaza.',
    categories: ['experiential', 'fabrication'],
    media: [
      {
        src: beast01,
        alt: 'Black Beast Games display cube with a glass front showing stacked cash and the words USD $5,000,000, in a downtown plaza.',
        // Keep the cube's lettering in frame when the square photo is cropped wide.
        position: '50% 28%',
      },
    ],
    services: ['custom-fabrication', 'experiential-activations', 'installation-logistics'],
    source: ['home', 'xm-production'],
    featured: true,
  },
  {
    slug: 'casa-bacardi',
    client: 'Bacardí',
    title: 'Casa Bacardí',
    caption: 'Casa Bacardí serving “Cocktails Givrés” to a festival crowd, and a Bacardí-branded 1939 Ford Custom from the Route44 fleet.',
    categories: ['experiential', 'fabrication', 'vehicles'],
    media: [
      {
        src: bacardi01,
        alt: 'Crowd outside a turquoise Casa Bacardí building façade with a “Cocktails Givrés” sign at an outdoor festival.',
      },
      {
        src: bacardi02,
        alt: 'Black 1939 Ford Custom with a Bacardí bat logo on the door, parked on a gravel lot.',
      },
    ],
    services: ['experiential-activations', 'custom-fabrication', 'vehicles-mobile-tours'],
    source: ['home', 'xm-production', 'vehicles'],
    featured: true,
  },
  {
    slug: 'kraft-heinz-parade-float',
    client: 'Kraft Heinz',
    title: 'Parade float',
    caption: 'A Kraft Heinz parade float topped with two oversized golden teddy bears.',
    categories: ['fabrication', 'experiential', 'vehicles'],
    media: [
      {
        src: kraft01,
        alt: 'Kraft Heinz parade float with two giant golden teddy bears in green bow ties on a colourful base.',
      },
    ],
    services: ['custom-fabrication', 'vehicles-mobile-tours', 'experiential-activations'],
    source: ['home', 'xm-production'],
    featured: true,
  },
  {
    slug: 'siriusxm-get-closer-barn',
    client: 'SiriusXM',
    title: 'Get Closer barn',
    caption: 'A full barn wrapped in SiriusXM “Get Closer” graphics.',
    categories: ['print', 'installations'],
    media: [
      {
        src: siriusxm01,
        alt: 'Black barn wrapped with large SiriusXM logos and the words “Get Closer” under a clear blue sky.',
      },
    ],
    services: ['print-production', 'installation-logistics'],
    source: ['home', 'print-production'],
    featured: true,
  },
  {
    slug: 'rbc-training-ground',
    client: 'RBC',
    title: 'Training Ground',
    caption: 'An RBC Training Ground course built inside an arena under blue light.',
    categories: ['experiential', 'installations', 'fabrication'],
    media: [
      {
        src: rbc01,
        alt: 'RBC Training Ground course inside an arena lit in blue, with lane markings, barriers and branded signage.',
      },
    ],
    services: ['experiential-activations', 'installation-logistics', 'custom-fabrication'],
    source: ['home', 'xm-production'],
    featured: true,
  },
  {
    slug: 'xbox-game-pass-ice-hut',
    client: 'Xbox',
    title: 'Game Pass ice hut',
    caption: 'An ice-fishing hut dressed in Xbox Game Pass graphics, with a flag reading “Anywhere”, out on the ice.',
    categories: ['print', 'fabrication', 'experiential'],
    media: [
      {
        src: xbox01,
        alt: 'Wooden ice-fishing hut with Xbox Game Pass graphics and a large green flag reading “Anywhere”, on snow-covered ice.',
      },
    ],
    services: ['print-production', 'custom-fabrication', 'experiential-activations'],
    source: ['home'],
    featured: true,
  },
  {
    slug: 'shein-light-arches',
    client: 'SHEIN',
    title: 'Light arches',
    caption: 'Illuminated SHEIN arches at dusk, with a Ferris wheel turning behind them.',
    categories: ['experiential', 'fabrication'],
    media: [
      {
        src: shein01,
        alt: 'Illuminated iridescent SHEIN arches at dusk, with a lit Ferris wheel in the background.',
      },
    ],
    services: ['experiential-activations', 'custom-fabrication'],
    source: ['home', 'xm-production'],
  },
  {
    slug: 'sephora-pop-ups',
    client: 'Sephora',
    title: 'Living wall & Sephora Collection pop-up',
    caption: 'Two Sephora builds: a planted living wall with the Sephora logo, and a colourful Sephora Collection pop-up built around an event cube.',
    categories: ['experiential', 'retail', 'fabrication'],
    media: [
      {
        src: sephora02,
        alt: 'Sephora Collection pop-up with a black branded cube, pastel display plinths and a colourful patterned backdrop on a lawn.',
      },
      {
        src: sephora01,
        alt: 'Sephora logo on a living green wall above landscaped planters with bamboo, beneath an elevated roadway.',
      },
    ],
    services: ['experiential-activations', 'custom-fabrication', 'rentals'],
    source: ['home', 'xm-production', 'vehicles'],
  },
  {
    slug: 'cottage-springs',
    client: 'Cottage Springs',
    title: 'The Cottage & container deck',
    caption: 'An A-frame “The Cottage” lounge with a fire pit, and a Cottage Springs Beverage Co. container bar with a rooftop viewing deck.',
    categories: ['experiential', 'fabrication'],
    media: [
      {
        src: cottage01,
        alt: 'A-frame set titled “The Cottage” with timber decking, wooden benches and a central fire pit.',
      },
      {
        src: cottage02,
        alt: 'Navy 20-foot container with a Cottage Springs Beverage Co. logo, white railings and a rooftop viewing deck under black umbrellas.',
      },
    ],
    services: ['custom-fabrication', 'experiential-activations', 'rentals'],
    source: ['xm-production', 'vehicles'],
    featured: true,
  },
  {
    slug: 'toronto-blue-jays-world-series-truck',
    client: 'Toronto Blue Jays',
    title: 'World Series 2025 truck',
    caption: 'A pickup wrapped in Blue Jays World Series 2025 graphics (“Want It All”), carrying an oversized bottle in its bed.',
    categories: ['vehicles', 'print', 'fabrication'],
    media: [
      {
        src: blueJays01,
        alt: 'Pickup truck wrapped in Toronto Blue Jays World Series 2025 graphics with a giant black bottle mounted in the bed.',
      },
    ],
    services: ['vehicles-mobile-tours', 'print-production', 'custom-fabrication'],
    source: ['home', 'xm-production'],
  },
  {
    slug: 'bud-light',
    client: 'Bud Light',
    title: 'Booth, Pride boat & box bike',
    caption: 'Bud Light across three formats: a booth topped with oversized cans, a boat wrapped for Pride and a Bud Light Mango box bike.',
    categories: ['experiential', 'vehicles', 'print'],
    media: [
      {
        src: budLight01,
        alt: 'Crowd in front of a blue Bud Light booth topped with oversized drink cans.',
      },
      {
        src: budLight02,
        alt: 'Boat wrapped in Bud Light branding and a rainbow Pride graphic reading “Thanks for coming out”.',
      },
      {
        src: budLight03,
        alt: 'Bud Light Mango box bike with a yellow branded cart and two staff members on a city sidewalk.',
      },
    ],
    services: ['experiential-activations', 'vehicles-mobile-tours', 'print-production', 'rentals'],
    source: ['home', 'xm-production', 'our-team', 'vehicles'],
  },
  {
    slug: 'michelob-ultra-fifa-world-cup-26',
    client: 'Michelob ULTRA',
    title: 'FIFA World Cup 26 trophy display',
    caption: 'An illuminated FIFA World Cup 26 trophy display on a Michelob ULTRA base, in a dark event hall.',
    categories: ['experiential', 'fabrication'],
    media: [
      {
        src: michelob01,
        alt: 'Illuminated FIFA World Cup 26 trophy display on a Michelob ULTRA base, in a dark hall with patterned floor lighting.',
      },
    ],
    services: ['custom-fabrication', 'experiential-activations'],
    source: ['home', 'xm-production'],
  },
  {
    slug: 'rogers-activation',
    client: 'Rogers',
    title: 'Circular activation',
    caption: 'A circular red Rogers activation with a central screen tower, set up on a festival site.',
    categories: ['experiential', 'fabrication'],
    media: [
      {
        src: rogers01,
        alt: 'Aerial view of a curving red Rogers enclosure around a central screen tower on a festival lawn, with a white dome tent behind.',
      },
    ],
    services: ['experiential-activations', 'custom-fabrication', 'installation-logistics'],
    source: ['home', 'xm-production'],
  },
  {
    slug: 'lindt-lindor-holiday-facade',
    client: 'Lindt',
    title: 'Lindor holiday façade',
    caption: 'A brick-clad Lindt Lindor structure with a garlanded red front door.',
    categories: ['experiential', 'fabrication'],
    media: [
      {
        src: lindt01,
        alt: 'Brick-clad Lindt Lindor structure with a red front door framed by Christmas garland and small trees.',
      },
    ],
    services: ['custom-fabrication', 'experiential-activations'],
    source: ['home', 'xm-production'],
  },
  {
    slug: 'land-rover-defender-trophy',
    client: 'Land Rover',
    title: 'Defender Trophy',
    caption: 'A yellow Defender staged beside Defender Trophy signage on a landscaped outdoor set.',
    categories: ['experiential', 'installations'],
    media: [
      {
        src: landRover01,
        alt: 'Yellow and black Land Rover Defender beside a Defender Trophy “Apply now” sign, with boulders and plants.',
      },
    ],
    services: ['experiential-activations', 'installation-logistics'],
    source: ['home', 'xm-production'],
  },
  {
    slug: 'volvo-exhibition-display',
    client: 'Volvo',
    title: 'Exhibition display',
    caption: 'A timber-framed Volvo display with hanging greenery, built around a vehicle indoors.',
    categories: ['fabrication', 'experiential'],
    media: [
      {
        src: volvo01,
        alt: 'Volvo display with a timber frame, hanging greenery and a dark grey SUV on a white platform in an exhibition hall.',
      },
    ],
    services: ['custom-fabrication', 'experiential-activations'],
    source: ['home', 'xm-production'],
  },
  {
    slug: 'timber-sun-stage',
    client: null,
    title: 'Timber sun stage',
    caption: 'A stepped timber stage crowned with a sunburst sculpture, photographed at sunset.',
    categories: ['fabrication', 'experiential'],
    media: [
      {
        src: sunStage01,
        alt: 'Tiered wooden stage with planters and a large sunburst sculpture on top, against a hazy sunset sky.',
      },
    ],
    services: ['custom-fabrication', 'experiential-activations'],
    source: ['home', 'xm-production'],
  },
  {
    slug: 'skip-petsmart',
    client: 'Skip',
    title: 'Skip × PetSmart truck & sampling cart',
    caption: 'A Skip × PetSmart truck at an outdoor event, and a Skip sampling cart photographed in the Route44 shop.',
    categories: ['vehicles', 'print', 'experiential'],
    media: [
      {
        src: skip01,
        alt: 'Orange Skip delivery truck with PetSmart branding and Skip flags at an outdoor event.',
      },
      {
        src: skip02,
        alt: 'Orange Skip sampling cart with a canopy frame, photographed inside the Route44 shop.',
      },
    ],
    services: ['vehicles-mobile-tours', 'print-production', 'rentals'],
    source: ['home', 'print-production', 'vehicles'],
  },
  {
    slug: 'kfc-festive-fizz',
    client: 'KFC',
    title: 'Festive Fizz trailer',
    caption: 'A pink KFC Festive Fizz holiday-drink trailer, dressed with a balloon garland.',
    categories: ['vehicles', 'print', 'experiential'],
    media: [
      {
        src: kfc01,
        alt: 'Pink KFC Festive Fizz concession trailer with a red, pink and white balloon garland and an A-frame sign.',
      },
    ],
    services: ['vehicles-mobile-tours', 'print-production', 'experiential-activations'],
    source: ['home', 'print-production'],
  },
  {
    slug: 'metro-moi-window-graphics',
    client: 'Metro × moi',
    title: 'Window graphics',
    caption: 'Metro and moi window graphics with dimensional card shapes: “Link your cards. Save on groceries.”',
    categories: ['print', 'installations', 'retail'],
    media: [
      {
        src: metro01,
        alt: 'Shop-window graphics for Metro and moi with the line “Link your cards. Save on groceries.” and dimensional card shapes.',
      },
    ],
    services: ['print-production', 'installation-logistics'],
    source: ['home', 'print-production'],
  },
  {
    slug: 'adidas-foosball-table',
    client: 'adidas',
    title: 'Foosball table',
    caption: 'A custom adidas foosball table whose players are football boots.',
    categories: ['fabrication', 'experiential'],
    media: [
      {
        src: adidas01,
        alt: 'Close-up of a custom adidas foosball table whose players are black and white football boots.',
      },
    ],
    services: ['custom-fabrication', 'print-production'],
    source: ['home', 'print-production'],
  },
  {
    slug: 'nimbooz-tuk-tuk',
    client: 'Nimbooz',
    title: 'Tuk-tuk stall',
    caption: 'A Nimbooz tuk-tuk converted into a lemonade stall, with matching branded tubs and bunting.',
    categories: ['vehicles', 'print', 'experiential'],
    media: [
      {
        src: nimbooz01,
        alt: 'Yellow and blue Nimbooz tuk-tuk converted into a lemonade stall, with bunting and branded tubs, inside a convention hall.',
      },
    ],
    services: ['vehicles-mobile-tours', 'print-production', 'rentals'],
    source: ['home', 'print-production'],
  },
  {
    slug: 'audi-f1-mural',
    client: 'Audi',
    title: 'F1 mural',
    caption: 'A wall-sized Audi mural: “Entering the Apex of Racing in 2026.”',
    categories: ['print', 'installations'],
    media: [
      {
        src: audi01,
        alt: 'Wall-sized mural of an Audi Formula 1 car in red light with the line “Entering the Apex of Racing in 2026”.',
      },
    ],
    services: ['print-production', 'installation-logistics'],
    source: ['home', 'print-production'],
  },
  {
    slug: 'partner-kickoff-2026',
    client: null,
    title: 'Partner Kickoff 2026',
    caption: 'Column wraps and wall graphics for a Partner Kickoff 2026 event space.',
    categories: ['print', 'installations'],
    media: [
      {
        src: partner01,
        alt: 'Event bar with stools, column wraps and wall graphics reading “Partner Kickoff 2026”.',
      },
    ],
    services: ['print-production', 'installation-logistics'],
    source: ['home', 'print-production'],
  },
  {
    slug: 'recovery-studio-graphics',
    client: null,
    title: 'Recovery studio graphics',
    caption: 'Wall graphics for a recovery studio: “Power up your recovery.”',
    categories: ['print', 'installations'],
    media: [
      {
        src: recovery01,
        alt: 'Bright recovery studio with a mirrored wall and graphics reading “Power up your recovery”.',
      },
    ],
    services: ['print-production', 'installation-logistics'],
    source: ['print-production'],
  },
  {
    slug: 'taco-bell-food-truck-display',
    client: 'Taco Bell',
    title: 'Food-truck retail display',
    caption: 'A Taco Bell floor display shaped like a food truck, stocked with product.',
    categories: ['packaging', 'retail'],
    media: [
      {
        src: tacoBell01,
        alt: 'Purple Taco Bell floor display shaped like a food truck, stocked with sauce and snack products.',
      },
    ],
    services: ['packaging-displays', 'print-production'],
    source: ['home', 'retail'],
  },
  {
    slug: 'gay-lea-milk-and-cookie-delivery',
    client: 'Gay Lea',
    title: 'Milk & Cookie Delivery Co.',
    caption: 'One van, two stages: the Milk & Cookie Delivery Co. design on screen, and the Citroën H van taking shape in the Route44 shop.',
    categories: ['vehicles', 'fabrication', 'print'],
    media: [
      {
        src: gayLea01,
        alt: 'Vintage Citroën H van in the Route44 shop, lettered “Milk & Cookie Delivery Co.”.',
      },
      {
        src: gayLea02,
        alt: 'Monitor showing the design for the Milk & Cookie Delivery Co. van with Gay Lea branding.',
        kind: 'render',
      },
    ],
    services: ['design-engineering', 'vehicles-mobile-tours', 'custom-fabrication', 'print-production'],
    source: ['design'],
    featured: true,
  },
  {
    slug: 'gay-lea-bake-it-forward',
    client: 'Gay Lea',
    title: 'Bake It Forward van',
    caption: 'A vintage Citroën H van lettered “Bake It Forward”, serving on a city street.',
    categories: ['vehicles', 'experiential'],
    media: [
      {
        src: gayLea03,
        alt: 'White vintage Citroën H van lettered “Bake It Forward” parked on a residential street, with people at the service window.',
      },
    ],
    services: ['vehicles-mobile-tours', 'experiential-activations', 'rentals'],
    source: ['vehicles'],
  },
  {
    slug: 'gay-lea-baking-puzzle',
    client: 'Gay Lea',
    title: 'Baking Puzzle kit',
    caption: 'A Gay Lea Baking Puzzle kit: printed box, illustrated lid and butter.',
    categories: ['packaging', 'print'],
    media: [
      {
        src: gayLea04,
        alt: 'Open Gay Lea Baking Puzzle kit with an illustrated lid, a printed puzzle box and a pack of Gay Lea butter.',
      },
    ],
    services: ['packaging-displays', 'print-production'],
    source: ['home', 'retail'],
  },
  {
    slug: 'everie-floor-display',
    client: 'Everie',
    title: 'Floor display',
    caption: 'A yellow Everie floor display with circular product shelves.',
    categories: ['retail', 'packaging'],
    media: [
      {
        src: everie01,
        alt: 'Tall yellow Everie floor display with circular product shelves against a white wall.',
      },
    ],
    services: ['packaging-displays'],
    source: ['home', 'retail'],
  },
  {
    slug: 'kolab-project-counter-display',
    client: 'Kolab Project',
    title: 'Counter display',
    caption: 'A Kolab Project counter display with sculpted roses and product packaging.',
    categories: ['retail', 'packaging'],
    media: [
      {
        src: kolab01,
        alt: 'Kolab Project acrylic counter display with a product bag and pink and red sculpted roses.',
      },
    ],
    services: ['packaging-displays'],
    source: ['home', 'retail'],
  },
  {
    slug: 'biogaia-counter-display',
    client: 'BioGaia',
    title: 'Counter display',
    caption: 'A BioGaia shelf-ready counter display with product.',
    categories: ['packaging', 'retail'],
    media: [
      {
        src: biogaia01,
        alt: 'BioGaia cardboard counter display holding product boxes, with a box and bottle beside it.',
      },
    ],
    services: ['packaging-displays', 'print-production'],
    source: ['home', 'retail'],
  },
  {
    slug: 'vodka-soda-retail-displays',
    client: null,
    title: 'Vodka soda retail displays',
    caption: 'Illuminated freestanding displays for canned vodka sodas on a liquor-store floor.',
    categories: ['retail', 'packaging'],
    media: [
      {
        src: vodkaSoda01,
        alt: 'Two illuminated four-sided retail displays stocked with canned drinks in a liquor store.',
      },
    ],
    services: ['packaging-displays', 'print-production'],
    source: ['home', 'retail'],
  },
  {
    slug: 'wildlife-stickers-and-mailers',
    client: 'Wildlife',
    title: 'Stickers & mailers',
    caption: 'Die-cut Wildlife stickers and white mailer boxes: “Life is wild. Roll with it.”',
    categories: ['packaging', 'print'],
    media: [
      {
        src: wildlife01,
        alt: 'Three die-cut Wildlife stickers reading “Life is wild, roll with it” in front of open white mailer boxes.',
      },
    ],
    services: ['packaging-displays', 'print-production'],
    source: ['design'],
  },
  {
    slug: 'babe-wine-in-the-sky',
    client: 'Babe',
    title: 'Wine in the Sky giveaway',
    caption: 'Printed giveaway boxes for Babe: “Open me. I’m full of wine.”',
    categories: ['print', 'packaging'],
    media: [
      {
        src: babe01,
        alt: 'Stacked printed boxes reading “Open me. I’m full of wine.” with a blue Babe “Wine in the Sky Giveaway” card.',
      },
    ],
    services: ['print-production', 'packaging-displays'],
    source: ['design'],
  },
  {
    slug: 'high-park-trade-show-booth',
    client: 'High Park',
    title: 'Trade-show booth',
    caption: 'A High Park trade-show booth with patterned walls, screens and brand displays.',
    categories: ['experiential', 'fabrication', 'print'],
    media: [
      {
        src: highPark01,
        alt: 'High Park trade-show booth with colourful patterned walls, screens and brand signage in an exhibition hall.',
      },
    ],
    services: ['custom-fabrication', 'print-production', 'experiential-activations'],
    source: ['design'],
  },
  {
    slug: 'aperol-spritz',
    client: 'Aperol',
    title: 'Spritz terrace & Aperitivo bus',
    caption: 'An Aperol Spritz terrace shown as concept renders and as built, plus a 1969 Volkswagen bus wrapped for “Aperitivo 1919”.',
    categories: ['experiential', 'fabrication', 'vehicles'],
    media: [
      {
        src: aperol01,
        alt: 'Orange 1969 Volkswagen bus wrapped for Aperol “Aperitivo 1919”, with a server at the window and guests walking past.',
      },
      {
        src: aperol02,
        alt: 'Concept render of an Aperol terrace bar with a timber pergola, orange seating and Aperol signage.',
        kind: 'render',
      },
      {
        src: aperol03,
        alt: 'Concept render of an Aperol terrace with umbrellas, lounge seating and a wave-shaped orange bench.',
        kind: 'render',
      },
      {
        src: aperol04,
        alt: 'Built Aperol Spritz terrace with a white frame, orange panels and signage on a city street.',
      },
    ],
    services: ['design-engineering', 'custom-fabrication', 'vehicles-mobile-tours', 'experiential-activations'],
    source: ['design', 'vehicles', 'our-team'],
  },
  {
    slug: 'corona-beach-bar',
    client: 'Corona',
    title: 'Beach-bar booth & Citroën concept',
    caption: 'A timber Corona booth shown as built, alongside concept renders for the bar and a Corona-branded Citroën van.',
    categories: ['experiential', 'fabrication', 'vehicles'],
    media: [
      {
        src: corona01,
        alt: 'Built Corona booth with a timber frame, marquee-lit Corona sign, navy bench seating and a beach backdrop.',
      },
      {
        src: corona02,
        alt: 'Concept renders of a Corona bar counter with timber cladding and greenery.',
        kind: 'render',
      },
      {
        src: corona03,
        alt: 'Concept renders of a Corona-branded vintage Citroën van for Friday Harbour, reading “Outside we live again”.',
        kind: 'render',
      },
    ],
    services: ['design-engineering', 'custom-fabrication', 'vehicles-mobile-tours'],
    source: ['design', 'our-team'],
  },
  {
    slug: 'appleton-estate-brand-room',
    client: 'Appleton Estate',
    title: 'Brand room',
    caption: 'A blue-walled Appleton Estate room with bottle displays, plinths and plants.',
    categories: ['experiential', 'retail', 'fabrication'],
    media: [
      {
        src: appleton01,
        alt: 'Blue Appleton Estate brand room with timber flooring, bottle shelving, display plinths and potted plants.',
      },
    ],
    services: ['custom-fabrication', 'experiential-activations', 'design-engineering'],
    source: ['design'],
  },
  {
    slug: 'best-buy-event-cubes',
    client: 'Best Buy',
    title: 'Turn Summer On event cubes',
    caption: 'Best Buy “Turn Summer On” event cubes, including one wrapped as a giant speaker on a trailer.',
    categories: ['experiential', 'vehicles', 'print'],
    media: [
      {
        src: bestBuy02,
        alt: 'Event cube on a trailer wrapped to look like a giant wooden speaker, with Best Buy branding.',
      },
      {
        src: bestBuy01,
        alt: 'Best Buy “Turn Summer On” event cube with a sky-blue wrap, a screen and white lounge furniture under umbrellas.',
      },
    ],
    services: ['experiential-activations', 'print-production', 'rentals'],
    source: ['design', 'vehicles'],
  },
  {
    slug: 'budweiser',
    client: 'Budweiser',
    title: 'Bar, VIP entrance & goal light',
    caption: 'Budweiser in three builds: a reclaimed-wood bar, a Budweiser Zero VIP entrance and an oversized red goal light in a city plaza.',
    categories: ['experiential', 'fabrication', 'print'],
    media: [
      {
        src: budweiser01,
        alt: 'Red Budweiser bar with a reclaimed-wood counter front reading “This Bud’s for you”.',
      },
      {
        src: budweiser02,
        alt: 'VIP walkway with artificial turf leading to a reclaimed-wood Budweiser Zero sign wall, next to an outdoor stage.',
      },
      {
        src: budweiser03,
        alt: 'Oversized red Budweiser goal light on a pedestal in a busy city plaza, with branded barriers around its base.',
      },
    ],
    services: ['custom-fabrication', 'experiential-activations', 'print-production'],
    source: ['design', 'our-team'],
  },
  {
    slug: 'samsung-galaxy-ai-sticker-studio',
    client: 'Samsung',
    title: 'Galaxy AI Sticker Studio',
    caption: 'A Galaxy AI Sticker Studio counter with a wood-panelled bar front and an illuminated header.',
    categories: ['experiential', 'fabrication'],
    media: [
      {
        src: samsung01,
        alt: 'Samsung Galaxy AI Sticker Studio counter with a wood-panelled bar front, a screen wall and staff at work.',
      },
    ],
    services: ['experiential-activations', 'custom-fabrication', 'rentals'],
    source: ['vehicles'],
  },
  {
    slug: 'minute-maid-tap-trailer',
    client: 'Minute Maid',
    title: 'Tap trailer',
    caption: 'A compact tap trailer wrapped in Minute Maid graphics, service window open.',
    categories: ['vehicles', 'print'],
    media: [
      {
        src: minuteMaid01,
        alt: 'Compact trailer wrapped in bright Minute Maid graphics with its service window open, in a parking lot.',
      },
    ],
    services: ['vehicles-mobile-tours', 'print-production', 'rentals'],
    source: ['vehicles'],
  },
  {
    slug: 'nutrl-billboard-trailer',
    client: 'NÜTRL',
    title: 'Billboard trailer',
    caption: 'A NÜTRL vodka soda billboard printed with giant cans: “Real vodka soda. Real easy. Why not?”',
    categories: ['print', 'vehicles', 'experiential'],
    media: [
      {
        src: nutrl01,
        alt: 'Large white billboard printed with giant NÜTRL vodka soda cans and the line “Why not?”, with visitors in front.',
      },
    ],
    services: ['print-production', 'vehicles-mobile-tours', 'rentals'],
    source: ['vehicles'],
  },
  {
    slug: 'acqua-panna-fiat-500',
    client: 'Acqua Panna',
    title: 'Fiat 500',
    caption: 'A 1971 Fiat 500 from the Route44 fleet, styled in Acqua Panna branding.',
    categories: ['vehicles'],
    media: [
      {
        src: acquaPanna01,
        alt: 'White vintage Fiat 500 with Acqua Panna branding and a roof rack, with a man in white posing beside it.',
      },
    ],
    services: ['vehicles-mobile-tours', 'rentals'],
    source: ['vehicles'],
  },
  {
    slug: 'pirelli-event-trailer',
    client: 'Pirelli',
    title: "22' event trailer concept",
    caption: "A concept render of a Pirelli 22' event trailer with merchandise displays.",
    categories: ['vehicles', 'experiential'],
    media: [
      {
        src: pirelli01,
        alt: 'Concept render of a yellow Pirelli 22-foot event trailer with merchandise displays, a stage deck and staircases.',
        kind: 'render',
      },
    ],
    services: ['design-engineering', 'vehicles-mobile-tours', 'rentals'],
    source: ['design', 'vehicles'],
  },
  {
    slug: 'big-wave-beach-bar-concept',
    client: 'Big Wave',
    title: 'Beach-bar concept',
    caption: 'A concept render of a Big Wave beach bar built from a container, with a surfboard, palms and timber deck.',
    categories: ['experiential', 'fabrication'],
    media: [
      {
        src: bigWave01,
        alt: 'Concept render of a Big Wave beach bar built from a shipping container, with a surfboard, palms and a timber deck.',
        kind: 'render',
      },
    ],
    services: ['design-engineering', 'custom-fabrication'],
    source: ['design'],
  },
]

/** Featured order for the homepage. */
export const featuredProjectSlugs = [
  'prime-video-beast-games',
  'casa-bacardi',
  'siriusxm-get-closer-barn',
  'gay-lea-milk-and-cookie-delivery',
  'rbc-training-ground',
  'xbox-game-pass-ice-hut',
  'kraft-heinz-parade-float',
  'cottage-springs',
] as const

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug)
}

export function getProjectsByCategory(category: WorkCategory): Project[] {
  return projects.filter((project) => project.categories.includes(category))
}

export function getFeaturedProjects(): Project[] {
  return featuredProjectSlugs.map((slug) => {
    const project = getProject(slug)
    if (!project) throw new Error(`Featured project "${slug}" does not exist.`)
    return project
  })
}

/** Projects sharing the most categories with `project`, excluding itself. */
export function getRelatedProjects(project: Project, count = 3): Project[] {
  return projects
    .filter((candidate) => candidate.slug !== project.slug)
    .map((candidate) => ({
      candidate,
      score:
        candidate.categories.filter((category) => project.categories.includes(category)).length * 2 +
        (candidate.categories[0] === project.categories[0] ? 1 : 0) +
        (candidate.client !== null && candidate.client === project.client ? 3 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(({ candidate }) => candidate)
}

/** Next project in archive order, wrapping around. */
export function getNextProject(project: Project): Project {
  const index = projects.findIndex((candidate) => candidate.slug === project.slug)
  const next = projects[(index + 1) % projects.length]
  if (!next) throw new Error('Project list is empty.')
  return next
}

export function projectLabel(project: Project): string {
  return project.client ? `${project.client} — ${project.title}` : project.title
}
