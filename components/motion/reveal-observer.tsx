'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/**
 * One IntersectionObserver for the whole document. Marks [data-reveal]
 * elements with [data-inview] once they enter the viewport; CSS in
 * globals.css does the animating. Re-scans on route change and DOM changes.
 */
export function RevealObserver() {
  const pathname = usePathname()

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('reveal-ready')

    // Elements hidden with clip-path or scale(0) report no intersection at
    // all in Chromium, so those are watched through their parent instead.
    const watched = new Map<Element, Set<Element>>()
    const proxyFor = (el: Element) => {
      const kind = el.getAttribute('data-reveal')
      return (kind === 'image' || kind === 'draw') && el.parentElement ? el.parentElement : el
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          watched.get(entry.target)?.forEach((el) => el.setAttribute('data-inview', ''))
          watched.delete(entry.target)
          io.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )

    const scan = () => {
      document.querySelectorAll('[data-reveal]:not([data-inview])').forEach((el) => {
        // Intros play on load with CSS alone (see [data-reveal-load] in globals.css).
        if (el.closest('[data-reveal-load]')) return
        const target = proxyFor(el)
        let group = watched.get(target)
        if (!group) {
          group = new Set()
          watched.set(target, group)
          io.observe(target)
        }
        group.add(el)
      })
    }
    scan()

    let queued = false
    const mo = new MutationObserver(() => {
      if (queued) return
      queued = true
      requestAnimationFrame(() => {
        queued = false
        scan()
      })
    })
    mo.observe(document.body, { childList: true, subtree: true })

    return () => {
      io.disconnect()
      mo.disconnect()
      watched.clear()
    }
  }, [pathname])

  return null
}
