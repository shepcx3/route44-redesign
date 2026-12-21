'use client'

import { useRef, type Ref } from 'react'

import { pad } from '@/components/work/labels'
import { cn } from '@/lib/cn'

import type { ArchiveFilterOption, ArchiveState, ArchiveView } from './archive-state'

const VIEWS: readonly { value: ArchiveView; label: string }[] = [
  { value: 'grid', label: 'Grid' },
  { value: 'list', label: 'List' },
]

/**
 * Sticky control strip: disciplines with their counts, a grid/list switch
 * and the number of projects shown. Native buttons with `aria-pressed`;
 * the discipline row scrolls sideways on small screens.
 */
export function ArchiveToolbar({
  filters,
  state,
  shown,
  total,
  onChange,
  ref,
}: {
  filters: readonly ArchiveFilterOption[]
  state: ArchiveState
  shown: number
  total: number
  onChange: (next: ArchiveState) => void
  ref?: Ref<HTMLDivElement>
}) {
  const stripRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={ref} className="r44-archive-bar sticky z-30 border-b border-carbon/15 bg-paper">
      <div className="shell flex items-stretch gap-3 sm:gap-6">
        {/* Without JavaScript the full archive is already on the page; the controls need JS, so they wait for it. */}
        <p className="font-label flex min-h-14 items-center text-ink-muted in-[.js]:hidden">
          All work — {total} projects
        </p>

        <div className="r44-filter-wrap relative -ml-[var(--page-gutter)] hidden min-w-0 flex-1 in-[.js]:flex">
          <div
            ref={stripRef}
            role="group"
            aria-label="Filter projects by discipline"
            className="r44-filter-strip no-scrollbar flex min-w-0 flex-1 overflow-x-auto overscroll-x-contain pl-[calc(var(--page-gutter)-0.75rem)]"
          >
            {filters.map((option) => {
              const active = option.value === state.filter
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...state, filter: option.value })}
                  className={cn(
                    'group/filter relative flex min-h-14 shrink-0 items-center gap-1 px-3 font-display text-[1.0625rem] font-semibold tracking-[0.04em] whitespace-nowrap uppercase transition-colors duration-300 sm:text-[1.125rem]',
                    active ? 'text-carbon' : 'text-ink-muted hocus:text-carbon',
                  )}
                >
                  <span>{option.label}</span>
                  <span
                    className={cn(
                      'font-micro tabular -mt-3 text-[0.625rem] tracking-[0.04em]',
                      active ? 'text-signal-deep' : 'text-ink-muted',
                    )}
                  >
                    <span className="sr-only">, </span>
                    {pad(option.count)}
                    <span className="sr-only"> projects</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-x-3 -bottom-px h-[3px] origin-left transition-[transform,background-color] duration-500 ease-[var(--ease-out-expo)]',
                      active
                        ? 'scale-x-100 bg-signal'
                        : 'scale-x-0 bg-carbon/25 group-hover/filter:scale-x-100 group-focus-visible/filter:scale-x-100',
                    )}
                  />
                </button>
              )
            })}
            {/* Room after the last button so it can scroll fully into view. */}
            <span aria-hidden="true" className="w-3 shrink-0" />
          </div>
          {/* Pointer shortcut for a strip that does not fit: shown only while there is more to the right
              (scroll-driven, see work.css). Keyboard and screen reader users reach every filter by Tab. */}
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => {
              const strip = stripRef.current
              strip?.scrollBy({ left: strip.clientWidth * 0.6, behavior: 'smooth' })
            }}
            className="r44-filter-more absolute inset-y-0 right-0 flex w-11 items-center justify-center border-l border-carbon/15 bg-paper text-carbon hocus:text-signal-deep"
          >
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.25">
              <path d="M1 8h13M9.5 3.5 14 8l-4.5 4.5" />
            </svg>
          </button>
        </div>

        <p aria-hidden="true" className="font-micro tabular hidden shrink-0 items-center gap-1.5 text-ink-muted min-[85rem]:in-[.js]:flex">
          <span className="text-carbon">{pad(shown)}</span>
          <span>/</span>
          <span>{pad(total)}</span>
          <span className="ml-1">shown</span>
        </p>

        <div role="group" aria-label="Layout" className="hidden shrink-0 items-center gap-1 in-[.js]:flex">
          {VIEWS.map((view) => {
            const active = view.value === state.view
            return (
              <button
                key={view.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...state, view: view.value })}
                className={cn(
                  'font-label flex min-h-11 min-w-11 items-center justify-center gap-2 px-2.5 ring-1 ring-inset transition-colors duration-300 sm:px-3',
                  active ? 'bg-carbon text-paper ring-carbon' : 'text-carbon ring-carbon/20 hocus:ring-carbon',
                )}
              >
                {view.value === 'grid' ? <GridGlyph /> : <ListGlyph />}
                <span className="sr-only sm:not-sr-only">{view.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function GridGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.25">
      <rect x="1.5" y="1.5" width="7" height="7" />
      <rect x="10.5" y="1.5" width="4" height="5" />
      <rect x="1.5" y="10.5" width="4" height="4" />
      <rect x="7.5" y="10.5" width="7" height="4" />
    </svg>
  )
}

function ListGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M1 3.5h2M5 3.5h10M1 8h2M5 8h10M1 12.5h2M5 12.5h10" />
    </svg>
  )
}
