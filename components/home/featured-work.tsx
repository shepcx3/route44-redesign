import { ButtonLink } from '@/components/ui/button'
import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import { ProjectCard } from '@/components/work/project-card'
import { getFeaturedProjects, projects } from '@/content/projects'
import { cn } from '@/lib/cn'
import { routes } from '@/lib/routes'

/** Asymmetric placements on the 12-column grid (desktop). */
const LAYOUT = [
  { cell: 'md:col-span-7', aspect: 'aspect-[4/3]', sizes: '(min-width: 768px) 56vw, 100vw' },
  { cell: 'md:col-span-4 md:col-start-9 md:mt-[clamp(6rem,14vw,14rem)]', aspect: 'aspect-[3/4]', sizes: '(min-width: 768px) 32vw, 100vw' },
  { cell: 'md:col-span-5 md:col-start-2', aspect: 'aspect-square', sizes: '(min-width: 768px) 40vw, 100vw' },
  { cell: 'md:col-span-5 md:col-start-8 md:mt-[clamp(3rem,8vw,8rem)]', aspect: 'aspect-[4/3]', sizes: '(min-width: 768px) 40vw, 100vw' },
  { cell: 'md:col-span-4', aspect: 'aspect-[3/4]', sizes: '(min-width: 768px) 32vw, 100vw' },
  { cell: 'md:col-span-6 md:col-start-6 md:mt-[clamp(5rem,12vw,12rem)]', aspect: 'aspect-square', sizes: '(min-width: 768px) 48vw, 100vw' },
  { cell: 'md:col-span-6 md:col-start-2', aspect: 'aspect-[16/11]', sizes: '(min-width: 768px) 48vw, 100vw' },
  { cell: 'md:col-span-4 md:col-start-9 md:mt-[clamp(4rem,10vw,10rem)]', aspect: 'aspect-[4/5]', sizes: '(min-width: 768px) 32vw, 100vw' },
] as const

export function FeaturedWork() {
  const featured = getFeaturedProjects()
  return (
    <section data-theme="dark" aria-labelledby="work-title" className="section-y relative bg-carbon text-paper">
      <div className="shell">
        <div className="grid-12 items-end gap-y-8">
          <div className="col-span-12 lg:col-span-7">
            <SectionLabel index="02">Selected work</SectionLabel>
            <RevealLines
              id="work-title"
              className="display mt-6 text-[clamp(3.25rem,9vw,10rem)] leading-[0.84]"
              lines={['What we’ve', 'done']}
            />
          </div>
          <div className="col-span-12 lg:col-span-4 lg:col-start-9">
            <p data-reveal="up" className="text-paper/75">
              Route44 partners with leading brands and agencies to bring ambitious ideas to life. From concept to
              installation, projects are executed with efficiency and precision at every step.
            </p>
          </div>
        </div>

        <ul className="grid-12 mt-[clamp(3.5rem,8vw,7rem)] gap-y-16 md:gap-y-[clamp(4rem,8vw,7rem)]">
          {featured.map((project, index) => {
            const layout = LAYOUT[index % LAYOUT.length]!
            return (
              <li key={project.slug} className={cn('col-span-12', layout.cell)}>
                <ProjectCard project={project} index={index + 1} aspect={layout.aspect} sizes={layout.sizes} />
              </li>
            )
          })}
        </ul>

        <div className="mt-[clamp(4rem,8vw,7rem)] flex flex-col items-start justify-between gap-6 border-t border-paper/15 pt-8 sm:flex-row sm:items-center">
          <p className="font-label text-steel">
            {projects.length} projects in the archive — experiential, fabrication, print, vehicles and retail
          </p>
          <ButtonLink href={routes.work}>View all work</ButtonLink>
        </div>
      </div>
    </section>
  )
}
