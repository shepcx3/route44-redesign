'use client'

import { ArrowUp } from 'lucide-react'

import { getLenis } from '@/components/motion/smooth-scroll'

export function BackToTop({ className }: { className?: string }) {
  const onClick = () => {
    const lenis = getLenis()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (lenis) lenis.scrollTo(0, { immediate: reduced })
    else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
    // Return keyboard focus to the top of the document.
    document.querySelector<HTMLElement>('header a')?.focus({ preventScroll: true })
  }
  return (
    <button type="button" onClick={onClick} className={className}>
      Back to top
      <ArrowUp aria-hidden="true" className="size-4" strokeWidth={1.5} />
    </button>
  )
}
