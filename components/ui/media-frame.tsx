import Image from 'next/image'
import type { CSSProperties } from 'react'

import { cn } from '@/lib/cn'
import type { Media } from '@/content/types'

/**
 * Responsive image that fills its (positioned, sized) parent. Labels concept
 * renders as such. `reveal` adds the curtain reveal.
 */
export function MediaFrame({
  media,
  sizes,
  className,
  imageClassName,
  priority = false,
  reveal = false,
  revealIndex = 0,
  quality,
  showKind = true,
}: {
  media: Media
  sizes: string
  className?: string
  imageClassName?: string
  priority?: boolean
  reveal?: boolean
  revealIndex?: number
  quality?: 55 | 70 | 80 | 90
  showKind?: boolean
}) {
  return (
    <div
      className={cn('relative overflow-hidden bg-graphite', className)}
      data-reveal={reveal ? 'image' : undefined}
      style={reveal ? ({ '--i': revealIndex } as CSSProperties) : undefined}
    >
      <Image
        src={media.src}
        alt={media.alt}
        fill
        sizes={sizes}
        preload={priority}
        fetchPriority={priority ? 'high' : undefined}
        quality={quality}
        placeholder={priority ? 'empty' : 'blur'}
        className={cn('object-cover', imageClassName)}
        style={media.position ? { objectPosition: media.position } : undefined}
      />
      {showKind && media.kind === 'render' ? <RenderTag /> : null}
    </div>
  )
}

export function RenderTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'font-micro absolute top-3 left-3 z-[2] bg-carbon/85 px-2 py-1 text-paper backdrop-blur-[2px]',
        className,
      )}
    >
      Concept render
    </span>
  )
}
