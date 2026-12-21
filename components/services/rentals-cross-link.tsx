import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

import { getService } from '@/content/services'
import { routes } from '@/lib/routes'
import { cn } from '@/lib/cn'

/**
 * "Rather rent?" nameplate linking a build service to /rentals, so the
 * page for building a vehicle and the page for renting one point at each
 * other. The whole plate is the hit area; the link's name stays short.
 */
export function RentalsCrossLink({ className }: { className?: string }) {
  const rentals = getService('rentals')
  if (!rentals) return null

  return (
    <div
      className={cn(
        'group/plate relative border border-paper/35 bg-graphite px-5 pt-4 pb-5 transition-colors duration-300 hover:border-signal has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-signal',
        className,
      )}
    >
      {['top-2 left-2', 'top-2 right-2', 'bottom-2 left-2', 'bottom-2 right-2'].map((corner) => (
        <span
          key={corner}
          aria-hidden="true"
          className={`absolute ${corner} size-1.5 rounded-full bg-paper/35 shadow-[inset_0_0_0_1px_rgb(11_11_11/0.6)]`}
        />
      ))}
      <div className="font-micro flex items-center justify-between gap-4 border-b border-paper/25 px-2 pb-3 text-steel">
        <p className="text-paper">Rather rent?</p>
        <span className="tabular">Service {rentals.number}</span>
      </div>
      <div className="px-2 pt-5">
        <p className="max-w-[26rem] text-paper/75">{rentals.summary}</p>
        <Link
          href={routes.rentals}
          className="mt-5 flex min-h-11 items-center justify-between gap-4 font-display text-[1.0625rem] font-semibold tracking-[0.06em] text-paper uppercase outline-none after:absolute after:inset-0 after:content-['']"
        >
          Browse rentals
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center ring-1 ring-paper/35 ring-inset transition-colors duration-300 group-hover/plate:bg-signal group-hover/plate:text-carbon group-hover/plate:ring-signal"
          >
            <ArrowRight className="size-5" strokeWidth={1.5} />
          </span>
        </Link>
      </div>
    </div>
  )
}
