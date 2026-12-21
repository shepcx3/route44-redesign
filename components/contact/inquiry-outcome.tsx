import { TriangleAlert } from 'lucide-react'
import type { Ref } from 'react'

import { ButtonAnchor, ButtonLink } from '@/components/ui/button'
import type { Inquiry } from '@/lib/contact/schema'
import { routes } from '@/lib/routes'

import { inquiryMailto, inquirySummaryRows } from './inquiry-text'
import type { FailureReason, SubmitFailure } from './submit'

/* -------------------------------------------------------------------------- */
/* Summary                                                                    */
/* -------------------------------------------------------------------------- */

function InquirySummary({ inquiry, title }: { inquiry: Inquiry; title: string }) {
  return (
    <section aria-labelledby="inquiry-summary-title" className="mt-12 border-t border-carbon">
      <h4 id="inquiry-summary-title" className="font-label py-4 text-ink-muted">
        {title}
      </h4>
      <dl className="grid border-t border-carbon/50">
        {inquirySummaryRows(inquiry).map((row) => (
          <div
            key={row.label}
            className="grid gap-1 border-b border-carbon/50 py-3 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] sm:gap-6"
          >
            <dt className="font-label pt-[0.2em] text-ink-muted">{row.label}</dt>
            <dd className={row.long ? 'break-words whitespace-pre-line' : 'break-words'}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* Sent (or validated in test mode)                                           */
/* -------------------------------------------------------------------------- */

export function InquirySentPanel({
  inquiry,
  message,
  mocked,
  fallbackEmail,
  headingRef,
}: {
  inquiry: Inquiry
  message: string
  /** The API validated the inquiry but did not deliver it (test mode). */
  mocked: boolean
  fallbackEmail: string
  headingRef: Ref<HTMLHeadingElement>
}) {
  const mailto = mocked ? inquiryMailto(fallbackEmail, inquiry) : null
  return (
    <div className="border-t border-carbon">
      {mocked ? <div aria-hidden="true" className="hazard h-2" /> : null}
      <div className="px-4 py-10 sm:px-8 md:py-14 lg:px-10">
        <p className="font-label flex items-center gap-3 text-signal-deep">
          <span aria-hidden="true" className={mocked ? 'size-2 bg-signal-deep' : 'size-2 rounded-full bg-signal-deep'} />
          {mocked ? 'Test mode' : 'Received'}
        </p>
        <h3
          ref={headingRef}
          tabIndex={-1}
          className="display mt-5 text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.84] tracking-[-0.015em] focus:outline-none"
        >
          {mocked ? 'Test mode' : 'Inquiry sent'}
          <span className="text-signal">.</span>
        </h3>

        {mocked ? (
          <>
            <p className="text-lede mt-6 max-w-[40rem] text-carbon">Test mode — this inquiry was validated but not sent.</p>
            <p className="mt-4 max-w-[40rem] text-ink-muted">
              This copy of the site doesn’t deliver inquiries, so nothing reached Route44. To reach the team, email
              your project details to {fallbackEmail}.
            </p>
            {mailto ? (
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonAnchor href={mailto.href} variant="outline-dark">
                  Email {fallbackEmail}
                  <span className="sr-only"> (opens your email app with these details filled in)</span>
                </ButtonAnchor>
              </div>
            ) : null}
          </>
        ) : (
          <>
            <p className="text-lede mt-6 max-w-[40rem] text-carbon">{message}</p>
            <p className="mt-4 max-w-[40rem] text-ink-muted">
              Need to add something? Email{' '}
              <a
                href={`mailto:${fallbackEmail}?subject=${encodeURIComponent(`Project inquiry — ${inquiry.company}`)}`}
                className="text-carbon underline decoration-carbon/40 underline-offset-4 hocus:decoration-signal-deep"
              >
                {fallbackEmail}
              </a>{' '}
              and mention {inquiry.company}.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={routes.work} variant="outline-dark">
                See our work
              </ButtonLink>
            </div>
          </>
        )}

        <InquirySummary inquiry={inquiry} title={mocked ? 'What you entered' : 'What you sent'} />
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Failure                                                                    */
/* -------------------------------------------------------------------------- */

const FAILURE_TITLES: Record<FailureReason, string> = {
  unavailable: 'The form is unavailable right now',
  'rate-limited': 'Please wait before sending again',
  rejected: 'We couldn’t send this inquiry',
}

/** Rendered with a new `key` per attempt, so the alert is announced again. */
export function InquiryFailurePanel({ failure, inquiry }: { failure: SubmitFailure; inquiry: Inquiry }) {
  const mailto = inquiryMailto(failure.fallbackEmail, inquiry)
  return (
    <div
      role="alert"
      className="relative mt-6 border border-carbon bg-paper p-5 before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-signal-deep sm:p-6"
    >
      <p className="font-label flex items-center gap-2.5 text-signal-deep">
        <TriangleAlert aria-hidden="true" className="size-4 shrink-0" strokeWidth={2} />
        {FAILURE_TITLES[failure.reason]}
      </p>
      <p className="mt-3 max-w-[42rem] text-carbon">{failure.message}</p>
      <div className="mt-5">
        <ButtonAnchor href={mailto.href} variant="outline-dark" className="w-full sm:w-auto">
          Email {failure.fallbackEmail}
          <span className="sr-only"> (opens your email app with your inquiry filled in)</span>
        </ButtonAnchor>
      </div>
      <p className="mt-3 max-w-[42rem] text-[0.9375rem] leading-snug text-ink-muted">
        {mailto.shortened
          ? 'Your message is long, so the email draft includes only the start of it. Everything you typed is still in the form above.'
          : 'Everything you typed is still in the form above.'}
      </p>
    </div>
  )
}
