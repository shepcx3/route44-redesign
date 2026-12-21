'use client'

import { useSearchParams } from 'next/navigation'
import { addTransitionType, startTransition, useRef, useState } from 'react'

import { getLenis } from '@/components/motion/smooth-scroll'
import { pad } from '@/components/work/labels'

import { ArchiveGrid } from './archive-grid'
import { ArchiveList } from './archive-list'
import {
  archiveSearch,
  filterItems,
  parseFilter,
  parseView,
  type ArchiveFilterOption,
  type ArchiveItem,
  type ArchiveState,
} from './archive-state'
import { ArchiveToolbar } from './archive-toolbar'
import { ARCHIVE_TRANSITION_TYPE } from './archive-transitions'

interface ArchiveProps {
  items: readonly ArchiveItem[]
  filters: readonly ArchiveFilterOption[]
}

/**
 * Reads `?category=` and `?view=` from the URL. Render inside <Suspense>
 * with `<ArchiveBrowser state={DEFAULT_ARCHIVE_STATE} />` as the fallback:
 * the prerendered page then carries the complete default archive (all
 * work, grid) and stays static.
 */
export function WorkArchive(props: ArchiveProps) {
  const params = useSearchParams()
  const state: ArchiveState = { filter: parseFilter(params.get('category')), view: parseView(params.get('view')) }
  return <ArchiveBrowser {...props} state={state} />
}

/**
 * The URL is the single source of truth. A change rewrites it with
 * `history.replaceState` (shareable, keeps Back clean, no server round trip;
 * Next.js syncs useSearchParams) inside a transition tagged for the item
 * view transitions.
 */
export function ArchiveBrowser({ items, filters, state }: ArchiveProps & { state: ArchiveState }) {
  // Cards reveal on scroll until the visitor filters; from then on the view transition introduces them.
  const [interacted, setInteracted] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const barRef = useRef<HTMLDivElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)

  const shown = filterItems(items, state.filter)

  const alignResults = () => {
    const results = resultsRef.current
    const bar = barRef.current
    if (!results || !bar) return
    // Scrolling up brings the site header back, so leave room for it as well as the bar.
    const header = document.querySelector('body > header')
    const offset = (header instanceof HTMLElement ? header.offsetHeight : 0) + bar.offsetHeight
    const top = results.getBoundingClientRect().top
    if (top >= offset) return
    const target = Math.max(window.scrollY + top - offset, 0)
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(target, { immediate: true, force: true })
    else window.scrollTo({ top: target, behavior: 'instant' })
  }

  const onChange = (next: ArchiveState) => {
    if (next.filter === state.filter && next.view === state.view) return
    const count = filterItems(items, next.filter).length
    const label = filters.find((option) => option.value === next.filter)?.label ?? ''
    const scope = next.filter === 'all' ? 'in all work' : `in ${label}`
    const url = `${window.location.pathname}${archiveSearch(next, window.location.search)}${window.location.hash}`
    alignResults()
    startTransition(() => {
      addTransitionType(ARCHIVE_TRANSITION_TYPE)
      setInteracted(true)
      setAnnouncement(`${count} ${count === 1 ? 'project' : 'projects'} ${scope}, shown as a ${next.view}.`)
      window.history.replaceState(null, '', url)
    })
  }

  return (
    <div>
      <ArchiveToolbar
        ref={barRef}
        filters={filters}
        state={state}
        shown={shown.length}
        total={items.length}
        onChange={onChange}
      />
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>

      <div ref={resultsRef} className="shell pt-[clamp(2.5rem,5vw,4.5rem)] pb-[var(--section-y)]">
        {shown.length === 0 ? (
          <p className="font-label border-t border-carbon py-10 text-ink-muted">No projects in this discipline yet.</p>
        ) : state.view === 'list' ? (
          <ArchiveList items={shown} />
        ) : (
          <ArchiveGrid items={shown} reveal={!interacted} />
        )}

        <div className="font-micro mt-[clamp(4rem,8vw,7rem)] flex items-center justify-between gap-6 border-t border-carbon pt-4 text-ink-muted">
          <span>End of index</span>
          <span className="tabular">
            {pad(shown.length)} / {pad(items.length)} projects
          </span>
        </div>
      </div>
    </div>
  )
}
