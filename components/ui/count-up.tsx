'use client'

import { useEffect, useRef } from 'react'

/**
 * Counts up to `value` once, when it first scrolls into view. The server
 * renders the final figure, so no-JS, reduced-motion and already-visible
 * cases simply show the number. Screen readers get the static value.
 */
export function CountUp({ value, duration = 1400 }: { value: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    let first = true
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (first) {
          first = false
          // Already on screen when we arrive: leave the real number alone.
          if (entry.isIntersecting) {
            io.disconnect()
            return
          }
          el.textContent = '0'
          return
        }
        if (!entry.isIntersecting) return
        io.disconnect()
        const start = performance.now()
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration)
          const eased = 1 - Math.pow(1 - t, 4)
          el.textContent = String(Math.round(value * eased))
          if (t < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
      el.textContent = String(value)
    }
  }, [value, duration])

  return (
    <span ref={ref} aria-hidden="true">
      {value}
    </span>
  )
}
