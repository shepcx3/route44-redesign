'use client'

import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react'

import { getLenis } from '@/components/motion/smooth-scroll'
import { isLiteDevice } from '@/lib/device'

/**
 * Horizontal, scroll-scrubbed production sequence for large screens with a
 * fine pointer and no reduced-motion preference. The page still scrolls
 * natively: the section is simply taller than the viewport and a sticky stage
 * translates its track. Everywhere else the server-rendered vertical layout
 * stays as it is.
 */
// Below 560px of height the stage copy no longer fits beside the rail: use the vertical layout.
const QUERY =
  '(min-width: 1024px) and (min-height: 560px) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

export function SequenceScroller({ children, ...rest }: ComponentPropsWithoutRef<'section'>) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = ref.current
    if (!section || isLiteDevice()) return
    let disposed = false
    let revert: (() => void) | undefined
    const query = window.matchMedia(QUERY)

    // GSAP is only downloaded once the horizontal layout can apply (e.g. never on phones).
    const start = () => {
      query.removeEventListener('change', onChange)
      void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
        if (disposed) return
        gsap.registerPlugin(ScrollTrigger)

        const sticky = section.querySelector<HTMLElement>('[data-seq-sticky]')
        const track = section.querySelector<HTMLElement>('[data-seq-track]')
        const fill = section.querySelector<HTMLElement>('[data-seq-fill]')
        const stages = Array.from(section.querySelectorAll<HTMLElement>('[data-seq-stage]'))
        const markers = Array.from(section.querySelectorAll<HTMLAnchorElement>('[data-seq-marker]'))
        if (!sticky || !track) return

        const mm = gsap.matchMedia()
        mm.add(QUERY, () => {
          section.dataset.mode = 'horizontal'
          let distance = 0
          const measure = () => {
            distance = Math.max(0, track.scrollWidth - sticky.clientWidth)
            section.style.setProperty('--seq-distance', `${distance}px`)
          }
          measure()
          ScrollTrigger.addEventListener('refreshInit', measure)

          // Images sit outside the clip until the track moves; load them early.
          const loader = new IntersectionObserver(
            ([entry]) => {
              if (!entry?.isIntersecting) return
              track.querySelectorAll('img[loading="lazy"]').forEach((img) => ((img as HTMLImageElement).loading = 'eager'))
              loader.disconnect()
            },
            { rootMargin: '120% 0px' },
          )
          loader.observe(section)

          let current = -2
          const setActive = (index: number) => {
            if (index === current) return
            current = index
            markers.forEach((marker, i) => {
              if (i === index) marker.setAttribute('aria-current', 'step')
              else marker.removeAttribute('aria-current')
              marker.toggleAttribute('data-passed', i <= index)
            })
          }

          const tween = gsap.to(track, {
            x: () => -distance,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                if (fill) fill.style.transform = `scaleX(${self.progress})`
                const x = self.progress * distance
                const threshold = sticky.clientWidth * 0.6
                let index = -1
                stages.forEach((stage, i) => {
                  if (stage.offsetLeft - x < threshold) index = i
                })
                setActive(index)
              },
            },
          })
          setActive(-1)

          const lenis = getLenis()
          const update = () => ScrollTrigger.update()
          lenis?.on('scroll', update)

          // Rail links: scroll the page to the stage instead of jumping the clipped track.
          const onMarker = (event: MouseEvent) => {
            const marker = event.currentTarget as HTMLAnchorElement
            const index = markers.indexOf(marker)
            const stage = stages[index]
            const st = tween.scrollTrigger
            if (!stage || !st || distance === 0) return
            event.preventDefault()
            const progress = Math.min(1, Math.max(0, (stage.offsetLeft - sticky.clientWidth * 0.12) / distance))
            const y = st.start + (st.end - st.start) * progress
            const scroller = getLenis()
            if (scroller) scroller.scrollTo(y, { duration: 1.4 })
            else window.scrollTo({ top: y, behavior: 'smooth' })
          }
          markers.forEach((marker) => marker.addEventListener('click', onMarker))

          return () => {
            markers.forEach((marker) => marker.removeEventListener('click', onMarker))
            lenis?.off('scroll', update)
            loader.disconnect()
            ScrollTrigger.removeEventListener('refreshInit', measure)
            tween.scrollTrigger?.kill()
            tween.kill()
            gsap.set(track, { clearProps: 'transform' })
            markers.forEach((marker) => {
              marker.removeAttribute('aria-current')
              marker.removeAttribute('data-passed')
            })
            delete section.dataset.mode
            section.style.removeProperty('--seq-distance')
          }
        })
        revert = () => mm.revert()
      })
    }
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) start()
    }
    if (query.matches) start()
    else query.addEventListener('change', onChange)

    return () => {
      disposed = true
      query.removeEventListener('change', onChange)
      revert?.()
    }
  }, [])

  return (
    <section ref={ref} {...rest}>
      {children}
    </section>
  )
}
