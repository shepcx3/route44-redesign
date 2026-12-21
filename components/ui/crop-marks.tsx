import { cn } from '@/lib/cn'

/**
 * Printer's crop marks at the four corners of the parent (which must be
 * positioned). Purely decorative.
 */
export function CropMarks({ className, inset = '-0.75rem' }: { className?: string; inset?: string }) {
  const corners = [
    'top-0 left-0 -translate-x-full -translate-y-full',
    'top-0 right-0 translate-x-full -translate-y-full rotate-90',
    'bottom-0 right-0 translate-x-full translate-y-full rotate-180',
    'bottom-0 left-0 -translate-x-full translate-y-full -rotate-90',
  ]
  return (
    <span aria-hidden="true" className={cn('pointer-events-none absolute', className)} style={{ inset }}>
      {corners.map((corner) => (
        <span key={corner} className={cn('absolute size-3', corner)}>
          <span className="absolute right-0 bottom-0 h-px w-3 bg-current" />
          <span className="absolute right-0 bottom-0 h-3 w-px bg-current" />
        </span>
      ))}
    </span>
  )
}

/** Registration target (circle + crosshair). */
export function RegistrationMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={cn('size-6', className)} fill="none" stroke="currentColor" strokeWidth="1">
      <circle cx="12" cy="12" r="6.5" />
      <path d="M12 0v24M0 12h24" />
    </svg>
  )
}
