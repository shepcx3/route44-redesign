import { ViewTransition } from 'react'

import { FinalCta } from '@/components/sections/final-cta'
import { ProcessCompact } from '@/components/services/process-compact'
import { ServiceIndex } from '@/components/services/service-index'
import { ButtonLink } from '@/components/ui/button'
import { PageIntro } from '@/components/ui/page-intro'
import { company } from '@/content/company'
import { services } from '@/content/services'
import { buildMetadata } from '@/lib/metadata'
import { DEFAULT_OG_IMAGE } from '@/lib/og/default-image'
import { routes } from '@/lib/routes'

export const metadata = buildMetadata({
  title: 'Production Services: Design, Print, Build & Install',
  description:
    'Design, large-format print, custom fabrication, experiential activations, vehicles, installation, retail displays and rentals, all from one production house.',
  path: routes.services,
  image: DEFAULT_OG_IMAGE,
})

const locations = company.stats.find((stat) => stat.label === 'Locations')

export default function ServicesPage() {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>
        <PageIntro
          breadcrumbs={[
            { name: 'Home', path: routes.home },
            { name: 'Services', path: routes.services },
          ]}
          label="Services"
          title={['Design. Print.', <>Build. Install<span className="text-signal">.</span></>]}
          lede={
            <>
              <p className="text-paper">{company.positioning}</p>
              <p className="mt-4">{company.endToEnd}</p>
            </>
          }
          aside={
            <ButtonLink href={routes.contact} className="w-full sm:w-auto sm:min-w-64">
              Start a project
            </ButtonLink>
          }
          meta={[
            `${String(services.length).padStart(2, '0')} disciplines`,
            'Concept · Design · Fabrication · Transport · Install · Activation',
            ...(locations ? [locations.detail.join(' · ')] : []),
          ]}
        />
        <ServiceIndex index="01" />
        <ProcessCompact index="02" theme="dark" />
        <FinalCta
          index="03"
          label="Start a project"
          lines={['Bring us', 'the brief.']}
          primary={{ label: 'Start a project', href: routes.contact }}
        />
      </div>
    </ViewTransition>
  )
}
