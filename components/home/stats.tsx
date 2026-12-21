import type { CSSProperties } from 'react'

import { CountUp } from '@/components/ui/count-up'
import { SectionLabel } from '@/components/ui/section-label'
import { company } from '@/content/company'

/** I — The three figures Route44 publishes. Nothing added, nothing rounded up. */
export function Stats() {
  return (
    <section
      data-theme="light"
      aria-labelledby="stats-title"
      className="section-y blueprint relative bg-paper text-carbon [--bp-line:rgb(11_11_11/0.055)] [--bp-size:5rem]"
    >
      <div className="shell">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionLabel index="05">At a glance</SectionLabel>
            <h2 id="stats-title" className="display mt-6 text-[clamp(2.5rem,5.5vw,5.5rem)] leading-[0.86]">
              Route44 in numbers
            </h2>
          </div>
          <p className="font-label max-w-xs text-ink-muted md:text-right">Toronto · Vancouver · Fort Lauderdale</p>
        </div>

        <dl className="mt-[clamp(3rem,7vw,6rem)] grid border-t border-carbon [container-type:inline-size] md:grid-cols-3">
          {company.stats.map((stat, index) => (
            <div
              key={stat.label}
              data-reveal="up"
              style={{ '--i': index } as CSSProperties}
              className="flex flex-col border-b border-carbon/20 py-8 md:border-b-0 md:border-l md:px-8 md:py-10 md:first:border-l-0 md:first:pl-0"
            >
              <dt className="font-label order-2 mt-4 flex items-center gap-3">
                <span className="tabular text-signal-deep">{String(index + 1).padStart(2, '0')}</span>
                <span>{stat.label}</span>
              </dt>
              <dd className="order-1">
                <span className="sr-only">
                  {stat.value}
                  {stat.suffix} {stat.label.toLowerCase()}
                </span>
                {/* "100+" is 1.95em wide: from md up, size every figure so it fits one column. */}
                <span aria-hidden="true" className="display tabular flex items-start text-[clamp(6.5rem,17vw,15rem)] leading-[0.8] md:text-[length:min(15rem,calc((100cqi/3_-_4rem)/2.05))]">
                  <CountUp value={stat.value} />
                  {stat.suffix ? <span className="text-signal">{stat.suffix}</span> : null}
                </span>
              </dd>
              <dd className="order-3 mt-5">
                <ul className="font-micro space-y-1.5 text-ink-muted">
                  {stat.detail.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
