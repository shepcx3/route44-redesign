/**
 * Server-side: turns /content into the lightweight props the archive needs.
 * Import from server components only (it pulls in every project).
 */
import 'server-only'

import { getProjectsByCategory, projects } from '@/content/projects'
import { WORK_CATEGORIES, type Project } from '@/content/types'

import type { ArchiveFilterOption, ArchiveItem } from './archive-state'

export function getArchiveItems(): ArchiveItem[] {
  return projects.map((project, index) => {
    const cover = project.media[0]
    if (!cover) throw new Error(`Project "${project.slug}" has no cover image.`)
    return {
      slug: project.slug,
      client: project.client,
      title: project.title,
      categories: project.categories,
      number: index + 1,
      media: [cover],
      figures: project.media.length,
    }
  })
}

/** "All work" plus every discipline, each with its real count (a project can sit in several). */
export function getArchiveFilters(): ArchiveFilterOption[] {
  return [
    { value: 'all', label: 'All work', count: projects.length },
    ...WORK_CATEGORIES.map((category) => ({
      value: category.value,
      label: category.label,
      count: getProjectsByCategory(category.value).length,
    })),
  ]
}

/** Totals for the page intro: every figure here is counted from /content. */
export function getArchiveTotals() {
  const figures = projects.reduce((sum, project) => sum + project.media.length, 0)
  const renders = projects.reduce(
    (sum, project) => sum + project.media.filter((media) => media.kind === 'render').length,
    0,
  )
  return { projects: projects.length, figures, renders, disciplines: WORK_CATEGORIES.length }
}

/** 1-based archive number of a project (its position in /content). */
export function archiveNumber(project: Pick<Project, 'slug'>): number {
  return projects.findIndex((candidate) => candidate.slug === project.slug) + 1
}
