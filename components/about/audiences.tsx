import type { CSSProperties } from 'react'

import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import { audiences, audiencesClose } from '@/content/about'

/** Who Route44 works with — Route44's own three-part pitch, set as a ruled index. */
export function Audiences() {
  return (
    <section data-theme="light" aria-labelledby="audiences-title" className="section-y bg-paper text-carbon">
      <div className="shell">
        <SectionLabel index="01">Who we work with</SectionLabel>
        <RevealLines
          id="audiences-title"
          className="display mt-6 text-[clamp(3rem,8vw,8.5rem)] leading-[0.84]"
          lines={['Agencies of', <>every size<span className="text-signal">.</span></>]}
        />

        <ol className="mt-[clamp(3rem,6vw,5rem)] border-t border-carbon">
          {audiences.map((item, index) => (
            <li
              key={item.who}
              data-reveal="up"
              style={{ '--i': index } as CSSProperties}
              className="grid gap-x-[var(--grid-gap)] gap-y-3 border-b border-carbon/20 py-8 md:grid-cols-12 md:items-start md:py-10"
            >
              <span className="font-label tabular pt-[0.4em] text-signal-deep md:col-span-1">{String(index + 1).padStart(2, '0')}</span>
              <p className="md:col-span-7">
                <span className="display block text-[clamp(1.75rem,3.2vw,3rem)] leading-[0.95]">{item.who}</span>
                <span className="mt-2 block max-w-xl text-lg text-ink-muted">{item.need}</span>
              </p>
              <p className="display text-[clamp(1.75rem,3.2vw,3rem)] leading-[0.95] text-signal md:col-span-4 md:text-right">
                {item.answer}
              </p>
            </li>
          ))}
        </ol>

        <div className="grid-12 mt-[clamp(3rem,6vw,5rem)]">
          <p data-reveal="up" className="col-span-12 text-lede text-ink-muted md:col-span-8 lg:col-span-7">
            {audiencesClose.line} <span className="font-medium text-carbon">{audiencesClose.emphasis}</span>
          </p>
        </div>
      </div>
    </section>
  )
}
