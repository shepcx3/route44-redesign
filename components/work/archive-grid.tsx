'use client'

import { ViewTransition } from 'react'

import { ProjectCard } from '@/components/work/project-card'
import { cn } from '@/lib/cn'

import type { ArchiveItem } from './archive-state'
import { ARCHIVE_ITEM_TRANSITION } from './archive-transitions'

/**
 * Editorial placements. Three independent cycles, so the rhythm never
 * collapses into a uniform wall whatever the filter leaves:
 * - phones: full-width and inset frames, alternating crops;
 * - tablets: a two-column stagger;
 * - desktop: a seven-card module of wide lead + dropped portrait, an
 *   indented pair, then a stepped row of three.
 * Placement follows the position in the filtered list, not the project.
 */
const PHONE = [
  { cell: '', aspect: 'aspect-[4/5]', vw: 92 },
  { cell: 'ml-[14%]', aspect: 'aspect-square', vw: 80 },
  { cell: '', aspect: 'aspect-[4/3]', vw: 92 },
  { cell: 'mr-[14%]', aspect: 'aspect-[4/5]', vw: 80 },
] as const

const TABLET = [
  { cell: 'md:col-span-6 md:col-start-1 md:mt-0', aspect: 'md:aspect-[4/5]' },
  { cell: 'md:col-span-6 md:col-start-7 md:mt-[clamp(4rem,12vw,8rem)]', aspect: 'md:aspect-square' },
] as const

const DESKTOP = [
  { cell: 'lg:col-span-7 lg:col-start-1 lg:mt-0', aspect: 'lg:aspect-[4/3]', vw: 54, stagger: 0 },
  { cell: 'lg:col-span-4 lg:col-start-9 lg:mt-[clamp(5rem,10vw,10rem)]', aspect: 'lg:aspect-[4/5]', vw: 30, stagger: 1 },
  { cell: 'lg:col-span-4 lg:col-start-2 lg:mt-0', aspect: 'lg:aspect-square', vw: 30, stagger: 0 },
  { cell: 'lg:col-span-5 lg:col-start-7 lg:mt-[clamp(3rem,6vw,6rem)]', aspect: 'lg:aspect-[5/4]', vw: 38, stagger: 1 },
  { cell: 'lg:col-span-4 lg:col-start-1 lg:mt-0', aspect: 'lg:aspect-[3/4]', vw: 30, stagger: 0 },
  { cell: 'lg:col-span-4 lg:col-start-5 lg:mt-[clamp(4rem,8vw,8rem)]', aspect: 'lg:aspect-square', vw: 30, stagger: 1 },
  { cell: 'lg:col-span-4 lg:col-start-9 lg:mt-[clamp(2rem,4vw,4rem)]', aspect: 'lg:aspect-[4/5]', vw: 30, stagger: 2 },
] as const

function placement(position: number) {
  const phone = PHONE[position % PHONE.length]!
  const tablet = TABLET[position % TABLET.length]!
  const desktop = DESKTOP[position % DESKTOP.length]!
  return {
    cell: cn('col-span-12 md:mx-0', phone.cell, tablet.cell, desktop.cell),
    aspect: cn(phone.aspect, tablet.aspect, desktop.aspect),
    sizes: `(min-width: 1024px) ${desktop.vw}vw, (min-width: 768px) 46vw, ${phone.vw}vw`,
    stagger: desktop.stagger,
  }
}

export function ArchiveGrid({ items, reveal }: { items: readonly ArchiveItem[]; reveal: boolean }) {
  return (
    <ul className="grid-12 gap-y-[clamp(3.5rem,7vw,7rem)]">
      {items.map((item, position) => {
        const slot = placement(position)
        return (
          <ViewTransition key={item.slug} {...ARCHIVE_ITEM_TRANSITION}>
            <li className={slot.cell}>
              <ProjectCard
                project={item}
                index={item.number}
                aspect={slot.aspect}
                sizes={slot.sizes}
                revealIndex={slot.stagger}
                reveal={reveal}
              />
            </li>
          </ViewTransition>
        )
      })}
    </ul>
  )
}
