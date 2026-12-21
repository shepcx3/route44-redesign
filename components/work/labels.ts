import { WORK_CATEGORIES, type Project, type WorkCategory } from '@/content/types'

export function categoryLabel(category: WorkCategory): string {
  return WORK_CATEGORIES.find((entry) => entry.value === category)?.label ?? category
}

export function projectCategoryLabel(project: Pick<Project, 'categories'>): string {
  const primary = project.categories[0]
  return primary ? categoryLabel(primary) : ''
}

/** Every discipline of a project, in content order: `Experiential / Fabrication`. */
export function projectCategoryList(project: Pick<Project, 'categories'>, separator = ' / '): string {
  return project.categories.map(categoryLabel).join(separator)
}

/** The name shown for a project's brand; `null` clients are Route44's own builds. */
export function clientLabel(project: Pick<Project, 'client'>): string {
  return project.client ?? 'Route44 build'
}

/** Two-digit figure/index numbers: `7` → `07`. */
export function pad(value: number): string {
  return String(value).padStart(2, '0')
}
