import { ViewTransition } from 'react'

import { PageIntro } from '@/components/ui/page-intro'
import { company } from '@/content/company'
import { headquarters, formatAddress } from '@/content/locations'
import { buildMetadata } from '@/lib/metadata'
import { DEFAULT_OG_IMAGE } from '@/lib/og/default-image'
import { routes } from '@/lib/routes'

export const metadata = buildMetadata({
  title: 'Privacy',
  description: 'How the Route44 website handles the information you send through the project inquiry form.',
  path: routes.privacy,
  image: DEFAULT_OG_IMAGE,
})

/** Update when the policy changes. */
const LAST_UPDATED = '2026-12-21'

const sections = [
  {
    title: 'What this policy covers',
    body: [
      `This policy explains how ${company.legalName} (“Route44”, “we”) handles personal information collected through this website. It does not cover other websites we link to, such as Instagram, LinkedIn or Google Maps, which have their own policies.`,
    ],
  },
  {
    title: 'Information you send us',
    body: [
      'When you submit the project inquiry form we receive what you type into it: your name, company, email address, phone number (optional), the services you are interested in, the project location, budget range, target date, your project description and any reference to a rental or project you came from.',
      'We use this information to reply to your inquiry, scope and quote the project, and keep a record of our correspondence with you. We do not sell it, and we do not add you to marketing lists unless you ask us to.',
      'If you email or call us directly, we receive the information you choose to share in that message or call.',
    ],
  },
  {
    title: 'How the form is delivered',
    body: [
      'Form submissions are sent to our team by email through a transactional email service (Resend). The website itself does not keep a database of inquiries. Our email provider and the service that hosts this website process the information on our behalf and may store or process it outside Canada, including in the United States.',
      'To protect the form from spam and abuse, the server briefly keeps a count of recent submissions per network address in memory. These counts are not linked to your name and are discarded automatically.',
    ],
  },
  {
    title: 'Cookies and analytics',
    body: [
      'This website does not use advertising or analytics cookies, and it does not track you across other websites. It stores one small value in your browser’s session storage so the opening animation plays only once per visit; it is deleted when you close the tab.',
      'Our hosting provider keeps standard server logs (such as IP address, browser type and the pages requested) to operate and secure the website.',
    ],
  },
  {
    title: 'Your choices and rights',
    body: [
      'You can ask to see the personal information we hold about you, ask us to correct it, or ask us to delete it, subject to any records we must keep by law. You can also withdraw your consent to us contacting you at any time.',
      `To make a request or ask a question about privacy, email ${company.email} or write to us at ${formatAddress(headquarters)}, Canada. If you are not satisfied with our response, you may contact the Office of the Privacy Commissioner of Canada.`,
    ],
  },
  {
    title: 'Changes',
    body: ['We will update this page if the way we handle information changes. The date below shows when it was last revised.'],
  },
] as const

export default function PrivacyPage() {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>
        <PageIntro
          breadcrumbs={[
            { name: 'Home', path: routes.home },
            { name: 'Privacy', path: routes.privacy },
          ]}
          label="Privacy policy"
          title={[<>Privacy<span className="text-signal">.</span></>]}
          lede={<p>Plain language: what we collect through this website, why, and what you can ask us to do with it.</p>}
          meta={[`Last updated ${LAST_UPDATED}`, company.legalName]}
        />
        <section data-theme="light" aria-label="Policy" className="section-y bg-paper text-carbon">
          <div className="shell grid-12 gap-y-12">
            <nav aria-label="On this page" className="col-span-12 lg:col-span-3">
              <p className="font-label text-ink-muted">On this page</p>
              <ol className="mt-4 grid gap-1 lg:sticky lg:top-28">
                {sections.map((section, index) => (
                  <li key={section.title}>
                    <a
                      href={`#policy-${index + 1}`}
                      className="inline-flex min-h-9 items-center gap-3 underline-offset-4 hover:underline"
                    >
                      <span className="font-micro tabular text-signal-deep">{String(index + 1).padStart(2, '0')}</span>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="col-span-12 max-w-[44rem] lg:col-span-8 lg:col-start-5">
              {sections.map((section, index) => (
                <section
                  key={section.title}
                  id={`policy-${index + 1}`}
                  aria-labelledby={`policy-${index + 1}-title`}
                  className="scroll-mt-28 border-t border-carbon/20 py-10 first:border-carbon first:pt-8"
                >
                  <h2 id={`policy-${index + 1}-title`} className="flex items-baseline gap-4">
                    <span className="font-label tabular text-signal-deep">{String(index + 1).padStart(2, '0')}</span>
                    <span className="display text-[clamp(1.75rem,3vw,2.5rem)] leading-none">{section.title}</span>
                  </h2>
                  <div className="mt-5 grid gap-4 text-lg leading-relaxed text-carbon/85">
                    {section.body.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </section>
      </div>
    </ViewTransition>
  )
}
