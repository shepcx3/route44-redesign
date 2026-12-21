/**
 * Content model shared by every content file in /content.
 *
 * Everything in /content is plain, typed data so it can later be moved into a
 * headless CMS without touching components. Images are imported statically
 * from /assets: the build fails if a file is missing, and Next.js derives the
 * width, height and blur placeholder automatically.
 */
import type { StaticImageData } from 'next/image'

/** `render` = concept render or on-screen design. Always labelled as such in the UI. */
export type MediaKind = 'photo' | 'render'

export interface Media {
  src: StaticImageData
  /** Describes what is visible. Never adds claims that the image does not show. */
  alt: string
  kind?: MediaKind
  /** CSS object-position used when the image is cropped, e.g. `'50% 35%'`. */
  position?: string
}

export const WORK_CATEGORIES = [
  { value: 'experiential', label: 'Experiential' },
  { value: 'fabrication', label: 'Fabrication' },
  { value: 'print', label: 'Print' },
  { value: 'vehicles', label: 'Vehicles' },
  { value: 'packaging', label: 'Packaging' },
  { value: 'retail', label: 'Retail' },
  { value: 'installations', label: 'Installations' },
] as const

export type WorkCategory = (typeof WORK_CATEGORIES)[number]['value']

export type ServiceSlug =
  | 'design-engineering'
  | 'print-production'
  | 'custom-fabrication'
  | 'experiential-activations'
  | 'vehicles-mobile-tours'
  | 'installation-logistics'
  | 'packaging-displays'
  | 'rentals'

/**
 * Where Route44 itself published the material (route44.ca, crawled Dec 2026).
 * Kept for provenance and the asset-approval checklist; not shown as a claim.
 */
export type SourcePage =
  | 'home'
  | 'xm-production'
  | 'print-production'
  | 'retail'
  | 'design'
  | 'vehicles'
  | 'our-team'
  | 'facilities'
  | 'logistics'

export interface Project {
  slug: string
  /** Brand as it appears in the photography. `null` when no brand is shown. */
  client: string | null
  title: string
  /** One factual line describing what the photography shows. No invented narrative. */
  caption: string
  /** First entry is the primary category. */
  categories: readonly WorkCategory[]
  /** First entry is the cover image. */
  media: readonly Media[]
  services: readonly ServiceSlug[]
  source: readonly SourcePage[]
  featured?: boolean
}

export interface Faq {
  question: string
  answer: string
}

export interface Service {
  slug: ServiceSlug
  number: string
  name: string
  /** Short line used in lists. */
  summary: string
  /** Hero statement for the detail page. */
  headline: string
  intro: readonly string[]
  capabilities: readonly string[]
  /** Equipment and facilities actually listed by Route44. */
  equipment?: readonly string[]
  media: readonly Media[]
  relatedProjects: readonly string[]
  faqs: readonly Faq[]
  seo: { title: string; description: string }
}

export const RENTAL_CATEGORIES = [
  { value: 'containers', label: 'Containers' },
  { value: 'trailers', label: 'Trailers & mobile spaces' },
  { value: 'vehicles', label: 'Vehicles' },
  { value: 'additional', label: 'Bars, games & walls' },
] as const

export type RentalCategory = (typeof RENTAL_CATEGORIES)[number]['value']

export interface RentalSpec {
  label: string
  value: string
}

export interface Rental {
  slug: string
  name: string
  category: RentalCategory
  /** Year, when it is part of the asset's published name. */
  year?: string
  /** Only specifications Route44 has published. Never invented. */
  specs?: readonly RentalSpec[]
  /** Short factual note. */
  note?: string
  /** Empty when no approved photography exists: the UI shows a typographic spec plate. */
  media: readonly Media[]
  /** Route44's shared wrap template for this asset, when one is published. */
  wrapTemplateUrl?: string
}

export interface Location {
  slug: string
  name: string
  role: string
  region: string
  street: string
  city: string
  province: string
  postalCode: string
  country: 'CA' | 'US'
  /** Shown publicly. */
  phone?: { label: string; href: string }
  /** Display coordinates. `precision: 'address'` only when taken from Route44's own map link. */
  coordinates: { lat: number; lng: number; precision: 'address' | 'city' }
  mapsUrl: string
  capabilities: readonly string[]
  description: string
  media?: Media
}

export interface Client {
  name: string
  logo: StaticImageData
}

export interface Testimonial {
  quote: string
  name: string
  role: string
  company: string
}

export interface TeamMember {
  name: string
  role: string
  team: 'Leadership & client service' | 'Logistics & installation' | 'Design' | 'Build' | 'Production' | 'Florida'
  photo?: StaticImageData
}
