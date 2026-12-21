'use client'

import Lenis from 'lenis'
import { usePathname } from 'next/navigation'
import { useEffect, useSyncExternalStore } from 'react'

/* Module-level store so any client component can reach the instance. */
let instance: Lenis | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

/** The Lenis instance, or null on touch-only and reduced-motion devices. */
export function useLenis(): Lenis | null {
  return useSyncExternalStore(
    subscribe,
    () => instance,
    () => null,
  )
}

export function getLenis(): Lenis | null {
  return instance
}

/**
 * Smooth wheel scrolling for fine-pointer devices only. Touch keeps native
 * scrolling; reduced-motion users get 1:1 scrolling. Nothing is hijacked —
 * keyboard, anchors, history and find-in-page all behave natively.
 */
export function SmoothScroll() {
  const pathname = usePathname()

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || reduced) return

    instance = new Lenis({
      lerp: 0.11,
      smoothWheel: true,
      syncTouch: false,
      autoRaf: true,
      anchors: { offset: -88 },
      stopInertiaOnNavigate: true,
      prevent: (node) => node.closest('[data-lenis-prevent]') !== null,
    })
    emit()
    return () => {
      instance?.destroy()
      instance = null
      emit()
    }
  }, [])

  // Re-measure after each route change (new document height).
  useEffect(() => {
    if (!instance) return
    instance.resize()
    const t = window.setTimeout(() => instance?.resize(), 500)
    return () => window.clearTimeout(t)
  }, [pathname])

  return null
}
