'use client'

import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/** Current year, evaluated in the visitor's browser so static pages never go stale. */
export function CurrentYear({ fallback }: { fallback: number }) {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => fallback,
  )
  return <>{year}</>
}
