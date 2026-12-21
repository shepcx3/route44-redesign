import type { CSSProperties } from 'react'

import { SERVICE_COUNT, serviceNameLines } from '@/components/services/service-utils'
import { Breadcrumbs } from '@/components/ui/breadcrumbs'
import { ButtonAnchor, ButtonLink } from '@/components/ui/button'
import { RegistrationMark } from '@/components/ui/crop-marks'
import { SectionLabel } from '@/components/ui/section-label'
import type { Service } from '@/content/types'
import { routes } from '@/lib/routes'

/**
 * Service page opening: the sheet number and the discipline's name set as one
 * giant title, then the published headline, intro and the inquiry link.
 */
export function ServiceHero({
  service,
  relatedCount,
  relatedId,
}: {
  service: Service
  relatedCount: number
  /** In-page anchor of the related-work section, when there is one. */
  relatedId?: string
}) {
  const [first, ...rest] = serviceNameLines(service.name)
  const meta = [
    `Fig. ${service.number} — ${service.name}`,
    `${String(service.capabilities.length).padStart(2, '0')} capabilities`,
    ...(service.equipment?.length
      ? [`${String(service.equipment.length).padStart(2, '0')} equipment & facilities`]
      : []),
    ...(relatedCount > 0 ? [`${String(relatedCount).padStart(2, '0')} related projects`] : []),
  ]

  return (
    <section
      data-theme="dark"
      data-reveal-load=""
      aria-labelledby="page-title"
      className="blueprint relative overflow-hidden bg-carbon pt-[clamp(8rem,15vw,12rem)] pb-[clamp(3rem,6vw,5rem)] text-paper"
    >
      <div className="shell relative">
        <Breadcrumbs
          items={[
            { name: 'Home', path: routes.home },
            { name: 'Services', path: routes.services },
            { name: service.name, path: routes.service(service.slug) },
          ]}
        />

        <div className="mt-10 flex items-center justify-between gap-6">
          <SectionLabel index={service.number}>Services</SectionLabel>
          <p className="font-micro tabular flex items-center gap-3 text-steel">
            <span>
              Sheet {service.number} / {SERVICE_COUNT}
            </span>
            <RegistrationMark className="size-4 text-paper/40" />
          </p>
        </div>

        <h1
          id="page-title"
          data-reveal="lines"
          className="display mt-6 text-[clamp(2.5rem,11.5vw,13rem)] leading-[0.82] tracking-[-0.02em]"
        >
          <span className="line" style={{ '--li': 0 } as CSSProperties}>
            <span>
              <span aria-hidden="true" className="tabular text-signal">
                {service.number}
              </span>{' '}
              {first}
            </span>
          </span>
          {rest.map((line, index) => (
            <span key={line} className="line" style={{ '--li': index + 1 } as CSSProperties}>
              <span>{line}</span>
            </span>
          ))}
        </h1>

        <div className="grid-12 mt-[clamp(2.5rem,5vw,4.5rem)] gap-y-10">
          <div data-reveal="up" className="col-span-12 md:col-span-6 lg:col-span-5">
            <p className="display text-[clamp(1.75rem,3.1vw,3.25rem)] leading-[0.95]">{service.headline}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={routes.inquiry({ service: service.slug })} className="sm:min-w-56">
                Start a project
              </ButtonLink>
              {relatedId && relatedCount > 0 ? (
                <ButtonAnchor href={`#${relatedId}`} variant="outline" className="sm:min-w-48">
                  See the work
                </ButtonAnchor>
              ) : null}
            </div>
          </div>
          <div
            data-reveal="up"
            style={{ '--i': 1 } as CSSProperties}
            className="col-span-12 max-w-[40rem] md:col-span-6 lg:col-span-6 lg:col-start-7"
          >
            {service.intro.map((paragraph, index) => (
              <p
                key={paragraph}
                className={index === 0 ? 'text-lede text-paper' : 'mt-5 text-paper/70'}
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <div className="font-micro mt-[clamp(2.5rem,5vw,4rem)] flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-paper/15 pt-4 text-steel">
          {meta.map((item) => (
            <span key={item} className="tabular">
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
