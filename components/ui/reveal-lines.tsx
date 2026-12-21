import type { CSSProperties, ElementType, ReactNode } from 'react'

import { cn } from '@/lib/cn'

/**
 * Masked line-by-line reveal. Each entry in `lines` becomes one visual line,
 * so line breaks are art-directed rather than left to the browser.
 */
export function RevealLines({
  as: Tag = 'h2',
  lines,
  className,
  lineClassName,
  delayIndex = 0,
  id,
}: {
  as?: ElementType
  lines: readonly ReactNode[]
  className?: string
  lineClassName?: string
  /** Multiplies the 70 ms base stagger. */
  delayIndex?: number
  id?: string
}) {
  return (
    <Tag id={id} data-reveal="lines" className={className} style={{ '--i': delayIndex } as CSSProperties}>
      {lines.map((line, index) => (
        <span key={index} className={cn('line', lineClassName)} style={{ '--li': index } as CSSProperties}>
          <span>{line}</span>
        </span>
      ))}
    </Tag>
  )
}
