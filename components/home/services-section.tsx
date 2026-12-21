import { ServicesIndex, type ServiceIndexItem } from '@/components/home/services-index'
import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import { serviceHref, services } from '@/content/services'
import type { Media } from '@/content/types'

import vwBus from '@/assets/rentals/1969-volkswagen-bus.jpg'

/** Preview image per service on the homepage (defaults to the service's first image). */
const PREVIEW: Partial<Record<string, Media>> = {
  rentals: { src: vwBus, alt: 'Orange 1969 Volkswagen bus wrapped for Aperol.' },
}

export function ServicesSection() {
  const items: ServiceIndexItem[] = services.map((service) => {
    const media = PREVIEW[service.slug] ?? service.media[0]
    if (!media) throw new Error(`Service "${service.slug}" has no media.`)
    return {
      slug: service.slug,
      number: service.number,
      name: service.name,
      summary: service.summary,
      href: serviceHref(service),
      media,
    }
  })

  return (
    <section data-theme="light" aria-labelledby="services-title" className="section-y relative bg-paper-2 text-carbon">
      <div className="shell">
        <div className="grid-12 items-end gap-y-8">
          <div className="col-span-12 lg:col-span-8">
            <SectionLabel index="03">Services</SectionLabel>
            <RevealLines
              id="services-title"
              className="display mt-6 text-[clamp(3.25rem,9vw,10rem)] leading-[0.84]"
              lines={['End to end.']}
            />
          </div>
          <p data-reveal="up" className="col-span-12 max-w-md text-ink-muted lg:col-span-4">
            Experiential production from concept to on-site execution: eight disciplines, one partner, and the
            in-house facilities to carry an idea all the way to opening day.
          </p>
        </div>
        <div className="mt-[clamp(3rem,6vw,5.5rem)]">
          <ServicesIndex items={items} />
        </div>
      </div>
    </section>
  )
}
