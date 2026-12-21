import { Suspense, ViewTransition } from 'react'

import { DirectContact } from '@/components/contact/direct-contact'
import { InquiryForm, PrefilledInquiryForm } from '@/components/contact/inquiry-form'
import { JsonLd } from '@/components/seo/json-ld'
import { PageIntro } from '@/components/ui/page-intro'
import { company } from '@/content/company'
import { locations } from '@/content/locations'
import { buildMetadata } from '@/lib/metadata'
import { DEFAULT_OG_IMAGE } from '@/lib/og/default-image'
import { routes } from '@/lib/routes'
import { localBusinessSchemas } from '@/lib/schema'

export const metadata = buildMetadata({
  title: 'Start a project',
  description:
    'Start a project with Route44. Request a quote for experiential production, fabrication, large-format print and vehicles from Toronto, Vancouver and Florida.',
  path: routes.contact,
  image: DEFAULT_OG_IMAGE,
})

export default function ContactPage() {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>
        <JsonLd data={localBusinessSchemas()} />

        <PageIntro
          breadcrumbs={[
            { name: 'Home', path: routes.home },
            { name: 'Contact', path: routes.contact },
          ]}
          label="Request a quote"
          title={[
            'Start a',
            <>
              project<span className="text-signal">.</span>
            </>,
          ]}
          lede={
            <p>
              Tell us what you’re building, where it needs to be and when. {company.endToEnd}
            </p>
          }
          meta={[
            'Design · Print · Fabrication · Vehicles · Installation',
            locations.map((location) => `${location.city}, ${location.province}`).join(' · '),
          ]}
        />

        <section
          id="inquiry"
          data-theme="light"
          aria-labelledby="inquiry-title"
          className="relative bg-paper pt-[clamp(3rem,7vw,6rem)] pb-[var(--section-y)] text-carbon [color-scheme:light]"
        >
          <div className="shell grid-12 gap-y-16">
            <div className="col-span-12 xl:col-span-8">
              {/*
                The page stays static: `PrefilledInquiryForm` reads ?service= and
                ?reference= with useSearchParams, which suspends while
                prerendering. The fallback is the identical form without
                pre-fill, so the HTML is complete and the swap after hydration
                causes no layout shift (bar the "Regarding" row when a
                reference is present).
              */}
              <Suspense fallback={<InquiryForm fallbackEmail={company.email} />}>
                <PrefilledInquiryForm fallbackEmail={company.email} />
              </Suspense>
            </div>
            <DirectContact className="col-span-12 xl:col-span-4" />
          </div>
        </section>
      </div>
    </ViewTransition>
  )
}
