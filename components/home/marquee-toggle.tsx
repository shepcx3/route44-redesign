'use client'

import { Pause, Play } from 'lucide-react'
import { useState } from 'react'

/** Pause control for the logo marquee (WCAG 2.2.2). */
export function MarqueeToggle({ targetId }: { targetId: string }) {
  const [paused, setPaused] = useState(false)
  const toggle = () => {
    const next = !paused
    setPaused(next)
    document.getElementById(targetId)?.toggleAttribute('data-paused', next)
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={paused}
      className="font-micro inline-flex h-9 items-center gap-2 px-3 text-steel ring-1 ring-paper/20 ring-inset transition-colors hover:text-paper motion-reduce:hidden"
    >
      {paused ? <Play aria-hidden="true" className="size-3" /> : <Pause aria-hidden="true" className="size-3" />}
      {paused ? 'Play logos' : 'Pause logos'}
    </button>
  )
}
