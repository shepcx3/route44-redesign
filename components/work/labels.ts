import { WORK_CATEGORIES, type Project, type WorkCategory } from '@/content/types'

export function categoryLabel(category: WorkCategory): string {
  return WORK_CATEGORIES.find((entry) => entry.value === category)?.label ?? category
}

export function projectCategoryLabel(project: Project): string {
  const primary = project.categories[0]
  return primary ? categoryLabel(primary) : ''
}
