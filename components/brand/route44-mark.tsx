import { cn } from '@/lib/cn'
import { SHIELD_PATH, SHIELD_VIEWBOX } from '@/lib/brand/shield'

interface MarkProps {
  className?: string
  /** Accessible name. Omit when the mark sits next to visible “Route44” text. */
  title?: string
}

const SYMBOL_ID = 'r44-shield'

/**
 * The shield's path data (5.5 KB) once per page, in the root layout. Every
 * Route44Shield references it, so the header, menu, intro and footer marks
 * don't each repeat it in the HTML and client bundles.
 */
export function ShieldSymbol() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute overflow-hidden">
      <symbol id={SYMBOL_ID} viewBox={SHIELD_VIEWBOX}>
        <path fill="currentColor" fillRule="evenodd" d={SHIELD_PATH} />
      </symbol>
    </svg>
  )
}

/** The Route 44 shield in `currentColor`. Needs <ShieldSymbol /> on the page (root layout). */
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
      <use href={`#${SYMBOL_ID}`} />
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
