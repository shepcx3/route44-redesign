'use client'

import {
  addTransitionType,
  startTransition,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  ViewTransition,
  type CSSProperties,
  type ReactNode,
  type ViewTransitionProps,
} from 'react'

import { getLenis } from '@/components/motion/smooth-scroll'
import { cn } from '@/lib/cn'

/** One category of the catalogue, rendered on the server. */
export interface RentalGroup {
  value: string
  label: string
  header: ReactNode
  items: readonly { slug: string; wide: boolean; node: ReactNode }[]
}

type Filter = 'all' | (string & {})

/** Transition type added by every filter change (see app/styles/rentals.css). */
const FILTER_TRANSITION = 'rentals-filter'

/**
 * Only filter changes animate: navigations and the hydration pass resolve
 * to `none`. React skips items outside the viewport.
 */
const ITEM_TRANSITION = {
  enter: { [FILTER_TRANSITION]: 'r44-rental-enter', default: 'none' },
  exit: { [FILTER_TRANSITION]: 'r44-rental-exit', default: 'none' },
  update: { [FILTER_TRANSITION]: 'r44-rental-move', default: 'none' },
  share: 'none',
  default: 'none',
} satisfies ViewTransitionProps

const pad = (value: number) => String(value).padStart(2, '0')

function subscribeToHistory(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  return () => window.removeEventListener('popstate', onChange)
}
const subscribeToNothing = () => () => {}

/**
 * `?category=` from the address bar. A hash naming an asset in another
 * category wins over the filter, so /rentals?category=…#<slug> always
 * shows the asset it points at.
 */
function readFilter(groups: readonly RentalGroup[]): Filter {
  const category = new URLSearchParams(window.location.search).get('category')
  const group = groups.find((option) => option.value === category)
  if (!group) return 'all'
  const hash = decodeURIComponent(window.location.hash.slice(1))
  const elsewhere = groups.some((option) => option !== group && option.items.some((item) => item.slug === hash))
  return elsewhere ? 'all' : group.value
}

/**
 * Runs while the server HTML is parsed, before the list: marks <html> with a
 * valid `?category=` so rentals.css hides the other categories until React
 * takes over. No flash of the full list, no layout shift.
 */
function bootScript(values: readonly string[]) {
  return `(function(){try{var c=new URLSearchParams(location.search).get('category');if(${JSON.stringify(values)}.indexOf(c)>-1)document.documentElement.setAttribute('data-rental-filter',c)}catch(e){}})();`
}

/**
 * Category filter for the rentals catalogue. The server renders the
 * complete list (the default, and what crawlers and no-JS visitors get);
 * `?category=` narrows it and is kept in sync with `history.replaceState`,
 * so a filtered view can be shared without adding history entries or
 * making the page dynamic. Changes run in a transition, so the listings
 * glide to their new places (view transitions, off for reduced motion).
 */
