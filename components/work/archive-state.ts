/**
 * Archive state shared by the server page and the client browser. Kept free
 * of content imports so the client bundle only receives what the page passes
 * as props.
 */
import { WORK_CATEGORIES, type Media, type Project, type WorkCategory } from '@/content/types'

export type ArchiveFilter = 'all' | WorkCategory
export type ArchiveView = 'grid' | 'list'

export interface ArchiveState {
  filter: ArchiveFilter
  view: ArchiveView
}

export const DEFAULT_ARCHIVE_STATE: ArchiveState = { filter: 'all', view: 'grid' }

/** One project as the archive needs it: serialisable, cover image only. */
export interface ArchiveItem extends Pick<Project, 'slug' | 'client' | 'title' | 'categories'> {
  /** Position in the full archive, 1-based. Stays the same under every filter. */
  number: number
  media: readonly [Media]
  /** Number of images on the case page. */
  figures: number
}

export interface ArchiveFilterOption {
  value: ArchiveFilter
  label: string
  count: number
}

const CATEGORY_VALUES = new Set<string>(WORK_CATEGORIES.map((category) => category.value))

export function parseFilter(value: string | null | undefined): ArchiveFilter {
  return value && CATEGORY_VALUES.has(value) ? (value as WorkCategory) : 'all'
}

export function parseView(value: string | null | undefined): ArchiveView {
  return value === 'list' ? 'list' : 'grid'
}

export function filterItems(items: readonly ArchiveItem[], filter: ArchiveFilter): readonly ArchiveItem[] {
  return filter === 'all' ? items : items.filter((item) => item.categories.includes(filter))
}

/**
 * `?category=…&view=…`, defaults omitted, other parameters kept, so a filtered
 * view can be shared and the plain archive stays at `/work`.
 */
export function archiveSearch(state: ArchiveState, current: string): string {
  const params = new URLSearchParams(current)
  if (state.filter === 'all') params.delete('category')
  else params.set('category', state.filter)
  if (state.view === 'grid') params.delete('view')
  else params.set('view', state.view)
  const search = params.toString()
  return search ? `?${search}` : ''
}
