import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

/** Technical section label: `03 ── Services`. */
export function SectionLabel({
  index,
  children,
  className,
  tone = 'auto',
  as: Tag = 'p',
  id,
}: {
  index?: string
  children: ReactNode
  className?: string
  /** `signal` forces the orange index; `auto` uses AA-safe orange on light surfaces. */
  tone?: 'auto' | 'signal'
  /** Render as a heading when the label is the section's only title. */
  as?: 'p' | 'h2'
  id?: string
}) {
  return (
    <Tag id={id} className={cn('font-label flex items-center gap-3', className)}>
      {index ? (
        <span className={cn('tabular', tone === 'signal' ? 'text-signal' : 'text-signal in-data-[theme=light]:text-signal-deep')}>
          {index}
        </span>
      ) : null}
      {index ? <span aria-hidden="true" className="h-px w-8 bg-current opacity-40" /> : null}
      <span>{children}</span>
    </Tag>
  )
}
