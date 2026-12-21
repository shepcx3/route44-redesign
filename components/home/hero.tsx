import type { CSSProperties } from 'react'

import { HeroMontage, type HeroSlide } from '@/components/home/hero-montage'
import { ButtonLink } from '@/components/ui/button'
import { company } from '@/content/company'
import { formatCoordinates, headquarters } from '@/content/locations'
import { getProject } from '@/content/projects'
import { WORK_CATEGORIES } from '@/content/types'
import { routes } from '@/lib/routes'

const HERO_SLUGS = [
  'prime-video-beast-games',
  'rbc-training-ground',
  'siriusxm-get-closer-barn',
  'casa-bacardi',
  'shein-light-arches',
  'timber-sun-stage',
] as const

const POSITIONS: Partial<Record<(typeof HERO_SLUGS)[number], string>> = {
  'prime-video-beast-games': '50% 38%',
  'siriusxm-get-closer-barn': '50% 45%',
  'casa-bacardi': '50% 35%',
  'timber-sun-stage': '50% 55%',
}

function heroSlides(): HeroSlide[] {
  return HERO_SLUGS.map((slug) => {
    const project = getProject(slug)
    const media = project?.media[0]
    if (!project || !media) throw new Error(`Hero project "${slug}" is missing.`)
    const category = WORK_CATEGORIES.find((entry) => entry.value === project.categories[0])?.label ?? ''
    return {
      slug,
      client: project.client,
      title: project.title,
      category,
      media: { ...media, position: POSITIONS[slug] ?? media.position },
    }
  })
}

export function Hero() {
  const slides = heroSlides()
  const coordinates = formatCoordinates(headquarters.coordinates.lat, headquarters.coordinates.lng)

  return (
    <section
      data-theme="dark"
      aria-labelledby="hero-title"
      className="r44-hero relative isolate overflow-hidden bg-carbon pt-[var(--header-h)] lg:min-h-[max(100svh,46rem)]"
    >
      <div aria-hidden="true" className="blueprint pointer-events-none absolute inset-0 -z-10 opacity-60" />

      <div className="shell relative flex flex-col lg:min-h-[calc(max(100svh,46rem)-var(--header-h))]">
        {/* Meta row */}
        <div
          className="r44-hero-fade font-micro flex items-center justify-between gap-4 border-b border-paper/12 py-3 text-steel"
          style={{ '--i': 0 } as CSSProperties}
        >
          <span>Designed · Fabricated · Transported · Installed</span>
          <span className="tabular hidden md:inline">HQ {coordinates}</span>
          <span className="hidden sm:inline">Toronto · Vancouver · Fort Lauderdale</span>
        </div>

        <div className="relative grid flex-1 grid-cols-12 gap-x-[var(--grid-gap)] pt-6 lg:pt-8">
          {/* Copy + actions (desktop: top-left) */}
          <div className="order-3 col-span-12 mt-8 lg:order-1 lg:col-span-5 lg:mt-0">
            <p
              className="r44-hero-fade text-lede max-w-[34ch] text-paper/85"
              style={{ '--i': 1 } as CSSProperties}
            >
              {company.positioning}
            </p>
            <div
              className="r44-hero-fade mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row"
              style={{ '--i': 2 } as CSSProperties}
            >
              <ButtonLink href={routes.work} className="sm:min-w-56">
                Explore our work
              </ButtonLink>
              <ButtonLink href={routes.contact} variant="outline" className="sm:min-w-56">
                Start a project
              </ButtonLink>
            </div>
          </div>

          {/* Montage frame (desktop: top-right, under the headline) */}
          <div className="relative order-2 col-span-12 mt-8 lg:order-2 lg:col-span-7 lg:col-start-6 lg:mt-0 lg:h-[clamp(18rem,50svh,42rem)] xl:col-span-7 xl:col-start-6">
            <div className="relative aspect-square sm:aspect-[16/11] lg:aspect-auto lg:h-full">
              <HeroMontage slides={slides} />
              <span aria-hidden="true" className="r44-hero-shutter pointer-events-none absolute inset-0 z-[3] bg-carbon" />
            </div>
          </div>

          {/* Headline (desktop: bottom, crossing the frame) */}
          <h1
            id="hero-title"
            className="order-1 col-span-12 lg:order-3 lg:-mt-[clamp(5rem,11vw,12rem)] lg:self-end"
          >
            <span className="sr-only">You think it. We’ll make it.</span>
            <span
              aria-hidden="true"
              className="display relative z-[4] block text-[clamp(3.6rem,24.5vw,7.5rem)] leading-[0.82] tracking-[-0.018em] md:text-[clamp(5rem,15.5vw,12rem)] lg:text-[min(14.6vw,19rem)] lg:whitespace-nowrap"
            >
              <span className="r44-hero-line line" style={{ '--li': 0 } as CSSProperties}>
                <span>You think it.</span>
              </span>
              <span className="r44-hero-line line lg:text-right" style={{ '--li': 1 } as CSSProperties}>
                <span>
                  We’ll <span className="text-signal">make</span> it.
                </span>
              </span>
            </span>
          </h1>
        </div>

        {/* Bottom rail */}
        <div
          className="r44-hero-fade font-micro mt-8 hidden items-center justify-between gap-6 border-t border-paper/12 py-4 text-steel lg:flex"
          style={{ '--i': 3 } as CSSProperties}
        >
          <span className="flex items-center gap-3">
            <span aria-hidden="true" className="r44-scroll-cue block h-8 w-px bg-paper/25" />
            Scroll to explore
          </span>
          <span>From one-day installs to national tours</span>
          <span>{company.legalName}</span>
        </div>
      </div>
    </section>
  )
}
