'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useRef, useState, ViewTransition } from 'react'

import { RenderTag } from '@/components/ui/media-frame'
import { clientLabel, pad, projectCategoryList } from '@/components/work/labels'
import { cn } from '@/lib/cn'
import { routes } from '@/lib/routes'

import type { ArchiveItem } from './archive-state'
import { ARCHIVE_ITEM_TRANSITION } from './archive-transitions'

const ROW =
  'grid grid-cols-[2.25rem_minmax(0,1fr)_auto] gap-x-4 sm:grid-cols-[3rem_minmax(0,1fr)_auto] lg:grid-cols-[3.5rem_minmax(0,11rem)_minmax(0,1fr)_minmax(0,15rem)_3.5rem_2.75rem] lg:gap-x-6 xl:grid-cols-[3.5rem_minmax(0,14rem)_minmax(0,1fr)_minmax(0,17rem)_4rem_2.75rem]'

/**
 * The archive as a technical index. Fine pointers get a preview that trails
 * the cursor (and anchors beside the row on keyboard focus); touch screens
 * get an inline thumbnail on every row instead, so nothing depends on hover.
 */
export function ArchiveList({ items }: { items: readonly ArchiveItem[] }) {
  const [active, setActive] = useState<string | null>(null)
  // Preview images mount the first time a row is hovered, not all 47 up front.
  const [mounted, setMounted] = useState<readonly string[]>([])
  const previewRef = useRef<HTMLDivElement>(null)
  const target = useRef({ x: 0, y: 0 })
  const current = useRef({ x: 0, y: 0 })
  const frame = useRef(0)
  const enabled = useRef(false)

  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => {
      enabled.current = query.matches
    }
    update()
    query.addEventListener('change', update)
    return () => {
      query.removeEventListener('change', update)
      cancelAnimationFrame(frame.current)
    }
  }, [])

  const tick = () => {
    const el = previewRef.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ease = reduce ? 1 : 0.17
    current.current.x += (target.current.x - current.current.x) * ease
    current.current.y += (target.current.y - current.current.y) * ease
    el.style.transform = `translate3d(${current.current.x.toFixed(1)}px, ${current.current.y.toFixed(1)}px, 0)`
    const moving =
      Math.abs(target.current.x - current.current.x) > 0.3 || Math.abs(target.current.y - current.current.y) > 0.3
    frame.current = moving ? requestAnimationFrame(tick) : 0
  }

  const moveTo = (x: number, y: number, jump: boolean) => {
    target.current = { x, y }
    if (jump) current.current = { x, y }
    if (!frame.current) frame.current = requestAnimationFrame(tick)
  }

  const activate = (slug: string) => {
    setActive(slug)
    if (enabled.current) setMounted((list) => (list.includes(slug) ? list : [...list, slug]))
  }

  const onPointerMove = (event: React.PointerEvent) => {
    if (!enabled.current || event.pointerType !== 'mouse') return
    const el = previewRef.current
    if (!el) return
    // Keep the preview clear of the cursor and inside the viewport.
    const width = el.offsetWidth
    const height = el.offsetHeight
    const x = Math.min(event.clientX + 32, window.innerWidth - width - 16)
    const y = Math.min(Math.max(event.clientY - height * 0.5, 16), window.innerHeight - height - 16)
    moveTo(x, y, active === null)
  }

  const onFocusRow = (slug: string, row: HTMLElement) => {
    activate(slug)
    const el = previewRef.current
    if (!el || !enabled.current) return
    const rect = row.getBoundingClientRect()
    const x = Math.max(rect.right - el.offsetWidth - 96, rect.left)
    const y = Math.min(Math.max(rect.top + rect.height / 2 - el.offsetHeight / 2, 16), window.innerHeight - el.offsetHeight - 16)
    moveTo(x, y, true)
  }

  const activeItem = active ? items.find((item) => item.slug === active) : undefined
  const previews = mounted.map((slug) => items.find((item) => item.slug === slug)).filter((item) => item !== undefined)

  return (
    <div className="relative" onPointerMove={onPointerMove} onPointerLeave={() => setActive(null)}>
      <div aria-hidden="true" className={cn(ROW, 'font-micro hidden border-b border-carbon pb-3 text-ink-muted lg:grid')}>
        <span>No.</span>
        <span>Client</span>
        <span>Project</span>
        <span>Discipline</span>
        <span>Fig.</span>
        <span />
      </div>

      <ol className="border-t border-carbon lg:border-t-0">
        {items.map((item) => {
          const cover = item.media[0]
          const dimmed = active !== null && active !== item.slug
          return (
            <ViewTransition key={item.slug} {...ARCHIVE_ITEM_TRANSITION}>
              <li className="border-b border-carbon/15">
                <Link
                  href={routes.project(item.slug)}
                  transitionTypes={['nav-forward']}
                  onPointerEnter={() => activate(item.slug)}
                  onFocus={(event) => onFocusRow(item.slug, event.currentTarget)}
                  onBlur={() => setActive(null)}
                  className={cn(ROW, 'group relative items-start py-4 sm:py-5 lg:items-center lg:py-[1.125rem]')}
                >
                  <span className="font-label tabular pt-[0.2rem] text-signal-deep lg:pt-0">{pad(item.number)}</span>

                  {/* Phones: a stacked block. Desktop: `contents`, so each line becomes a column. */}
                  <span
                    className={cn(
                      'flex min-w-0 flex-col gap-1.5 transition-opacity duration-500 lg:contents',
                      dimmed && 'pointer-fine:opacity-35',
                    )}
                  >
                    <span className={cn('font-label truncate text-ink-muted lg:transition-opacity lg:duration-500', dimmed && 'lg:pointer-fine:opacity-35')}>
                      {clientLabel(item)}
                    </span>
                    <span
                      className={cn(
                        'display text-[clamp(1.5rem,3.1vw,2.75rem)] leading-[0.92] transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)]',
                        'group-hover:translate-x-2 group-focus-visible:translate-x-2',
                        dimmed && 'lg:pointer-fine:opacity-35',
                      )}
                    >
                      {item.title}
                    </span>
                    <span className={cn('font-micro text-ink-muted lg:transition-opacity lg:duration-500', dimmed && 'lg:pointer-fine:opacity-35')}>
                      {projectCategoryList(item)}
                    </span>
                  </span>

                  <span className="font-micro tabular hidden text-ink-muted lg:block">
                    {pad(item.figures)}
                    <span className="sr-only">{item.figures === 1 ? ' figure' : ' figures'}</span>
                  </span>

                  {/* Touch: thumbnail. Fine pointer: arrow plate. */}
                  <span className="relative block size-16 shrink-0 overflow-hidden bg-paper-3 pointer-fine:hidden sm:size-20">
                    <Image
                      src={cover.src}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                      style={cover.position ? { objectPosition: cover.position } : undefined}
                    />
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden size-11 place-items-center self-center justify-self-end ring-1 ring-carbon/20 ring-inset transition-colors duration-300 group-hover:bg-carbon group-hover:text-paper group-focus-visible:bg-carbon group-focus-visible:text-paper pointer-fine:grid"
                  >
                    <ArrowUpRight className="size-5" strokeWidth={1.5} />
                  </span>
                </Link>
              </li>
            </ViewTransition>
          )
        })}
      </ol>

      <div
        ref={previewRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-40 hidden w-[clamp(14rem,19vw,21rem)] pointer-fine:block"
      >
        <div
          className={cn(
            'relative aspect-[4/5] overflow-hidden bg-graphite transition-[clip-path,opacity] duration-700 ease-[var(--ease-out-expo)]',
            activeItem ? 'opacity-100 [clip-path:inset(0_0_0_0)]' : 'opacity-0 [clip-path:inset(50%_50%_50%_50%)]',
          )}
        >
          {previews.map((item) => (
            <Image
              key={item.slug}
              src={item.media[0].src}
              alt=""
              fill
              sizes="(min-width: 1024px) 21rem, 14rem"
              quality={70}
              className={cn(
                'object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)]',
                active === item.slug ? 'scale-100 opacity-100' : 'scale-110 opacity-0',
              )}
              style={item.media[0].position ? { objectPosition: item.media[0].position } : undefined}
            />
          ))}
          {activeItem?.media[0].kind === 'render' ? <RenderTag /> : null}
          <span className="font-micro absolute bottom-0 left-0 max-w-full truncate bg-signal px-2 py-1 text-carbon">
            {activeItem ? `No. ${pad(activeItem.number)} — ${clientLabel(activeItem)}` : ''}
          </span>
        </div>
      </div>
    </div>
  )
}
