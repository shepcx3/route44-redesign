import type { CSSProperties, ReactNode } from 'react'

import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import type { Service } from '@/content/types'

/**
 * Capabilities as a numbered spec list, and — only where Route44 lists it —
 * the equipment, set like a riveted machine nameplate. `aside` (another
 * plate, e.g. the rentals cross-link) sits under the equipment.
 */
export function ServiceCapabilities({ service, index, aside }: { service: Service; index: string; aside?: ReactNode }) {
  const equipment = service.equipment ?? []

  return (
    <section data-theme="dark" aria-labelledby="capabilities-title" className="section-y relative bg-carbon text-paper">
      {/* Mobile: heading, list, plate. Desktop: heading and plate on the left, list on the right. */}
      <div className="shell grid-12 gap-y-12 lg:grid-rows-[auto_1fr]">
        <div className="col-span-12 lg:col-span-4">
          <SectionLabel index={index}>Capabilities</SectionLabel>
          <RevealLines
            id="capabilities-title"
            className="display mt-6 text-[clamp(2.75rem,6vw,6.25rem)] leading-[0.84]"
            lines={[
              'Spec',
              <>
                sheet<span className="text-signal">.</span>
              </>,
            ]}
          />
          <p data-reveal="up" className="mt-6 max-w-[24rem] text-paper/70">
            The scope of {service.name}, as Route44 lists it.
          </p>
        </div>

        <ol className="col-span-12 self-start border-t border-paper/30 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          {service.capabilities.map((capability, position) => (
            <li
              key={capability}
              className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-baseline gap-x-4 border-b border-paper/15 py-[clamp(1.1rem,2vw,1.6rem)] sm:grid-cols-[4.5rem_minmax(0,1fr)]"
            >
              <span className="font-label tabular text-signal">
                {service.number}.{String(position + 1).padStart(2, '0')}
              </span>
              <span
                data-reveal="up"
                style={{ '--i': position } as CSSProperties}
                className="display text-[clamp(1.5rem,2.9vw,2.85rem)] leading-[0.95]"
              >
                {capability}
              </span>
            </li>
          ))}
        </ol>

        {equipment.length > 0 || aside ? (
          <div className="col-span-12 flex flex-col gap-6 self-start sm:col-span-8 md:col-span-6 lg:col-span-4 lg:row-start-2">
            {equipment.length > 0 ? <EquipmentPlate items={equipment} number={service.number} /> : null}
            {aside}
          </div>
        ) : null}
      </div>
    </section>
  )
}

function EquipmentPlate({ items, number }: { items: readonly string[]; number: string }) {
  return (
    <div className="relative border border-paper/35 bg-graphite px-5 pt-4 pb-5">
      {['top-2 left-2', 'top-2 right-2', 'bottom-2 left-2', 'bottom-2 right-2'].map((corner) => (
        <span
          key={corner}
          aria-hidden="true"
          className={`absolute ${corner} size-1.5 rounded-full bg-paper/35 shadow-[inset_0_0_0_1px_rgb(11_11_11/0.6)]`}
        />
      ))}
      <div className="font-micro flex items-center justify-between gap-4 border-b border-paper/25 px-2 pb-3 text-steel">
        <h3 className="font-micro text-paper">Equipment & facilities</h3>
        <span className="tabular">Plate {number}</span>
      </div>
      <ul className="divide-y divide-paper/10 px-2">
        {items.map((item, position) => (
          <li key={item} className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-3 py-3">
            <span className="font-micro tabular text-signal">EQ.{String(position + 1).padStart(2, '0')}</span>
            <span className="text-[1.0625rem] leading-snug text-paper">{item}</span>
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="hazard mx-2 mt-2 h-1.5" />
    </div>
  )
}
