import { notFound } from 'next/navigation'
import { ViewTransition } from 'react'

import { FinalCta } from '@/components/sections/final-cta'
import { JsonLd } from '@/components/seo/json-ld'
import { archiveNumber } from '@/components/work/archive-data'
import { categoryLabel } from '@/components/work/labels'
import { ProjectBrief } from '@/components/work/project-brief'
import { projectFigures } from '@/components/work/project-figures'
import { ProjectGallery } from '@/components/work/project-gallery'
import { ProjectHero } from '@/components/work/project-hero'
import { ProjectLightbox } from '@/components/work/project-lightbox'
import { ProjectNext } from '@/components/work/project-next'
import { ProjectRelated } from '@/components/work/project-related'
import { getNextProject, getProject, getRelatedProjects, projectLabel, projects } from '@/content/projects'
import type { Project } from '@/content/types'
import { buildMetadata } from '@/lib/metadata'
import { routes } from '@/lib/routes'
import { projectDisplayName, projectSchema } from '@/lib/schema'

export const dynamicParams = false

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

/** The caption is the only narrative the archive holds; the disciplines make it unambiguous in results. */
function projectDescription(project: Project): string {
  const disciplines = project.categories.map((category) => categoryLabel(category).toLowerCase()).join(', ')
  const full = `${project.caption} Route44 project — ${disciplines}.`
  return full.length <= 180 ? full : project.caption
}

export async function generateMetadata({ params }: PageProps<'/work/[slug]'>) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}
  // No `image`: app/work/[slug]/opengraph-image.tsx supplies the card.
  return buildMetadata({
    title: projectDisplayName(project),
    description: projectDescription(project),
    path: routes.project(project.slug),
  })
}

export default async function ProjectPage({ params }: PageProps<'/work/[slug]'>) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()

  const name = projectDisplayName(project)
  const figures = projectFigures(project)
  const cover = figures[0]
  if (!cover) notFound()

  const total = projects.length
  const next = getNextProject(project)
  // The next project's cover carries its view-transition name below, so it must not appear twice.
  const related = getRelatedProjects(project, 4)
    .filter((candidate) => candidate.slug !== next.slug)
    .slice(0, 3)
  const numbers = Object.fromEntries(related.map((candidate) => [candidate.slug, archiveNumber(candidate)]))

  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>
        <JsonLd data={projectSchema(project)} />

        <ProjectLightbox
          title={name}
          figures={figures.map(({ number, src, alt, render }) => ({ number, src, alt, render }))}
        >
          <ProjectHero
            project={project}
            cover={cover}
            number={archiveNumber(project)}
            total={total}
            crumbs={[
              { name: 'Home', path: routes.home },
              { name: 'Work', path: routes.work },
              { name, path: routes.project(project.slug) },
            ]}
          />
          <ProjectBrief project={project} figures={figures} />
          <ProjectGallery figures={figures} />
        </ProjectLightbox>

        <ProjectRelated projects={related} numbers={numbers} />
        <ProjectNext project={next} number={archiveNumber(next)} total={total} />

        <FinalCta
          index="05"
          label="Start a similar project"
          lines={['Want one', 'like this?']}
          body="Tell us what you’re building, where it needs to be and when. This project comes along with your inquiry as a reference."
          primary={{
            label: 'Start a similar project',
            href: routes.inquiry({ reference: `Similar to: ${projectLabel(project)}` }),
          }}
        />
      </div>
    </ViewTransition>
  )
}
