import Image from 'next/image'

import { CropMarks } from '@/components/ui/crop-marks'
import { SectionLabel } from '@/components/ui/section-label'
import { founder } from '@/content/company'
import { founderPortrait } from '@/content/team'

/** Founder's words, from Route44's Our Team page. */
export function Founder() {
  const [headline, second] = founder.lines
  return (
    <section data-theme="dark" aria-labelledby="founder-title" className="section-y grain relative bg-carbon text-paper">
      <div className="shell grid-12 items-end gap-y-12">
        <figure className="col-span-12 md:col-span-5 lg:col-span-4">
          <div data-reveal="image" className="relative aspect-[4/5] overflow-hidden bg-graphite">
            <Image
              src={founderPortrait}
              alt={`${founder.name}, ${founder.role} of Route44.`}
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 30vw, (min-width: 768px) 40vw, 100vw"
              quality={70}
              className="object-cover"
            />
          </div>
          <figcaption className="font-micro mt-3 flex justify-between text-steel">
            <span>{founder.name}</span>
            <span>{founder.role}</span>
          </figcaption>
        </figure>

        <div className="relative col-span-12 md:col-span-7 lg:col-span-7 lg:col-start-6">
          <SectionLabel index="02" as="h2" id="founder-title">
            From our founder
          </SectionLabel>
          <blockquote className="mt-8">
            <p className="display text-[clamp(2.75rem,6.6vw,7rem)] leading-[0.86]">
              <span aria-hidden="true" className="text-signal">
                “
              </span>
              {headline}
              <span aria-hidden="true" className="text-signal">
                ”
              </span>
            </p>
            <p className="mt-8 max-w-xl text-lede text-paper/75">{second}</p>
          </blockquote>
          <CropMarks className="hidden text-paper/30 lg:block" inset="-1.5rem" />
        </div>
      </div>
    </section>
  )
}
