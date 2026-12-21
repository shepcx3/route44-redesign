'use client'

import { useEffect, useRef } from 'react'

/**
 * Contextual cursor for fine pointers. Invisible by default (the native cursor
 * stays in charge); over elements with [data-cursor="Label"] it grows into a
 * signal-orange disc carrying that label. Disabled for touch and reduced motion.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    const label = labelRef.current
    if (!el || !label) return
    const ok =
      window.matchMedia('(pointer: fine) and (hover: hover)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!ok) return

    document.documentElement.classList.add('has-cursor')
    let x = -100
    let y = -100
    let tx = -100
    let ty = -100
    let raf = 0
    let active = false

    const tick = () => {
      x += (tx - x) * 0.22
      y += (ty - y) * 0.22
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(tick) : 0
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = e.clientX
      ty = e.clientY
      if (!active) {
        x = tx
        y = ty
      }
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onOver = (e: PointerEvent) => {
      const target = (e.target as Element | null)?.closest<HTMLElement>('[data-cursor]')
      const next = target?.dataset.cursor ?? ''
      if (next) {
        label.textContent = next
        el.dataset.state = 'active'
        active = true
      } else if (active) {
        el.dataset.state = 'idle'
        active = false
      }
    }
    const onLeaveWindow = () => {
      el.dataset.state = 'idle'
      active = false
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerover', onOver, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeaveWindow)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerover', onOver)
      document.documentElement.removeEventListener('pointerleave', onLeaveWindow)
      document.documentElement.classList.remove('has-cursor')
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-state="idle"
      className="pointer-events-none fixed top-0 left-0 z-[150] hidden pointer-fine:block"
    >
      <div className="r44-cursor-disc">
        <span ref={labelRef} className="font-label" />
      </div>
    </div>
  )
}
