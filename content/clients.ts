/**
 * Client logos shown in the "Our Work" logo wall on route44.ca.
 * White-on-transparent PNGs, trimmed and normalised to 180 px tall.
 * Logo use still needs each brand's permission (docs/APPROVALS.md).
 */
import type { Client } from './types'

import adidas from '@/assets/clients/adidas.png'
import appleton from '@/assets/clients/appleton-estate.png'
import audi from '@/assets/clients/audi.png'
import bacardi from '@/assets/clients/bacardi.png'
import cocaCola from '@/assets/clients/coca-cola.png'
import corona from '@/assets/clients/corona.png'
import cottageSprings from '@/assets/clients/cottage-springs.png'
import kraftHeinz from '@/assets/clients/kraft-heinz.png'
import landRover from '@/assets/clients/land-rover.png'
import mccain from '@/assets/clients/mccain.png'
import michelob from '@/assets/clients/michelob-ultra.png'
import rbc from '@/assets/clients/rbc.png'
import rogers from '@/assets/clients/rogers.png'
import samsung from '@/assets/clients/samsung.png'
import sephora from '@/assets/clients/sephora.png'
import siriusxm from '@/assets/clients/siriusxm.png'
import skip from '@/assets/clients/skip.png'
import stella from '@/assets/clients/stella-artois.png'
import td from '@/assets/clients/td.png'
import volvo from '@/assets/clients/volvo.png'

export const clients: readonly Client[] = [
  { name: 'Bacardí', logo: bacardi },
  { name: 'Sephora', logo: sephora },
  { name: 'Kraft Heinz', logo: kraftHeinz },
  { name: 'RBC', logo: rbc },
  { name: 'Samsung', logo: samsung },
  { name: 'Volvo', logo: volvo },
  { name: 'Corona', logo: corona },
  { name: 'SiriusXM', logo: siriusxm },
  { name: 'adidas', logo: adidas },
  { name: 'Rogers', logo: rogers },
  { name: 'Cottage Springs', logo: cottageSprings },
  { name: 'Audi', logo: audi },
  { name: 'Michelob ULTRA', logo: michelob },
  { name: 'TD', logo: td },
  { name: 'Land Rover', logo: landRover },
  { name: 'Coca-Cola', logo: cocaCola },
  { name: 'Stella Artois', logo: stella },
  { name: 'Skip', logo: skip },
  { name: 'McCain', logo: mccain },
  { name: 'Appleton Estate', logo: appleton },
]
