import { Plus } from 'lucide-react'

import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import { company } from '@/content/company'
import type { Faq } from '@/content/types'

/**
 * Native <details>/<summary> disclosure: keyboard, screen reader and
 * find-in-page support for free. The open/close animation lives in
 * app/styles/services.css and is skipped for reduced motion.
 */
export function ServiceFaqs({ faqs, index, number }: { faqs: readonly Faq[]; index: string; number: string }) {
  if (faqs.length === 0) return null

  return (
    <section data-theme="light" aria-labelledby="faq-title" className="section-y relative bg-paper text-carbon">
      <div className="shell grid-12 gap-y-12">
        <div className="col-span-12 lg:col-span-4">
          <SectionLabel index={index}>Questions</SectionLabel>
          <RevealLines
            id="faq-title"
            className="display mt-6 text-[clamp(2.75rem,6vw,6.25rem)] leading-[0.84]"
            lines={['Good', <>questions<span className="text-signal">.</span></>]}
          />
          <p data-reveal="up" className="mt-6 max-w-[24rem] text-ink-muted">
            Something else on your mind? Ask{' '}
            <a
              href={`mailto:${company.email}`}
              className="py-3 text-carbon underline decoration-carbon/30 underline-offset-4 transition-colors hover:decoration-signal"
            >
              {company.email}
            </a>
            .
          </p>
        </div>

        <div className="col-span-12 lg:col-span-7 lg:col-start-6">
          {faqs.map((faq, position) => (
            <details key={faq.question} className="r44-faq group border-t border-carbon/25 last:border-b">
              <summary className="flex min-h-16 cursor-pointer list-none items-start justify-between gap-6 py-6 outline-offset-[-2px] [&::-webkit-details-marker]:hidden">
                <span className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-baseline gap-x-3 sm:grid-cols-[4.5rem_minmax(0,1fr)]">
                  <span className="font-label tabular text-signal-deep">
                    Q.{number}.{position + 1}
                  </span>
                  <span className="text-[clamp(1.25rem,1.9vw,1.75rem)] leading-snug font-medium">{faq.question}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="grid size-11 shrink-0 place-items-center ring-1 ring-carbon/25 ring-inset transition-colors duration-300 group-open:bg-carbon group-open:text-paper"
                >
                  <Plus className="size-5 transition-transform duration-500 ease-[var(--ease-out-expo)] group-open:rotate-45" strokeWidth={1.5} />
                </span>
              </summary>
              <div className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-3 pb-8 sm:grid-cols-[4.5rem_minmax(0,1fr)]">
                <span aria-hidden="true" className="font-micro pt-1.5 text-ink-muted">
                  A.
                </span>
                <p className="max-w-[40rem] text-lg leading-relaxed text-carbon/80">{faq.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
