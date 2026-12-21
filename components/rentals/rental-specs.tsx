import type { RentalSpec } from '@/content/types'
import { cn } from '@/lib/cn'

/**
 * Published specifications, set like a riveted data plate on the asset
 * itself. Only rendered where Route44 has published specs.
 */
export function RentalSpecs({
  specs,
  number,
  className,
}: {
  specs: readonly RentalSpec[]
  number: string
  className?: string
}) {
  if (specs.length === 0) return null

  return (
    <div className={cn('relative bg-carbon px-4 pt-4 pb-4 text-paper sm:px-5', className)}>
      {['top-2 left-2', 'top-2 right-2', 'bottom-2 left-2', 'bottom-2 right-2'].map((corner) => (
        <span
          key={corner}
          aria-hidden="true"
          className={`absolute ${corner} size-1.5 rounded-full bg-paper/35 shadow-[inset_0_0_0_1px_rgb(11_11_11/0.6)]`}
        />
      ))}
      <p className="font-micro flex items-center justify-between gap-4 border-b border-paper/25 px-2 pb-3 text-steel">
        <span className="text-paper">Specifications</span>
        <span className="tabular">Plate {number}</span>
      </p>
      <dl className="divide-y divide-paper/10 px-2">
        {specs.map((spec) => (
          <div key={spec.label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-x-4 py-2.5">
            <dt className="font-micro text-steel">{spec.label}</dt>
            <dd className="text-[0.9375rem] leading-snug text-paper">{spec.value}</dd>
          </div>
        ))}
      </dl>
      <div aria-hidden="true" className="hazard mx-2 mt-2 h-1.5" />
    </div>
  )
}
