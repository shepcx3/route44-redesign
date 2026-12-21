import { cn } from '@/lib/cn'
import { SHIELD_PATH, SHIELD_VIEWBOX } from '@/lib/brand/shield'

interface MarkProps {
  className?: string
  /** Accessible name. Omit when the mark sits next to visible “Route44” text. */
  title?: string
}

/** The Route 44 shield in `currentColor`. */
export function Route44Shield({ className, title }: MarkProps) {
  return (
    <svg
      viewBox={SHIELD_VIEWBOX}
      className={cn('block h-auto shrink-0', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      <path fill="currentColor" fillRule="evenodd" d={SHIELD_PATH} />
    </svg>
  )
}

/** Shield plus wordmark lockup used in the header. */
export function Route44Lockup({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <Route44Shield className="w-[1.85rem]" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.375rem] font-extrabold tracking-[0.01em] uppercase">Route44</span>
        <span className="font-micro mt-1 hidden text-current/60 sm:block">The agency production house</span>
      </span>
    </span>
  )
}
