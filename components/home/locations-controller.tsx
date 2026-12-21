'use client'

import { useEffect } from 'react'

/**
 * Links each map marker with its address card: hovering or focusing either
 * highlights both. A marker click on a wide screen (card already visible)
 * moves focus to the card instead of scrolling the page.
 */
export function LocationsController({ targetId }: { targetId: string }) {
  useEffect(() => {
    const root = document.getElementById(targetId)
    if (!root) return

    const setCurrent = (slug: string) => {
      root.querySelectorAll<HTMLElement>('[data-location]').forEach((el) => {
        el.toggleAttribute('data-current', el.dataset.location === slug)
      })
    }

    const onActivate = (event: Event) => {
      const el = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-location]')
      if (el?.dataset.location) setCurrent(el.dataset.location)
    }

    const onClick = (event: MouseEvent) => {
      const marker = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[data-marker]')
      if (!marker) return
      const card = document.getElementById(marker.hash.slice(1))
      if (!card) return
      const rect = card.getBoundingClientRect()
      if (rect.top >= 0 && rect.bottom <= window.innerHeight) {
        event.preventDefault()
        event.stopPropagation()
        card.focus({ preventScroll: true })
      }
    }

    root.addEventListener('pointerover', onActivate)
    root.addEventListener('focusin', onActivate)
    root.addEventListener('click', onClick)
    return () => {
      root.removeEventListener('pointerover', onActivate)
      root.removeEventListener('focusin', onActivate)
      root.removeEventListener('click', onClick)
    }
  }, [targetId])

  return null
}
