import { ViewTransition } from 'react'

import { Audiences } from '@/components/about/audiences'
import { Facilities } from '@/components/about/facilities'
import { FieldNotes } from '@/components/about/field-notes'
import { Founder } from '@/components/about/founder'
import { TeamRoster } from '@/components/about/team-roster'
import { FinalCta } from '@/components/sections/final-cta'
import { CropMarks } from '@/components/ui/crop-marks'
import { MediaFrame } from '@/components/ui/media-frame'
import { JsonLd } from '@/components/seo/json-ld'
import { PageIntro } from '@/components/ui/page-intro'
import { aboutHero, aboutIntro } from '@/content/about'
import { company } from '@/content/company'
import { buildMetadata } from '@/lib/metadata'
import { DEFAULT_OG_IMAGE } from '@/lib/og/default-image'
import { routes } from '@/lib/routes'
import { localBusinessSchemas } from '@/lib/schema'

export const metadata = buildMetadata({
  title: 'About Route44',
  description:
    'Route44 is a full service production house for agencies and brands: print, build and vehicle facilities in Bradford, Ontario, with Route44 West in North Vancouver and Route44 Florida in Pompano Beach.',
  path: routes.about,
  image: DEFAULT_OG_IMAGE,
})

export default function AboutPage() {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>
        <JsonLd data={localBusinessSchemas()} />
        <PageIntro
          breadcrumbs={[
            { name: 'Home', path: routes.home },
            { name: 'About', path: routes.about },
          ]}
          label="About Route44"
          title={['Cool people,', 'cool things,', <>cool brands<span className="text-signal">.</span></>]}
          lede={
            <>
              <p className="text-paper">{aboutIntro}</p>
              <p className="mt-4">{company.positioning}</p>
            </>
          }
          meta={company.stats.map((stat) => `${stat.value}${stat.suffix} ${stat.label.toLowerCase()}`)}
        />

        <section data-theme="dark" aria-label="Route44 vehicles" className="bg-carbon pb-[clamp(3rem,6vw,5rem)]">
          <figure className="shell">
            <div className="relative">
              <MediaFrame
                media={aboutHero}
                sizes="(min-width: 1920px) 1840px, 100vw"
                quality={80}
                priority
                className="r44-parallax aspect-[16/10] md:aspect-[21/9]"
                imageClassName="object-cover"
              />
              <CropMarks className="text-paper/70" inset="0.75rem" />
            </div>
            <figcaption className="font-micro mt-3 flex justify-between text-steel">
              <span className="tabular text-signal">Fig. 00</span>
              <span>The fleet</span>
            </figcaption>
          </figure>
        </section>

        <Audiences />
        <Founder />
        <Facilities />
        <FieldNotes />
        <TeamRoster />
        <FinalCta index="06" label="Work with us" />
      </div>
    </ViewTransition>
  )
}