export function RentalsFilter({ groups, total }: { groups: readonly RentalGroup[]; total: number }) {
  const fromUrl = useSyncExternalStore(
    subscribeToHistory,
    () => readFilter(groups),
    () => 'all',
  )
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  )
  const [picked, setPicked] = useState<Filter | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const barRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const active = picked ?? fromUrl
  const visible = groups.filter((group) => active === 'all' || group.value === active)
  const shown = visible.reduce((sum, group) => sum + group.items.length, 0)

  // From here React renders the filtered list itself; the boot script's marker can go.
  useEffect(() => {
    if (hydrated) document.documentElement.removeAttribute('data-rental-filter')
  }, [hydrated])

  // On narrow screens the strip scrolls sideways: keep the pressed category fully in view,
  // so a shared ?category= link (or a half-visible button) shows which filter is on.
  useEffect(() => {
    const strip = stripRef.current
    const button = strip?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!hydrated || !strip || !button) return
    const gutter = parseFloat(getComputedStyle(strip).paddingLeft) || 0
    const box = strip.getBoundingClientRect()
    const { left, right } = button.getBoundingClientRect()
    const delta =
      left < box.left + gutter ? left - box.left - gutter : right > box.right - gutter ? right - box.right + gutter : 0
    if (delta === 0) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    strip.scrollBy({ left: delta, behavior: reduce ? 'instant' : 'smooth' })
  }, [active, hydrated])

  /** Keep the list's first row under the bar when the change shortens the page above the viewport. */
  const alignList = () => {
    const list = listRef.current
    const bar = barRef.current
    if (!list || !bar) return
    const header = document.querySelector('body > header')
    const offset = (header instanceof HTMLElement ? header.offsetHeight : 0) + bar.offsetHeight
    const top = list.getBoundingClientRect().top
    if (top >= offset) return
    const target = Math.max(window.scrollY + top - offset, 0)
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(target, { immediate: true, force: true })
    else window.scrollTo({ top: target, behavior: 'instant' })
  }

  const choose = (next: Filter) => {
    if (next === active) return
    const group = groups.find((option) => option.value === next)
    const count = group ? group.items.length : total
    const url = new URL(window.location.href)
    if (group) url.searchParams.set('category', group.value)
    else url.searchParams.delete('category')
    alignList()
    startTransition(() => {
      addTransitionType(FILTER_TRANSITION)
      setPicked(next)
      setAnnouncement(`Showing ${count} ${count === 1 ? 'listing' : 'listings'}${group ? ` in ${group.label}` : ''}.`)
      window.history.replaceState(null, '', `${url.pathname}${url.search}`)
    })
  }

  const options = [
    { value: 'all', label: 'All', count: total },
    ...groups.map((group) => ({ value: group.value, label: group.label, count: group.items.length })),
  ]

  return (
    <div>
      {hydrated ? null : (
        <script dangerouslySetInnerHTML={{ __html: bootScript(groups.map((group) => group.value)) }} />
      )}

      <div ref={barRef} className="r44-rental-bar sticky z-30 border-y border-carbon/15 bg-paper">
        <div className="shell flex items-stretch gap-6">
          {/* Without JavaScript the full catalogue is on the page and the filter cannot run, so it waits for JS. */}
          <p className="font-label flex min-h-14 items-center text-ink-muted in-[.js]:hidden">
            All rentals — {pad(total)} listings
          </p>
          <div
            ref={stripRef}
            role="group"
            aria-label="Filter rentals by category"
            className="no-scrollbar relative -ml-[var(--page-gutter)] hidden min-w-0 flex-1 overflow-x-auto overscroll-x-contain pl-[var(--page-gutter)] in-[.js]:flex"
          >
            {options.map((option) => {
              const pressed = option.value === active
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={pressed}
                  data-filter={option.value}
                  onClick={() => choose(option.value)}
                  className="r44-filter-btn group/filter flex min-h-14 shrink-0 items-center gap-2 border-r border-carbon/15 px-4 font-display text-[1.0625rem] font-semibold tracking-[0.04em] whitespace-nowrap uppercase transition-colors duration-300 first:border-l hocus:bg-paper-2 sm:px-5"
                >
                  <span>{option.label}</span>
                  <span className="r44-filter-count font-micro tabular -mt-3 text-[0.625rem] text-ink-muted">
                    <span className="sr-only">, </span>
                    {pad(option.count)}
                    <span className="sr-only"> {option.count === 1 ? 'listing' : 'listings'}</span>
                  </span>
                </button>
              )
            })}
            {/* Room after the last button so it scrolls fully into view. */}
            <span aria-hidden="true" className="w-[var(--page-gutter)] shrink-0" />
          </div>
          <p
            aria-hidden="true"
            className="font-micro tabular hidden shrink-0 items-center gap-1.5 text-ink-muted xl:in-[.js]:flex"
          >
            <span className="text-carbon">{pad(shown)}</span>
            <span>/</span>
            <span>{pad(total)}</span>
            <span className="ml-1">shown</span>
          </p>
        </div>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>

      {/* Spacing sits below each category (not between them), so the page looks the same whether
          the boot script hides categories with CSS or React leaves them out. */}
      <div ref={listRef} className="shell pt-[clamp(3rem,6vw,5rem)]">
        {visible.map((group) => (
          <section
            key={group.value}
            data-rental-category={group.value}
            aria-labelledby={`rentals-${group.value}`}
            className="pb-[clamp(5rem,10vw,9rem)]"
          >
            <ViewTransition {...ITEM_TRANSITION}>
              <div>{group.header}</div>
            </ViewTransition>
            <ul className="mt-[clamp(2rem,4vw,3rem)] grid grid-cols-1 gap-x-[var(--grid-gap)] gap-y-[clamp(3.5rem,6vw,5rem)] sm:grid-cols-2 lg:grid-cols-3 3xl:grid-cols-4">
              {group.items.map((item, index) => (
                <ViewTransition key={item.slug} {...ITEM_TRANSITION}>
                  <li
                    data-reveal={picked === null ? 'up' : undefined}
                    style={{ '--i': index % 3 } as CSSProperties}
                    className={cn(item.wide && 'lg:col-span-2')}
                  >
                    {item.node}
                  </li>
                </ViewTransition>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
