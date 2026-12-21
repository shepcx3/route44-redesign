import type { Route } from 'next'

/**
 * The only openings the inquiry form accepts for its "Regarding" line. A link
 * with any other `?reference=` pre-fills nothing, so a crafted URL can't put
 * arbitrary text on the contact page. Add a prefix here before using it.
 */
export const INQUIRY_REFERENCE_PREFIXES = ['Rental: ', 'Similar to: '] as const
export type InquiryReference = `${(typeof INQUIRY_REFERENCE_PREFIXES)[number]}${string}`

/**
 * Href builders for dynamic routes. `typedRoutes` validates literal hrefs at
 * compile time; dynamic ones are cast here, in one place.
 */
export const routes = {
  home: '/' as Route,
  work: '/work' as Route,
  project: (slug: string) => `/work/${slug}` as Route,
  services: '/services' as Route,
  service: (slug: string) => `/services/${slug}` as Route,
  rentals: '/rentals' as Route,
  about: '/about' as Route,
  contact: '/contact' as Route,
  privacy: '/privacy' as Route,
  /** Contact page with the form prefilled. */
  inquiry: (params: { service?: string; reference?: InquiryReference }) => {
    const query = new URLSearchParams()
    if (params.service) query.set('service', params.service)
    if (params.reference) query.set('reference', params.reference)
    const search = query.toString()
    return (search ? `/contact?${search}` : '/contact') as Route
  },
} as const

export const primaryNav = [
  { label: 'Work', href: routes.work },
  { label: 'Services', href: routes.services },
  { label: 'Rentals', href: routes.rentals },
  { label: 'About', href: routes.about },
] as const

export const ctaNav = { label: 'Start a Project', href: routes.contact } as const
