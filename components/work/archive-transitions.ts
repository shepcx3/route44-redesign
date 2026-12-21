import type { ViewTransitionProps } from 'react'

/** Transition type added by every archive filter / layout change (see app/styles/work.css). */
export const ARCHIVE_TRANSITION_TYPE = 'work-archive'

/**
 * Per-item view transition. Only archive changes animate: page navigations,
 * refreshes and Suspense reveals resolve to `none`, so the card morph and
 * the page transition are never doubled up. React skips items outside the
 * viewport, so a long archive costs no more than what is on screen.
 */
export const ARCHIVE_ITEM_TRANSITION = {
  enter: { [ARCHIVE_TRANSITION_TYPE]: 'r44-archive-enter', default: 'none' },
  exit: { [ARCHIVE_TRANSITION_TYPE]: 'r44-archive-exit', default: 'none' },
  update: { [ARCHIVE_TRANSITION_TYPE]: 'r44-archive-move', default: 'none' },
  share: 'none',
  default: 'none',
} satisfies ViewTransitionProps
