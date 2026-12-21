import { getProject } from '@/content/projects'
import { services } from '@/content/services'
import type { Project, Service, ServiceSlug } from '@/content/types'

/**
 * Two art-directed display lines for a service name: split after “&” when
 * there is one (“Design &” / “Engineering”), otherwise at the first space.
 */
export function serviceNameLines(name: string): readonly string[] {
  const amp = name.indexOf(' & ')
  if (amp > 0) return [name.slice(0, amp + 2), name.slice(amp + 3)]
  const space = name.indexOf(' ')
  if (space > 0) return [name.slice(0, space), name.slice(space + 1)]
  return [name]
}

/**
 * Where each discipline sits in the six-stage production sequence
 * (content/process.ts). Read straight from the service's own capability list:
 * e.g. Design & Engineering lists “Creative concept & ideation” (stage 01) and
 * “Renderings, CAD & engineer drawings” (stage 02). Experiential activations
 * are the full-service offer, so they span every stage.
 */
export const SERVICE_STAGES: Readonly<Record<Exclude<ServiceSlug, 'rentals'>, readonly string[]>> = {
  'design-engineering': ['01', '02'],
  'print-production': ['03'],
  'custom-fabrication': ['03'],
  'experiential-activations': ['01', '02', '03', '04', '05', '06'],
  'vehicles-mobile-tours': ['03', '04'],
  'installation-logistics': ['04', '05'],
  'packaging-displays': ['03'],
}

export function stagesFor(slug: ServiceSlug): readonly string[] {
  return slug === 'rentals' ? [] : SERVICE_STAGES[slug]
}

/** Related projects that exist in content/projects.ts, in the order the service lists them. */
export function relatedProjects(service: Service): Project[] {
  return service.relatedProjects
    .map((slug) => getProject(slug))
    .filter((project): project is Project => Boolean(project?.media[0]))
}

/** Previous and next service in index order (wrapping), Rentals included. */
export function adjacentServices(service: Service): { previous: Service; next: Service } {
  const index = services.findIndex((candidate) => candidate.slug === service.slug)
  const count = services.length
  const previous = services[(index - 1 + count) % count]
  const next = services[(index + 1) % count]
  if (!previous || !next) throw new Error('Service list is empty.')
  return { previous, next }
}

export const SERVICE_COUNT = String(services.length).padStart(2, '0')
