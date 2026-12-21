/**
 * The production sequence on the homepage.
 *
 * A general process, illustrated with real Route44 photographs. Stages 02 and
 * 03 show the same real project (Gay Lea, Milk & Cookie Delivery Co.) on
 * screen and in the shop; the other stages use facility and project photos.
 * Stage lines reuse Route44's own published wording where it exists.
 */
import type { Media } from './types'

import bacardi01 from '@/assets/work/bacardi/01.jpg'
import gayLea01 from '@/assets/work/gay-lea/01.jpg'
import gayLea02 from '@/assets/work/gay-lea/02.jpg'
import craneLift from '@/assets/studio/crane-lift.jpg'
import designerAtDesk from '@/assets/studio/designer-at-desk.jpg'
import tourRockies from '@/assets/studio/tour-rockies.jpg'

export interface ProcessStage {
  number: string
  name: string
  line: string
  detail: string
  media: Media
  /** What the photo actually shows. */
  caption: string
}

export const processStages: readonly ProcessStage[] = [
  {
    number: '01',
    name: 'Concept',
    line: 'Creative concept & ideation.',
    detail: 'Every build starts as an idea: sketched, talked through and shaped into a direction.',
    media: { src: designerAtDesk, alt: 'Route44 designer in a Route 44 cap working across two monitors.' },
    caption: 'Route44 design studio',
  },
  {
    number: '02',
    name: 'Design',
    line: 'Where ideas become build-ready.',
    detail: 'Renderings, CAD and engineer drawings, then production-ready files and specs.',
    media: {
      src: gayLea02,
      alt: 'Monitor showing the design for the Milk & Cookie Delivery Co. van with Gay Lea branding.',
      kind: 'render',
    },
    caption: 'Gay Lea, Milk & Cookie Delivery Co. — on screen',
  },
  {
    number: '03',
    name: 'Fabrication',
    line: 'Custom builds, made in-house.',
    detail: 'Wood and metal fabrication, CNC cutting, laser etching and print, all under one roof.',
    media: { src: gayLea01, alt: 'Vintage Citroën H van in the Route44 shop, lettered “Milk & Cookie Delivery Co.”.' },
    caption: 'The same van, in the Route44 shop',
  },
  {
    number: '04',
    name: 'Transportation',
    line: 'Built to travel.',
    detail: 'Road transportation and logistics, from one-day installs to national tours.',
    media: { src: tourRockies, alt: 'White Route 44 pickup towing an enclosed trailer at a mountain roadside stop.' },
    caption: 'Route44 truck and trailer, on tour',
  },
  {
    number: '05',
    name: 'Installation',
    line: 'Handled with ease from start to finish.',
    detail: 'Site visits and surveys first; then install, teardown and on-site support.',
    media: { src: craneLift, alt: 'Crane hook and chains lifting a load against a bright cloudy sky on an install site.' },
    caption: 'Crane lift on install day',
  },
  {
    number: '06',
    name: 'Activation',
    line: 'Doors open.',
    detail: 'The build does its job in front of the people it was made for.',
    media: {
      src: bacardi01,
      alt: 'Crowd outside a turquoise Casa Bacardí building façade with a “Cocktails Givrés” sign at an outdoor festival.',
    },
    caption: 'Casa Bacardí, open to the crowd',
  },
]
