import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { CSSProperties } from 'react'

import { relatedProjects } from '@/components/services/service-utils'
import { CropMarks } from '@/components/ui/crop-marks'
import { RenderTag } from '@/components/ui/media-frame'
import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import { rentals } from '@/content/rentals'
import { serviceHref, services } from '@/content/services'
import type { Media, Service, ServiceSlug } from '@/content/types'

/** Cover per service: its first photograph, except Rentals, which shows a rental asset rather than the yard. */
function coverFor(service: Service): Media | undefined {
  if (service.slug === 'rentals') {
    return rentals.find((rental) => rental.slug === '1969-volkswagen-bus')?.media[0] ?? service.media[0]
  }
  return service.media[0]
}

/** Crops for the 3:2 index frame (portrait originals). */
const POSITION: Partial<Record<ServiceSlug, string>> = {
  'design-engineering': '50% 30%',
  'custom-fabrication': '50% 55%',
  'installation-logistics': '50% 38%',
  rentals: '50% 40%',
}

/**
 * The service index: one numbered plate per discipline, with real photography,
 * the published summary and capability list. Each row is a single link target.
 */
export function ServiceIndex({ index = '01' }: { index?: string }) {
  return (
    <section data-theme="light" aria-labelledby="index-title" className="section-y relative bg-paper text-carbon">
      <div className="shell">
        <div className="grid-12 items-end gap-y-8">
          <div className="col-span-12 lg:col-span-8">
            <SectionLabel index={index}>Index</SectionLabel>
            <RevealLines
              id="index-title"
              className="display mt-6 text-[clamp(2.75rem,7vw,7.5rem)] leading-[0.86]"
              lines={['Eight disciplines.', <>One partner<span className="text-signal">.</span></>]}
            />
          </div>
          <p data-reveal="up" className="col-span-12 max-w-md text-ink-muted lg:col-span-4">
            Design, print, fabrication, transport and install sit under one roof, with offices in Ontario, British
            Columbia and Florida. Bring one discipline in, or the whole production line.
          </p>
        </div>

        <ol className="mt-[clamp(3rem,6vw,5.5rem)] border-b border-carbon/20">
          {services.map((service, position) => (
            <ServiceRow key={service.slug} service={service} position={position} />
          ))}
        </ol>
      </div>
    </section>
  )
}

function ServiceRow({ service, position }: { service: Service; position: number }) {
  const cover = coverFor(service)
  const projects = relatedProjects(service).length
  const href = serviceHref(service)

  return (
    <li
      id={`service-${service.slug}`}
      className="group/row relative scroll-mt-24 border-t border-carbon/20 outline-offset-[6px] has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-signal-deep"
    >
      <article className="grid-12 gap-y-6 py-[clamp(2rem,4.5vw,4rem)]">
        <p
          aria-hidden="true"
          className="display tabular col-span-12 text-[clamp(2.75rem,5.4vw,5.5rem)] leading-[0.8] text-signal-deep md:col-span-2 lg:col-span-1"
        >
          {service.number}
        </p>

        <div className="col-span-12 flex flex-col md:col-span-10 lg:col-span-6">
          <h3 className="display text-[clamp(2.25rem,4.6vw,4.75rem)] leading-[0.86]">
            <Link
              href={href}
              className="inline-block transition-transform duration-500 ease-[var(--ease-out-expo)] outline-none group-hover/row:translate-x-2 after:absolute after:inset-0 after:z-[1] after:content-['']"
            >
              <span className="sr-only">{service.number} </span>
              {service.name}
            </Link>
          </h3>
          <p className="mt-5 max-w-[34rem] text-lg leading-snug text-carbon/85">{service.summary}</p>

          {/* Spec data sits on the plate's bottom edge, level with the photograph. */}
          <div className="mt-8 lg:mt-auto lg:pt-10">
            <p className="font-micro text-ink-muted">Capabilities</p>
            <ul className="font-micro mt-3 grid max-w-[36rem] gap-x-8 gap-y-2.5 border-t border-carbon/15 pt-3 text-carbon/80 sm:grid-cols-2">
              {service.capabilities.map((capability) => (
                <li key={capability} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-[0.3em] size-1.5 shrink-0 bg-signal" />
                  {capability}
                </li>
              ))}
            </ul>

            <p aria-hidden="true" className="font-label mt-8 flex items-center gap-4">
              <span className="grid size-11 place-items-center ring-1 ring-carbon/25 ring-inset transition-colors duration-300 group-hover/row:bg-carbon group-hover/row:text-paper">
                <ArrowUpRight className="size-5" strokeWidth={1.5} />
              </span>
              {service.slug === 'rentals' ? 'Browse rentals' : 'View service'}
            </p>
          </div>
        </div>

        {cover ? (
          <figure className="col-span-12 md:col-span-10 md:col-start-3 lg:col-span-5 lg:col-start-8">
            <div className="relative">
              <div
                data-reveal="image"
                style={{ '--i': position % 2 } as CSSProperties}
                className="relative aspect-[3/2] overflow-hidden bg-paper-3"
              >
                <div className="absolute inset-0">
                  <Image
                    src={cover.src}
                    alt={cover.alt}
                    fill
                    placeholder="blur"
                    quality={70}
                    sizes="(min-width: 1920px) 760px, (min-width: 1024px) 40vw, (min-width: 768px) 80vw, 100vw"
                    className="object-cover transition-[scale] duration-[1400ms] ease-[var(--ease-out-expo)] group-hover/row:scale-[1.04]"
                    style={{ objectPosition: POSITION[service.slug] ?? cover.position ?? '50% 50%' }}
                  />
                </div>
                {cover.kind === 'render' ? <RenderTag /> : null}
              </div>
              <CropMarks className="hidden text-carbon/45 sm:block" />
            </div>
            <figcaption className="font-micro mt-4 flex flex-wrap justify-between gap-x-6 gap-y-1 text-ink-muted">
              <span>Fig. {service.number}</span>
              <span className="tabular">
                {String(service.capabilities.length).padStart(2, '0')} capabilities
                {projects > 0 ? ` · ${String(projects).padStart(2, '0')} projects` : ''}
              </span>
            </figcaption>
          </figure>
        ) : null}
      </article>
    </li>
  )
}
