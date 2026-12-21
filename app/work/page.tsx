import { Suspense, ViewTransition } from 'react'

import { FinalCta } from '@/components/sections/final-cta'
import { PageIntro } from '@/components/ui/page-intro'
import { getArchiveFilters, getArchiveItems, getArchiveTotals } from '@/components/work/archive-data'
import { DEFAULT_ARCHIVE_STATE } from '@/components/work/archive-state'
import { pad } from '@/components/work/labels'
import { ArchiveBrowser, WorkArchive } from '@/components/work/work-archive'
import { buildMetadata } from '@/lib/metadata'
import { DEFAULT_OG_IMAGE } from '@/lib/og/default-image'
import { routes } from '@/lib/routes'

export const metadata = buildMetadata({
  title: 'Work',
  description:
    'The Route44 project archive: experiential activations, custom fabrication, print, vehicles, packaging and retail displays for brands and agencies across North America.',
  path: routes.work,
  image: DEFAULT_OG_IMAGE,
})

export default function WorkPage() {
  const items = getArchiveItems()
  const filters = getArchiveFilters()
  const totals = getArchiveTotals()

  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>
        <PageIntro
          breadcrumbs={[
            { name: 'Home', path: routes.home },
            { name: 'Work', path: routes.work },
          ]}
          index="01"
          label="Project archive"
          title={[
            <span key="work" className="relative inline-block">
              Work
              {/* The count is in the meta rail for assistive tech; here it is a graphic. */}
              <span
                aria-hidden="true"
                className="tabular absolute top-[0.11em] left-full ml-[0.06em] text-[0.24em] leading-none tracking-[-0.01em] text-signal"
              >
                {totals.projects}
              </span>
            </span>,
          ]}
          titleClassName="text-[clamp(6rem,30vw,22rem)] leading-[0.8]"
          meta={[
            `${totals.projects} projects`,
            `${totals.figures} figures`,
            `${pad(totals.disciplines)} disciplines`,
            `${pad(totals.renders)} concept renders, labelled`,
          ]}
        >
          {/* Route44's own wording (homepage). On wide screens it rises into the empty space beside the title,
              which is capped at 22rem from 1173px up, so the offset can be fixed. */}
          <div className="grid-12 mt-[clamp(2.5rem,5vw,4rem)] xl:mt-0">
            <p
              data-reveal="up"
              className="col-span-12 max-w-[38rem] text-lg text-paper/80 md:col-span-8 xl:col-span-4 xl:col-start-9 xl:-mt-[7.25rem]"
            >
              Route44 partners with leading brands and agencies to bring ambitious ideas to life. From concept to
              installation, projects are executed with efficiency and precision at every step.
            </p>
          </div>
        </PageIntro>

        <section data-theme="light" aria-labelledby="archive-title" className="relative bg-paper text-carbon">
          <h2 id="archive-title" className="sr-only">
            Project index
          </h2>
          <Suspense fallback={<ArchiveBrowser items={items} filters={filters} state={DEFAULT_ARCHIVE_STATE} />}>
            <WorkArchive items={items} filters={filters} />
          </Suspense>
        </section>

        {/* The next free number in the index. */}
        <FinalCta
          index={pad(totals.projects + 1)}
          label="Next in the index"
          lines={['Your build', 'goes here.']}
          body="Tell us what you’re building, where it needs to be and when. The more you share, the faster we can scope it."
          primary={{ label: 'Start a project', href: routes.contact }}
        />
      </div>
    </ViewTransition>
  )
}
