import type { StaticImageData } from 'next/image'

import type { Media, Project } from '@/content/types'

import { pad } from './labels'

export type FigureOrientation = 'portrait' | 'square' | 'landscape' | 'wide'

/** One image of a case study, numbered and measured for art direction. */
export interface Figure {
  /** 0-based position in `project.media`. */
  index: number
  /** `01`, `02` … as printed on the page. */
  number: string
  src: StaticImageData
  alt: string
  render: boolean
  position?: string
  width: number
  height: number
  /** width / height */
  ratio: number
  orientation: FigureOrientation
}

/**
 * Below this pixel width a cover is not stretched edge to edge: the case-study
 * hero mounts it as a plate at a size the file can hold instead.
 */
export const FULL_BLEED_MIN_WIDTH = 1200

function orientationOf(ratio: number): FigureOrientation {
  if (ratio < 0.86) return 'portrait'
  if (ratio <= 1.18) return 'square'
  if (ratio <= 1.6) return 'landscape'
  return 'wide'
}

export function toFigure(media: Media, index: number): Figure {
  const { width, height } = media.src
  const ratio = width / height
  return {
    index,
    number: pad(index + 1),
    src: media.src,
    alt: media.alt,
    render: media.kind === 'render',
    position: media.position,
    width,
    height,
    ratio,
    orientation: orientationOf(ratio),
  }
}

export function projectFigures(project: Pick<Project, 'media'>): Figure[] {
  return project.media.map(toFigure)
}

export function figureKindLabel(figure: Pick<Figure, 'render'>): string {
  return figure.render ? 'Concept render' : 'Photograph'
}

/** `2 photographs · 1 concept render` */
export function figureBreakdown(figures: readonly Pick<Figure, 'render'>[]): string {
  const renders = figures.filter((figure) => figure.render).length
  const photos = figures.length - renders
  const parts: string[] = []
  if (photos > 0) parts.push(`${photos} ${photos === 1 ? 'photograph' : 'photographs'}`)
  if (renders > 0) parts.push(`${renders} ${renders === 1 ? 'concept render' : 'concept renders'}`)
  return parts.join(' · ')
}
