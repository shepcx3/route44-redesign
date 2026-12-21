/**
 * Company facts. Every value here is published on route44.ca (crawled
 * December 2026). Update this file when the business details change.
 */
import type { Testimonial } from './types'

export const company = {
  name: 'Route44',
  legalName: 'Route44 Productions Inc.',
  descriptor: 'The agency production house',
  tagline: 'You think it. We’ll make it.',
  /** Route44's own positioning line, lightly edited for length. */
  positioning:
    'Route44 designs, fabricates, transports and installs physical brand experiences for brands and agencies across North America — hands-on, detail-obsessed and built to travel.',
  endToEnd:
    'From one-day installs to national tours, we handle the execution end-to-end, so you can focus on the idea — not the logistics.',
  agencies:
    'Whether it’s in a small spot for a single hour, or travelling across the country for a month straight, there’s no project we won’t happily do.',
  footerLine: 'Cool people doing cool things for cool brands.™',
  email: 'info@route44.ca',
  sales: {
    name: 'Justin Vickers',
    role: 'VP Sales & Operations',
    phoneDisplay: '1 (647) 545-5099',
    phoneHref: 'tel:+16475455099',
  },
  socials: [
    { label: 'Instagram', handle: '@route44_productions', href: 'https://www.instagram.com/route44_productions/' },
    { label: 'LinkedIn', handle: 'Route44 Productions Inc.', href: 'https://ca.linkedin.com/company/route44-productions-inc' },
  ],
  /** Shown on Route44's own homepage. Do not change without new figures from Route44. */
  stats: [
    { value: 30, suffix: '+', label: 'Employees', detail: ['Client service', 'Design & production', 'Fabrication & logistics'] },
    { value: 3, suffix: '', label: 'Locations', detail: ['Toronto, ON', 'Vancouver, BC', 'Fort Lauderdale, FL'] },
    { value: 100, suffix: '+', label: 'Rental assets', detail: ['Vehicles', 'Trailers', 'Popular builds'] },
  ],
} as const

/**
 * The single testimonial published on route44.ca, reproduced exactly.
 * The attribution must be confirmed with Route44 before launch (see docs/APPROVALS.md).
 */
export const testimonials: readonly Testimonial[] = [
  {
    quote:
      'What Route44 did for us was nothing short of amazing considering the time and budget constraints we imposed on them. We are forever grateful to Anthony and his team.',
    name: 'Chris Edwards',
    role: 'CEO',
    company: 'Campari Group',
  },
]

/** Founder lines from the Our Team page. */
export const founder = {
  name: 'Anthony Seydel',
  role: 'President',
  lines: [
    'Route44 is the greatest place on earth. Prove me wrong.',
    'Something special happens when you put a bunch of incredible people together under one roof and let them run wild.',
  ],
} as const
