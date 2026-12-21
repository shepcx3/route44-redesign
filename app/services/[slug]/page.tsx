import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ViewTransition } from 'react'

import { FinalCta } from '@/components/sections/final-cta'
import { JsonLd } from '@/components/seo/json-ld'
import { ProcessCompact } from '@/components/services/process-compact'
import { RelatedWork } from '@/components/services/related-work'
import { RentalsCrossLink } from '@/components/services/rentals-cross-link'
import { ServiceCapabilities } from '@/components/services/service-capabilities'
import { ServiceFaqs } from '@/components/services/service-faqs'
import { ServiceHero } from '@/components/services/service-hero'
import { ServiceMedia } from '@/components/services/service-media'
import { ServicePager } from '@/components/services/service-pager'
import { relatedProjects, stagesFor } from '@/components/services/service-utils'
import { getService, serviceDetailSlugs } from '@/content/services'
import { buildMetadata } from '@/lib/metadata'
import { routes } from '@/lib/routes'
import { serviceSchema } from '@/lib/schema'

export const dynamicParams = false

export function generateStaticParams() {
  return serviceDetailSlugs.map((slug) => ({ slug }))
}

function detailService(slug: string) {
  const service = getService(slug)
  return service && serviceDetailSlugs.includes(service.slug) ? service : undefined
}

export async function generateMetadata({ params }: PageProps<'/services/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const service = detailService(slug)
  if (!service) return {}
  // No `image`: the opengraph-image beside this page is used only when the page sets none.
  return buildMetadata({
    title: service.seo.title,
    description: service.seo.description,
    path: routes.service(service.slug),
  })
}

const RELATED_ID = 'related-work'

/** Build services whose clients may want to rent instead (docs/SEO.md: cross-link /rentals and the vehicles page). */
const RENTALS_CROSS_LINK = new Set<string>(['vehicles-mobile-tours', 'experiential-activations'])

export default async function ServicePage({ params }: PageProps<'/services/[slug]'>) {
  const { slug } = await params
  const service = detailService(slug)
  if (!service) notFound()

  const projects = relatedProjects(service)
  // Chapter numbering: 02.1, 02.2 … for service 02, skipping sections without content.
  const sections = [
    'media',
    'capabilities',
    'process',
    ...(projects.length > 0 ? ['work'] : []),
    ...(service.faqs.length > 0 ? ['faqs'] : []),
    'cta',
  ]
  const sectionIndex = (key: string) => `${service.number}.${sections.indexOf(key) + 1}`

  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>
        <JsonLd data={serviceSchema(service)} />
        <ServiceHero service={service} relatedCount={projects.length} relatedId={RELATED_ID} />
        <ServiceMedia service={service} index={sectionIndex('media')} />
        <ServiceCapabilities
          service={service}
          index={sectionIndex('capabilities')}
          aside={RENTALS_CROSS_LINK.has(service.slug) ? <RentalsCrossLink /> : undefined}
        />
        <ProcessCompact
          index={sectionIndex('process')}
          theme="light"
          highlight={stagesFor(service.slug)}
          serviceName={service.name}
        />
        <RelatedWork service={service} projects={projects} index={sectionIndex('work')} id={RELATED_ID} />
        <ServiceFaqs faqs={service.faqs} index={sectionIndex('faqs')} number={service.number} />
        <ServicePager service={service} />
        <FinalCta
          index={sectionIndex('cta')}
          label={`Start a project — ${service.name}`}
          lines={['Got a brief?', 'Send it over.']}
          body={`Tell us what you’re building, where it needs to be and when. The form arrives pre-filled with ${service.name}; the more you share, the faster we can scope it.`}
          primary={{ label: 'Start a project', href: routes.inquiry({ service: service.slug }) }}
        />
      </div>
    </ViewTransition>
  )
}
