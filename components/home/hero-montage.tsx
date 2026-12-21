'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Pause, Play } from 'lucide-react'
import { useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react'

import { CropMarks } from '@/components/ui/crop-marks'
import type { Media } from '@/content/types'
import { cn } from '@/lib/cn'
import { routes } from '@/lib/routes'

export interface HeroSlide {
  slug: string
  client: string | null
  title: string
  category: string
  media: Media
}

const SLIDE_MS = 5200

const reducedQuery = '(prefers-reduced-motion: reduce)'
function subscribeReduced(callback: () => void) {
  const query = window.matchMedia(reducedQuery)
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}

/**
 * Photo montage of real projects. Autoplays (paused for reduced motion and
 * while the tab is hidden), with a pause control and a clickable index.
 */
export function HeroMontage({ slides }: { slides: readonly HeroSlide[] }) {
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(reducedQuery).matches,
    () => false,
  )
  const [active, setActive] = useState(0)
  const [previous, setPrevious] = useState<number | null>(null)
  const [userPaused, setUserPaused] = useState(false)
  const [furthest, setFurthest] = useState(1)
  const playing = !userPaused && !reduced

  const go = (index: number) => {
    if (index === active) return
    setPrevious(active)
    setActive(index)
    setFurthest((value) => Math.max(value, index + 1))
  }

  useEffect(() => {
    if (!playing) return
    let timer = window.setTimeout(function advance() {
      if (document.hidden) {
        timer = window.setTimeout(advance, 1000)
        return
      }
      const next = (active + 1) % slides.length
      setPrevious(active)
      setActive(next)
      setFurthest((value) => Math.max(value, next + 1))
    }, SLIDE_MS)
    return () => window.clearTimeout(timer)
  }, [playing, active, slides.length])

  const current = slides[active] ?? slides[0]
  if (!current) return null

  return (
    <div className="relative h-full w-full">
      <CropMarks className="text-paper/50" inset="-0.875rem" />
      <div className="relative h-full w-full overflow-hidden bg-graphite" data-cursor="View">
        {slides.map((slide, index) => {
          // Mount lazily: the first two immediately, others once the montage reaches them.
          if (index > furthest && index !== active && index !== previous) return null
          const state = index === active ? 'active' : index === previous ? 'previous' : 'idle'
          return (
            <Link
              key={slide.slug}
              href={routes.project(slide.slug)}
              tabIndex={index === active ? 0 : -1}
              aria-hidden={index === active ? undefined : true}
              className="r44-slide absolute inset-0 block"
              data-state={state}
              data-initial={previous === null ? '' : undefined}
            >
              <Image
                src={slide.media.src}
                alt={slide.media.alt}
                fill
                priority={index === 0}
                fetchPriority={index === 0 ? 'high' : 'low'}
                sizes="(min-width: 1024px) 58vw, 100vw"
                // Same width and quality as the first featured card: one download on phones.
                quality={70}
                className="r44-slide-image object-cover"
                style={slide.media.position ? { objectPosition: slide.media.position } : undefined}
              />
              <span className="sr-only">
                View project: {slide.client ? `${slide.client} — ` : ''}
                {slide.title}
              </span>
            </Link>
          )
        })}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-b from-carbon/70 via-carbon/5 to-carbon/75" />

        {/* Project index, progress and pause control */}
        <div className="absolute inset-x-0 top-0 z-[3] p-4 sm:p-5">
          <ol className="flex gap-1.5" aria-label="Projects in the slideshow">
            {slides.map((slide, index) => (
              <li key={slide.slug} className="flex-1">
                <button
                  type="button"
                  onClick={() => go(index)}
                  aria-current={index === active ? 'true' : undefined}
                  className="group block w-full py-2.5"
                >
                  <span className="sr-only">
                    Show {slide.client ? `${slide.client} — ` : ''}
                    {slide.title}
                  </span>
                  <span aria-hidden="true" className="relative block h-[2px] overflow-hidden bg-paper/25 group-hover:bg-paper/45">
                    <span
                      key={index === active ? `${slide.slug}-${active}-${playing}` : slide.slug}
                      className={cn(
                        'absolute inset-y-0 left-0 w-full origin-left bg-signal',
                        index < active && 'scale-x-100',
                        index > active && 'scale-x-0',
                        index === active && (playing ? 'r44-progress' : 'scale-x-100'),
                      )}
                      style={{ '--slide-ms': `${SLIDE_MS}ms` } as CSSProperties}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-2 flex items-start justify-between gap-4">
            <p className="font-micro text-paper">
              <span className="tabular text-signal">
                {String(active + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
              </span>
              <span className="mx-2 opacity-50">—</span>
              <span key={current.slug} className="r44-caption inline-block">
                {current.client ? <span className="font-medium">{current.client}</span> : null}
                {current.client ? <span className="opacity-60"> · </span> : null}
                {current.title}
                <span className="opacity-60"> · {current.category}</span>
              </span>
            </p>
            <button
              type="button"
              onClick={() => setUserPaused((value) => !value)}
              aria-pressed={!playing}
              disabled={reduced}
              className="-mt-1.5 -mr-1.5 grid size-9 shrink-0 place-items-center text-paper ring-1 ring-paper/35 ring-inset transition-colors hover:bg-paper hover:text-carbon disabled:opacity-40"
            >
              {playing ? (
                <Pause className="size-3.5" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Play className="size-3.5" strokeWidth={2} aria-hidden="true" />
              )}
              <span className="sr-only">{playing ? 'Pause slideshow' : 'Play slideshow'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
