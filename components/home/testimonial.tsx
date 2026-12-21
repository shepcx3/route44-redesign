import type { CSSProperties } from 'react'

import { SectionLabel } from '@/components/ui/section-label'
import { testimonials } from '@/content/company'

/**
 * K — The one client testimonial Route44 publishes, verbatim. Words fill in
 * as the quote scrolls through the viewport (CSS scroll-driven animation
 * where supported; otherwise the quote is simply shown in full).
 */
export function Testimonial() {
  const testimonial = testimonials[0]
  if (!testimonial) return null
  const words = testimonial.quote.split(' ')

  return (
    <section data-theme="light" aria-labelledby="testimonial-title" className="section-y relative bg-paper text-carbon">
      <div className="shell grid-12 gap-y-10">
        <div className="col-span-12 lg:col-span-3">
          <SectionLabel index="07" as="h2" id="testimonial-title">
            In their words
          </SectionLabel>
        </div>
        <figure className="col-span-12 lg:col-span-9">
          <span aria-hidden="true" className="display block h-[0.5em] text-[clamp(7rem,14vw,13rem)] leading-[0.9] text-signal">
            “
          </span>
          <blockquote className="r44-quote mt-4 text-[clamp(1.75rem,3.9vw,3.6rem)] leading-[1.08] font-medium tracking-[-0.015em]">
            <p>
              <span className="sr-only">{testimonial.quote}</span>
              <span aria-hidden="true">
                {words.map((word, index) => (
                  <span key={index} className="r44-word" style={{ '--w': index / words.length } as CSSProperties}>
                    {word}{' '}
                  </span>
                ))}
              </span>
            </p>
          </blockquote>
          <figcaption className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-carbon/20 pt-6">
            <span className="display text-2xl">{testimonial.name}</span>
            <span className="font-label text-ink-muted">
              {testimonial.role}, {testimonial.company}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
