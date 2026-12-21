'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'

import { cn } from '@/lib/cn'

/**
 * Previous / next buttons for a horizontally scrolling list (by id). The list
 * itself stays a native, swipeable, keyboard-reachable scroller.
 */
export function RailControls({ targetId, label, className }: { targetId: string; label: string; className?: string }) {
  const [edges, setEdges] = useState({ start: true, end: false })

  useEffect(() => {
    const rail = document.getElementById(targetId)
    if (!rail) return
    let frame = 0
    const read = () => {
      frame = 0
      const max = rail.scrollWidth - rail.clientWidth
      setEdges({ start: rail.scrollLeft <= 4, end: rail.scrollLeft >= max - 4 })
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    queue()
    rail.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      rail.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      cancelAnimationFrame(frame)
    }
  }, [targetId])

  const step = (direction: 1 | -1) => {
    const rail = document.getElementById(targetId)
    if (!rail) return
    const item = rail.querySelector<HTMLElement>(':scope > *')
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 0
    const amount = item ? item.offsetWidth + gap : rail.clientWidth * 0.8
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    rail.scrollBy({ left: direction * amount, behavior: reduce ? 'auto' : 'smooth' })
  }

  const buttonClass =
    'grid size-14 place-items-center ring-1 ring-inset ring-current/30 transition-colors duration-300 hocus:bg-paper hocus:text-carbon disabled:pointer-events-none disabled:opacity-30'

  return (
    <div className={cn('flex gap-2', className)} role="group" aria-label={label}>
      <button type="button" className={buttonClass} onClick={() => step(-1)} disabled={edges.start} aria-controls={targetId}>
        <ArrowLeft className="size-5" strokeWidth={1.5} aria-hidden="true" />
        <span className="sr-only">Previous</span>
      </button>
      <button type="button" className={buttonClass} onClick={() => step(1)} disabled={edges.end} aria-controls={targetId}>
        <ArrowRight className="size-5" strokeWidth={1.5} aria-hidden="true" />
        <span className="sr-only">Next</span>
      </button>
    </div>
  )
}
