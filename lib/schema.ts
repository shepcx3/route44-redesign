/**
 * schema.org JSON-LD builders. They return plain objects; render them with
 * `<JsonLd data={...} />` from components/seo/json-ld.tsx.
 *
 * Every entity has a stable `@id`, so a node rendered on one page can be
 * referenced from another without repeating it:
 *   `${site.url}/#organization`, `${site.url}/#website`, `${site.url}/#logo`,
 *   `${site.url}/#location-<slug>`, `<page url>#service`, `<page url>#work`.
 *
 * Only facts published by Route44 (see /content) are used: no founding date,
 * ratings, prices, opening hours or employee counts.
 *
 * Where each builder belongs is documented in docs/SEO.md.
 */
import { company } from '@/content/company'
import { headquarters, locations } from '@/content/locations'
import { serviceHref } from '@/content/services'
import { WORK_CATEGORIES } from '@/content/types'
import type { Location, Project, Service } from '@/content/types'
import { routes } from '@/lib/routes'
import { absoluteUrl, site } from '@/lib/site'

export const SCHEMA_CONTEXT = 'https://schema.org'

type WithContext<T> = { '@context': typeof SCHEMA_CONTEXT } & T

/** A reference to an entity defined elsewhere (same page or another page). */
export type NodeRef = { '@id': string }

export type PostalAddressNode = {
  '@type': 'PostalAddress'
  streetAddress: string
  addressLocality: string
  addressRegion: string
  postalCode: string
  addressCountry: Location['country']
}

export type ImageObjectNode = {
  '@type': 'ImageObject'
  '@id': string
  url: string
  contentUrl: string
  width: number
  height: number
  caption: string
}

export type ContactPointNode = {
  '@type': 'ContactPoint'
  contactType: string
  telephone: string
  email: string
  areaServed: readonly string[]
}

export type CountryNode = { '@type': 'Country'; name: string }

export type OrganizationSchema = WithContext<{
  '@type': 'Organization'
  '@id': string
  name: string
  legalName: string
  alternateName: readonly string[]
  url: string
  logo: ImageObjectNode
  image: NodeRef
  description: string
  slogan: string
  email: string
  sameAs: readonly string[]
  address: PostalAddressNode
  contactPoint: readonly ContactPointNode[]
}>

export type LocalBusinessSchema = WithContext<{
  '@type': 'LocalBusiness'
  '@id': string
  name: string
  description: string
  url: string
  image: string
  email: string
  hasMap: string
  address: PostalAddressNode
  parentOrganization: NodeRef
  telephone?: string
  geo?: { '@type': 'GeoCoordinates'; latitude: number; longitude: number }
}>

export type WebSiteSchema = WithContext<{
  '@type': 'WebSite'
  '@id': string
  url: string
  name: string
  alternateName: readonly string[]
  description: string
  inLanguage: string
  publisher: NodeRef
}>

export type ServiceSchema = WithContext<{
  '@type': 'Service'
  '@id': string
  name: string
  serviceType: string
  description: string
  url: string
  provider: NodeRef
  areaServed: readonly CountryNode[]
  image?: string
}>

export type BreadcrumbItem = {
  /** Visible crumb label, e.g. "Work". */
  name: string
  /** Root-relative path, e.g. "/work". */
  path: string
}

export type BreadcrumbListSchema = WithContext<{
  '@type': 'BreadcrumbList'
  itemListElement: ReadonlyArray<{ '@type': 'ListItem'; position: number; name: string; item: string }>
}>

export type CreativeWorkSchema = WithContext<{
  '@type': 'CreativeWork'
  '@id': string
  name: string
  description: string
  url: string
  /** Absolute image URLs; the first is the cover. */
  image: readonly string[]
  keywords: string
  creator: NodeRef
  about?: { '@type': 'Brand'; name: string }
}>

export type SchemaNode =
  | OrganizationSchema
  | LocalBusinessSchema
  | WebSiteSchema
  | ServiceSchema
  | BreadcrumbListSchema
  | CreativeWorkSchema

/** Stable entity identifiers. */
export const schemaIds = {
  organization: `${site.url}/#organization`,
  website: `${site.url}/#website`,
  logo: `${site.url}/#logo`,
  location: (slug: string) => `${site.url}/#location-${slug}`,
  service: (service: Pick<Service, 'slug'>) => `${absoluteUrl(serviceHref(service))}#service`,
  project: (slug: string) => `${absoluteUrl(routes.project(slug))}#work`,
} as const

const LOGO = { path: '/icons/icon-512.png', width: 512, height: 512 } as const

/** Where Route44 works: Canada and the United States (three locations, national tours). */
const AREA_SERVED: readonly CountryNode[] = [
  { '@type': 'Country', name: 'Canada' },
  { '@type': 'Country', name: 'United States' },
]

/** `tel:+16475455099` → `+16475455099` (E.164). */
function telephone(href: string): string {
  return href.replace(/^tel:/, '')
}

