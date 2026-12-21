'use client'

import type { Route } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import type { Media } from '@/content/types'
import { cn } from '@/lib/cn'

export interface ServiceIndexItem {
  slug: string
  number: string
  name: string
  summary: string
  href: Route
  media: Media
}

/**
 * Interactive services list. On fine pointers a preview image follows the
 * cursor (and anchors beside the row on keyboard focus). On touch screens
 * each row carries its own thumbnail instead — nothing depends on hover.
 */
export function ServicesIndex({ items }: { items: readonly ServiceIndexItem[] }) {
  const [active, setActive] = useState<number | null>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const target = useRef({ x: 0, y: 0 })
  const current = useRef({ x: 0, y: 0 })
  const frame = useRef(0)
  const enabled = useRef(false)

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => {
      enabled.current = media.matches
    }
    update()
    media.addEventListener('change', update)
    return () => {
      media.removeEventListener('change', update)
      cancelAnimationFrame(frame.current)
    }
  }, [])

  const tick = () => {
    const el = previewRef.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ease = reduce ? 1 : 0.16
    current.current.x += (target.current.x - current.current.x) * ease
    current.current.y += (target.current.y - current.current.y) * ease
    el.style.transform = `translate3d(${current.current.x}px, ${current.current.y}px, 0)`
    if (Math.abs(target.current.x - current.current.x) > 0.3 || Math.abs(target.current.y - current.current.y) > 0.3) {
      frame.current = requestAnimationFrame(tick)
    } else {
      frame.current = 0
    }
  }

  const moveTo = (x: number, y: number, jump = false) => {
    target.current = { x, y }
    if (jump) current.current = { x, y }
    if (!frame.current) frame.current = requestAnimationFrame(tick)
  }

  const onPointerMove = (event: React.PointerEvent) => {
    if (!enabled.current || event.pointerType !== 'mouse') return
    const el = previewRef.current
    if (!el) return
    const x = event.clientX - el.offsetWidth * 0.5 + 40
    const y = event.clientY - el.offsetHeight * 0.5
    moveTo(x, y, active === null)
  }

  const onFocusRow = (index: number, row: HTMLElement) => {
    setActive(index)
    const el = previewRef.current
    if (!el || !enabled.current) return
    const rect = row.getBoundingClientRect()
    moveTo(rect.right - el.offsetWidth - 96, rect.top + rect.height / 2 - el.offsetHeight / 2, true)
  }

  return (
    <div className="relative" onPointerMove={onPointerMove} onPointerLeave={() => setActive(null)}>
      <ul className="border-t border-carbon/20">
        {items.map((item, index) => (
          <li key={item.slug} className="border-b border-carbon/20">
            <Link
              href={item.href}
              onPointerEnter={() => setActive(index)}
              onFocus={(event) => onFocusRow(index, event.currentTarget)}
              onBlur={() => setActive(null)}
              className="group relative grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-x-4 py-5 md:grid-cols-[4rem_minmax(0,1fr)_minmax(0,18rem)_3rem] md:gap-x-8 md:py-7 lg:py-8"
            >
              <span className="font-label tabular self-start pt-[0.6em] text-signal-deep md:pt-[1.1em]">{item.number}</span>
              {/* Sized to its column: the longest word ("Experiential", 5.05em) always fits. */}
              <span className="@container min-w-0">
                <span
                  className={cn(
                    'display block text-[length:min(clamp(2.1rem,6.4vw,6.75rem),calc(100cqi/5.3))] leading-[0.86] transition-[transform,color] duration-500 ease-[var(--ease-out-expo)]',
                    'group-hover:translate-x-3 group-focus-visible:translate-x-3',
                    active !== null && active !== index ? 'pointer-fine:text-carbon/30' : '',
                  )}
                >
                  {item.name}
                </span>
              </span>
              <span className="hidden text-ink-muted md:block">{item.summary}</span>
              {/* Touch: inline thumbnail. Fine pointer: arrow. */}
              <span className="relative block size-16 overflow-hidden bg-paper-3 pointer-fine:hidden md:size-20">
                <Image src={item.media.src} alt="" fill sizes="80px" className="object-cover" />
              </span>
              <span
                aria-hidden="true"
                className="hidden size-12 place-items-center justify-self-end ring-1 ring-carbon/25 ring-inset transition-colors duration-300 group-hover:bg-carbon group-hover:text-paper pointer-fine:grid"
              >
                <ArrowUpRight className="size-5" strokeWidth={1.5} />
              </span>
              <span className="col-span-3 mt-2 text-sm text-ink-muted md:hidden">{item.summary}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div
        ref={previewRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-40 hidden aspect-[4/5] w-[clamp(15rem,21vw,22rem)] pointer-fine:block"
      >
        <div
          className={cn(
            'relative h-full w-full overflow-hidden bg-graphite transition-[clip-path,opacity] duration-700 ease-[var(--ease-out-expo)]',
            active === null ? 'opacity-0 [clip-path:inset(50%_50%_50%_50%)]' : 'opacity-100 [clip-path:inset(0_0_0_0)]',
          )}
        >
          {items.map((item, index) => (
            <Image
              key={item.slug}
              src={item.media.src}
              alt=""
              fill
              sizes="22rem"
              className={cn(
                'object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)]',
                active === index ? 'scale-100 opacity-100' : 'scale-110 opacity-0',
              )}
            />
          ))}
          <span className="font-micro absolute bottom-0 left-0 bg-signal px-2 py-1 text-carbon">
            {active !== null ? items[active]?.number : ''} — {active !== null ? items[active]?.name : ''}
          </span>
        </div>
      </div>
    </div>
  )
}
