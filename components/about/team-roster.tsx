import Image from 'next/image'

import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import { company } from '@/content/company'
import { TEAM_GROUPS, team } from '@/content/team'

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
}

/** The roster as Route44 publishes it, grouped by team. */
export function TeamRoster() {
  return (
    <section id="team" data-theme="light" aria-labelledby="team-title" className="section-y bg-paper text-carbon">
      <div className="shell">
        <div className="grid-12 items-end gap-y-8">
          <div className="col-span-12 lg:col-span-8">
            <SectionLabel index="05">Our team</SectionLabel>
            <RevealLines
              id="team-title"
              className="display mt-6 text-[clamp(3rem,8vw,8.5rem)] leading-[0.84]"
              lines={['The best place', <>in the world to work<span className="text-signal">?</span></>]}
            />
          </div>
          <p data-reveal="up" className="col-span-12 text-ink-muted lg:col-span-3 lg:col-start-10">
            {company.footerLine}
          </p>
        </div>

        <div className="mt-[clamp(3rem,6vw,5rem)] grid gap-[clamp(3rem,6vw,5rem)]">
          {TEAM_GROUPS.map((group) => {
            const members = team.filter((member) => member.team === group)
            if (members.length === 0) return null
            const id = `team-${group.toLowerCase().replace(/[^a-z]+/g, '-')}`
            return (
              <section key={group} aria-labelledby={id}>
                <div className="flex items-baseline justify-between border-t border-carbon pt-4">
                  <h3 id={id} className="font-label">
                    {group}
                  </h3>
                  <span className="font-micro tabular text-ink-muted">{String(members.length).padStart(2, '0')}</span>
                </div>
                <ul className="mt-6 grid grid-cols-2 gap-x-[var(--grid-gap)] gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                  {members.map((member) => (
                    <li key={member.name}>
                      <div className="relative aspect-[4/5] overflow-hidden bg-paper-3">
                        {member.photo ? (
                          <Image
                            src={member.photo}
                            alt={`Portrait of ${member.name}.`}
                            fill
                            placeholder="blur"
                            sizes="(min-width: 1024px) 15vw, (min-width: 768px) 23vw, (min-width: 640px) 31vw, 46vw"
                            quality={70}
                            className="object-cover grayscale transition-[filter] duration-700 hover:grayscale-0"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="display absolute inset-0 grid place-items-center text-[clamp(3rem,6vw,5rem)] text-carbon/50"
                          >
                            {initials(member.name)}
                          </span>
                        )}
                      </div>
                      <p className="mt-3 font-medium leading-tight">{member.name}</p>
                      <p className="mt-1 text-sm text-ink-muted">{member.role}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      </div>
    </section>
  )
}