function postalAddress(location: Location): PostalAddressNode {
  return {
    '@type': 'PostalAddress',
    streetAddress: location.street,
    addressLocality: location.city,
    addressRegion: location.province,
    postalCode: location.postalCode,
    addressCountry: location.country,
  }
}

/** Route44 Productions Inc. Render once, in the root layout. */
export function organizationSchema(): OrganizationSchema {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Organization',
    '@id': schemaIds.organization,
    name: company.name,
    legalName: company.legalName,
    // Both spellings are Route44's own: the “Route 44” wordmark and “Route44 Productions” page titles.
    alternateName: ['Route 44', 'Route44 Productions'],
    url: absoluteUrl('/'),
    logo: {
      '@type': 'ImageObject',
      '@id': schemaIds.logo,
      url: absoluteUrl(LOGO.path),
      contentUrl: absoluteUrl(LOGO.path),
      width: LOGO.width,
      height: LOGO.height,
      caption: company.name,
    },
    image: { '@id': schemaIds.logo },
    description: company.positioning,
    slogan: company.tagline,
    email: company.email,
    sameAs: company.socials.map((social) => social.href),
    address: postalAddress(headquarters),
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        telephone: telephone(company.sales.phoneHref),
        email: company.email,
        areaServed: ['CA', 'US'],
      },
    ],
  }
}

/**
 * One LocalBusiness per location. `geo` only where the coordinates come from
 * Route44's own map link (`precision: 'address'`); `telephone` only where a
 * number is published for that location.
 */
export function localBusinessSchemas(): LocalBusinessSchema[] {
  return locations.map((location) => ({
    '@context': SCHEMA_CONTEXT,
    '@type': 'LocalBusiness',
    '@id': schemaIds.location(location.slug),
    name: location.name,
    description: location.description,
    url: absoluteUrl(routes.contact),
    image: absoluteUrl(location.media?.src.src ?? LOGO.path),
    email: company.email,
    hasMap: location.mapsUrl,
    address: postalAddress(location),
    parentOrganization: { '@id': schemaIds.organization },
    ...(location.phone ? { telephone: telephone(location.phone.href) } : {}),
    ...(location.coordinates.precision === 'address'
      ? {
          geo: {
            '@type': 'GeoCoordinates' as const,
            latitude: location.coordinates.lat,
            longitude: location.coordinates.lng,
          },
        }
      : {}),
  }))
}

/** The site itself (drives the site name shown in search results). Render once, in the root layout. */
export function websiteSchema(): WebSiteSchema {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'WebSite',
    '@id': schemaIds.website,
    url: absoluteUrl('/'),
    name: site.name,
    alternateName: [site.legalName, 'Route 44'],
    description: company.positioning,
    inLanguage: 'en-CA',
    publisher: { '@id': schemaIds.organization },
  }
}

/** A service detail page (or Rentals, whose page is /rentals). */
export function serviceSchema(service: Service): ServiceSchema {
  const cover = service.media[0]
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Service',
    '@id': schemaIds.service(service),
    name: service.name,
    serviceType: service.name,
    description: service.seo.description,
    url: absoluteUrl(serviceHref(service)),
    provider: { '@id': schemaIds.organization },
    areaServed: AREA_SERVED,
    ...(cover ? { image: absoluteUrl(cover.src.src) } : {}),
  }
}

/**
 * Breadcrumb trail, outermost first, including Home:
 * `breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Work', path: '/work' }, { name: project.title, path: routes.project(project.slug) }])`
 */
export function breadcrumbSchema(items: readonly BreadcrumbItem[]): BreadcrumbListSchema {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

/** Name used for a project in structured data: “Client — Title”, unless the title already names the client. */
export function projectDisplayName(project: Pick<Project, 'client' | 'title'>): string {
  const { client, title } = project
  if (!client || title.toLocaleLowerCase('en-CA').includes(client.toLocaleLowerCase('en-CA'))) return title
  return `${client} — ${title}`
}

/** A case page (/work/[slug]). */
export function projectSchema(project: Project): CreativeWorkSchema {
  const categoryLabels = project.categories.map(
    (category) => WORK_CATEGORIES.find((entry) => entry.value === category)?.label ?? category,
  )
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'CreativeWork',
    '@id': schemaIds.project(project.slug),
    name: projectDisplayName(project),
    description: project.caption,
    url: absoluteUrl(routes.project(project.slug)),
    image: project.media.map((media) => absoluteUrl(media.src.src)),
    keywords: categoryLabels.join(', '),
    creator: { '@id': schemaIds.organization },
    ...(project.client ? { about: { '@type': 'Brand' as const, name: project.client } } : {}),
  }
}

/**
 * Combines several nodes into one `@graph` document, for pages that want a
 * single `<script type="application/ld+json">`.
 */
export function schemaGraph(nodes: readonly SchemaNode[]): {
  '@context': typeof SCHEMA_CONTEXT
  '@graph': Array<Record<string, unknown>>
} {
  return {
    '@context': SCHEMA_CONTEXT,
    '@graph': nodes.map((node) => Object.fromEntries(Object.entries(node).filter(([key]) => key !== '@context'))),
  }
}
