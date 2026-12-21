'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react'
import { useForm, useWatch, type FieldErrors } from 'react-hook-form'

import { getLenis } from '@/components/motion/smooth-scroll'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import {
  BUDGET_OPTIONS,
  INQUIRY_FIELDS,
  INQUIRY_LIMITS,
  inquirySchema,
  normalizeMultiLine,
  SERVICE_OPTIONS,
  TIMELINE_MAX_YEARS,
  type Inquiry,
  type InquiryField,
  type InquiryFormInput,
  type InquiryRequestBody,
} from '@/lib/contact/schema'
import { routes } from '@/lib/routes'

import {
  CheckboxField,
  ChoiceGroup,
  ChoiceTile,
  describedBy,
  errorId,
  FieldError,
  fieldId,
  FormGroup,
  TextAreaField,
  TextField,
} from './inquiry-fields'
import { InquiryFailurePanel, InquirySentPanel } from './inquiry-outcome'
import { EMPTY_PREFILL, readInquiryPrefill, type InquiryPrefill } from './prefill'
import { submitInquiry, type SubmitFailure, type SubmitOutcome } from './submit'

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

/** Names used in the error summary and the screen-reader announcement. */
const FIELD_LABELS: Record<InquiryField, string> = {
  name: 'Full name',
  company: 'Company or agency',
  email: 'Email',
  phone: 'Phone',
  services: 'Services',
  location: 'Project location',
  budget: 'Budget',
  timeline: 'Target completion date',
  message: 'Project details',
  reference: 'Regarding',
  consent: 'Privacy consent',
}

/** Fields in on-screen order: the schema's display order, with the "Regarding" row at the top. */
const FIELD_ORDER: readonly InquiryField[] = ['reference', ...INQUIRY_FIELDS.filter((field) => field !== 'reference')]

const number = new Intl.NumberFormat('en-CA')

function focusTargetId(field: InquiryField): string {
  switch (field) {
    case 'services':
      return 'inquiry-services-0'
    case 'budget':
      return 'inquiry-budget-0'
    case 'reference':
      return 'inquiry-reference-toggle'
    default:
      return fieldId(field)
  }
}

function focusField(field: InquiryField) {
  document.getElementById(focusTargetId(field))?.focus()
}

function listFields(fields: readonly InquiryField[]): string {
  const names = fields.map((field) => FIELD_LABELS[field])
  if (names.length < 2) return names.join('')
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

function describeErrors(fields: readonly InquiryField[]): string {
  const count = fields.length === 1 ? '1 field needs' : `${fields.length} fields need`
  return `${count} attention: ${listFields(fields)}.`
}

/** `YYYY-MM-DD` for a local calendar day. */
function localIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

const subscribeNothing = () => () => {}

/** False in server HTML and while hydrating, true once the form can actually submit. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  )
}

/* -------------------------------------------------------------------------- */
/* Small parts                                                                */
/* -------------------------------------------------------------------------- */

function CharacterCount({ length }: { length: number }) {
  const max = INQUIRY_LIMITS.message.max
  const remaining = max - length
  const [spoken, setSpoken] = useState('')

  // Screen readers hear the count only near the limit, after a pause in typing.
  useEffect(() => {
    if (remaining > max / 10) return
    const timer = window.setTimeout(() => {
      setSpoken(
        remaining >= 0
          ? `${number.format(remaining)} characters left`
          : `${number.format(-remaining)} characters over the limit`,
      )
    }, 900)
    return () => window.clearTimeout(timer)
  }, [remaining, max])

  return (
    <>
      <span aria-hidden="true" className={cn('font-micro tabular shrink-0', remaining < 0 ? 'text-signal-deep' : 'text-ink-muted')}>
        {number.format(length)} / {number.format(max)}
      </span>
      <span className="sr-only" aria-live="polite">
        {spoken}
      </span>
    </>
  )
}

function ReferenceRow({
  reference,
  attached,
  error,
  onToggle,
}: {
  reference: string
  attached: boolean
  error?: string
  onToggle: () => void
}) {
  return (
    <div className="relative bg-paper-2 px-4 py-3 sm:px-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <span className="font-label text-ink-muted">Regarding</span>
        <span className={cn('min-w-0 grow basis-52 py-2 font-medium break-words', !attached && 'text-ink-muted')}>
          {attached ? reference : 'Nothing — reference removed'}
        </span>
        <button
          id="inquiry-reference-toggle"
          type="button"
          onClick={onToggle}
          aria-describedby={describedBy(error && errorId('reference'))}
          className="font-label -mr-2 inline-flex min-h-11 items-center px-2 underline decoration-carbon/40 underline-offset-4 transition-colors hocus:text-signal-deep hocus:decoration-signal-deep focus-visible:outline-signal-deep"
        >
          {attached ? (
            <>
              Remove<span className="sr-only"> reference</span>
            </>
          ) : (
            <>
              Undo<span className="sr-only"> and keep the reference</span>
            </>
          )}
        </button>
      </div>
      <FieldError id={errorId('reference')} message={error} />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Form                                                                       */
/* -------------------------------------------------------------------------- */

type Status =
  | { state: 'idle' }
  | { state: 'submitting' }
  | { state: 'failed'; failure: SubmitFailure; inquiry: Inquiry; attempt: number }
  | { state: 'sent'; inquiry: Inquiry; message: string; mocked: boolean }

interface InquiryFormProps {
  /** Applied once, when the form mounts. */
  prefill?: InquiryPrefill
  /** Offered whenever the form cannot deliver (the API may name a different address). */
  fallbackEmail: string
}

/**
 * Project inquiry form, laid out like a production work order.
 *
 * Validates with the shared zod schema on the client and maps the API's
 * `fieldErrors` back onto the fields. Success is shown only for an `ok: true`
 * answer; every failure keeps the visitor's input and offers the fallback
 * email, pre-filled with what they typed.
 */
export function InquiryForm({ prefill = EMPTY_PREFILL, fallbackEmail }: InquiryFormProps) {
  const hydrated = useHydrated()
  const [initial] = useState(prefill)
  const [status, setStatus] = useState<Status>({ state: 'idle' })
  const [announcement, setAnnouncement] = useState<{ id: number; text: string } | null>(null)

  const sheetRef = useRef<HTMLDivElement>(null)
  const sentHeadingRef = useRef<HTMLHeadingElement>(null)
  const honeypotRef = useRef<HTMLInputElement>(null)
  /** When the form became usable (`startedAt` for the API's time trap). Never in server HTML. */
  const startedAtRef = useRef<number | null>(null)
  const inFlightRef = useRef(false)
  const attemptRef = useRef(0)
  /** Field to focus once its error has rendered. */
  const focusRequestRef = useRef<InquiryField | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    control,
    formState: { errors, submitCount },
  } = useForm<InquiryFormInput, unknown, Inquiry>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      name: '',
      company: '',
      email: '',
      phone: '',
      services: initial.services,
      location: '',
      timeline: '',
      message: '',
      reference: initial.reference,
      consent: false,
    },
    shouldFocusError: false,
  })

  const reference = useWatch({ control, name: 'reference' }) ?? ''
  const message = useWatch({ control, name: 'message' }) ?? ''

  useEffect(() => {
    startedAtRef.current = Date.now()
    // Date limits follow the visitor's own calendar, so they are set here rather than in server HTML.
    const date = document.getElementById(fieldId('timeline'))
    if (date instanceof HTMLInputElement) {
      const today = new Date()
      date.min = localIsoDate(today)
      date.max = localIsoDate(new Date(today.getFullYear() + TIMELINE_MAX_YEARS, today.getMonth(), today.getDate()))
    }
  }, [])

  // Focus the first invalid field after its error message and aria attributes are in the DOM.
  useEffect(() => {
    const field = focusRequestRef.current
    if (!field || !errors[field]) return
    focusRequestRef.current = null
    focusField(field)
  })

  // On success, bring the confirmation into view and move focus to its heading.
  useEffect(() => {
    if (status.state !== 'sent') return
    const sheet = sheetRef.current
    const heading = sentHeadingRef.current
    if (!sheet || !heading) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(sheet, { offset: -96, immediate: reduced })
    else sheet.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' })
    heading.focus({ preventScroll: true })
  }, [status.state])

  const announce = (text: string) => setAnnouncement((previous) => ({ id: (previous?.id ?? 0) + 1, text }))

  const fail = (failure: SubmitFailure, inquiry: Inquiry) => {
    attemptRef.current += 1
    setStatus({ state: 'failed', failure, inquiry, attempt: attemptRef.current })
    announce('Your inquiry was not sent.')
  }

  const onValid = async (inquiry: Inquiry) => {
    setStatus({ state: 'submitting' })
    announce('Sending your inquiry…')
    const body: InquiryRequestBody = {
      ...inquiry,
      website: honeypotRef.current?.value ?? '',
      startedAt: startedAtRef.current ?? Date.now(),
    }

    let outcome: SubmitOutcome
    try {
      outcome = await submitInquiry(body, fallbackEmail)
    } catch {
      outcome = {
        kind: 'failed',
        reason: 'unavailable',
        message: `Something went wrong and your inquiry wasn’t sent. Please email your project details to ${fallbackEmail}.`,
        fallbackEmail,
      }
    }

    switch (outcome.kind) {
      case 'sent':
      case 'mocked':
        setStatus({ state: 'sent', inquiry, message: outcome.message, mocked: outcome.kind === 'mocked' })
        return
      case 'invalid': {
        const fields = FIELD_ORDER.filter((field) => outcome.fieldErrors[field]?.[0])
        if (fields.length === 0) {
          fail({ reason: 'rejected', message: outcome.message, fallbackEmail: outcome.fallbackEmail }, inquiry)
          return
        }
        for (const field of fields) {
          setError(field, { type: 'server', message: outcome.fieldErrors[field]?.[0] })
        }
        setStatus({ state: 'idle' })
        focusRequestRef.current = fields[0] ?? null
        announce(describeErrors(fields))
        return
      }
      case 'failed':
        fail(outcome, inquiry)
        return
    }
  }

  const onInvalid = (fieldErrors: FieldErrors<InquiryFormInput>) => {
    const fields = FIELD_ORDER.filter((field) => fieldErrors[field])
    if (fields.length === 0) return
    focusRequestRef.current = fields[0] ?? null
    announce(describeErrors(fields))
  }

  const onFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (inFlightRef.current) {
      event.preventDefault()
      return
    }
    inFlightRef.current = true
    void handleSubmit(onValid, onInvalid)(event).finally(() => {
      inFlightRef.current = false
    })
  }

  const toggleReference = () => {
    const attach = reference === ''
    setValue('reference', attach ? initial.reference : '', { shouldDirty: true, shouldValidate: Boolean(errors.reference) })
    announce(attach ? 'Reference restored.' : 'Reference removed. It won’t be included in your inquiry.')
  }

  const submitting = status.state === 'submitting'
  const invalidFields = FIELD_ORDER.filter((field) => errors[field])
  const servicesInvalid = Boolean(errors.services)
  const budgetInvalid = Boolean(errors.budget)

  return (
    <div ref={sheetRef} className="scroll-mt-[calc(var(--header-h)+1.5rem)] border border-carbon bg-paper text-carbon">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 bg-carbon px-4 py-3 text-paper sm:px-5">
        <h2 id="inquiry-title" className="font-label">
          Project inquiry
        </h2>
        <p id="inquiry-note" className="font-micro text-steel">
          {status.state === 'sent' ? (status.mocked ? 'Test mode · not sent' : 'Sent') : 'Required unless marked optional'}
        </p>
      </div>

      <p role="status" className="sr-only">
        {announcement ? <span key={announcement.id}>{announcement.text}</span> : null}
      </p>

      {status.state === 'sent' ? (
        <InquirySentPanel
          inquiry={status.inquiry}
          message={status.message}
          mocked={status.mocked}
          fallbackEmail={fallbackEmail}
          headingRef={sentHeadingRef}
        />
      ) : (
        <form
          id="inquiry-form"
          noValidate
          aria-labelledby="inquiry-title"
          aria-describedby="inquiry-note"
          aria-busy={submitting || undefined}
          onSubmit={onFormSubmit}
          className="relative"
        >
          {initial.reference ? (
            <ReferenceRow
              reference={initial.reference}
              attached={reference !== ''}
              error={errors.reference?.message}
              onToggle={toggleReference}
            />
          ) : null}

          <FormGroup id="inquiry-group-about" number="01" title="About you" className="first:border-t-0">
            <TextField
              name="name"
              label="Full name"
              autoComplete="name"
              registration={register('name')}
              error={errors.name?.message}
            />
            <TextField
              name="company"
              label="Company or agency"
              autoComplete="organization"
              registration={register('company')}
              error={errors.company?.message}
            />
            <TextField
              name="email"
              type="email"
              label="Email"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              registration={register('email')}
              error={errors.email?.message}
            />
            <TextField
              name="phone"
              type="tel"
              label="Phone"
              optional
              autoComplete="tel"
              inputMode="tel"
              registration={register('phone')}
              error={errors.phone?.message}
            />
          </FormGroup>

          <FormGroup
            id="inquiry-group-project"
            number="02"
            title="The project"
            note="Pick every service that might be involved. If you’re not sure yet, say so."
          >
            <ChoiceGroup
              name="services"
              legend="Services"
              hint="Choose all that apply."
              error={errors.services?.message}
              tilesClassName="xs:grid-cols-2 sm:grid-cols-3 xs:[&>:last-child:nth-child(odd)]:col-span-2 sm:[&>:last-child:nth-child(odd)]:col-span-1"
            >
              {SERVICE_OPTIONS.map((option, index) => (
                <ChoiceTile
                  key={option.value}
                  id={`inquiry-services-${index}`}
                  type="checkbox"
                  layout="stack"
                  label={option.label}
                  index={String(index + 1).padStart(2, '0')}
                  value={option.value}
                  defaultChecked={initial.services.includes(option.value)}
                  registration={register('services')}
                  invalid={servicesInvalid}
                  aria-describedby={describedBy(servicesInvalid && errorId('services'))}
                />
              ))}
            </ChoiceGroup>
            <TextField
              name="location"
              label="Project location"
              hint="City, region or venue. Several places is fine."
              autoComplete="off"
              registration={register('location')}
              error={errors.location?.message}
              className="sm:col-span-2"
            />
          </FormGroup>

          <FormGroup
            id="inquiry-group-timing"
            number="03"
            title="Timing & budget"
            note="A rough range helps us scope the right approach. “Not sure yet” is fine."
          >
            <ChoiceGroup
              radio
              name="budget"
              legend="Budget"
              error={errors.budget?.message}
              tilesClassName="xs:grid-cols-2 lg:grid-cols-3"
            >
              {BUDGET_OPTIONS.map((option, index) => (
                <ChoiceTile
                  key={option.value}
                  id={`inquiry-budget-${index}`}
                  type="radio"
                  label={option.label}
                  value={option.value}
                  required
                  registration={register('budget')}
                  invalid={budgetInvalid}
                  aria-describedby={describedBy(budgetInvalid && errorId('budget'))}
                />
              ))}
            </ChoiceGroup>
            <TextField
              name="timeline"
              type="date"
              label="Target completion date"
              optional
              hint="When it needs to be ready, installed or live."
              registration={register('timeline')}
              error={errors.timeline?.message}
              className="sm:col-span-2"
            />
          </FormGroup>

          <FormGroup
            id="inquiry-group-brief"
            number="04"
            title="The brief"
            note="Useful to include: what you’re making, sizes or quantities, where it ships or installs, and any key dates."
          >
            <TextAreaField
              name="message"
              label="Project details"
              hint={`At least ${INQUIRY_LIMITS.message.min} characters, up to ${number.format(INQUIRY_LIMITS.message.max)}.`}
              rows={8}
              registration={register('message')}
              error={errors.message?.message}
              aside={<CharacterCount length={normalizeMultiLine(message).length} />}
              className="sm:col-span-2"
            />
          </FormGroup>

          <FormGroup id="inquiry-group-send" number="05" title="Send">
            <CheckboxField name="consent" registration={register('consent')} error={errors.consent?.message}>
              I agree that Route44 may use these details to contact me about this inquiry, as described in the{' '}
              <a
                href={routes.privacy}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-carbon/40 underline-offset-4 hocus:decoration-signal-deep focus-visible:outline-signal-deep"
              >
                privacy policy
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              .
            </CheckboxField>

            <div className="relative bg-paper px-4 pt-5 pb-6 sm:col-span-2 sm:px-5">
              {/* Honeypot: hidden from people and assistive technology; bots that fill it are rejected. */}
              <div aria-hidden="true" className="pointer-events-none absolute top-0 -left-[100vw] size-px overflow-hidden">
                <label htmlFor="inquiry-website">Website</label>
                <input
                  ref={honeypotRef}
                  id="inquiry-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  defaultValue=""
                  data-1p-ignore=""
                  data-lpignore="true"
                  data-form-type="other"
                />
              </div>

              <Button
                type="submit"
                disabled={!hydrated}
                aria-disabled={submitting || undefined}
                icon={
                  submitting ? (
                    <LoaderCircle aria-hidden="true" className="size-5 motion-safe:animate-spin" strokeWidth={1.75} />
                  ) : undefined
                }
                className="w-full hocus:ring-1 hocus:ring-carbon hocus:ring-inset focus-visible:outline-signal-deep aria-disabled:cursor-wait sm:w-auto sm:min-w-72"
              >
                {submitting ? 'Sending…' : 'Send inquiry'}
              </Button>

              <noscript>
                <p className="mt-4 max-w-[40rem] text-[0.9375rem] text-ink-muted">
                  This form needs JavaScript to send. Please email your project details to{' '}
                  <a href={`mailto:${fallbackEmail}`} className="text-carbon underline underline-offset-4">
                    {fallbackEmail}
                  </a>
                  .
                </p>
              </noscript>

              {submitCount > 0 && invalidFields.length > 0 ? (
                <div className="mt-5">
                  <p className="font-label text-signal-deep">
                    {invalidFields.length === 1 ? '1 field needs attention' : `${invalidFields.length} fields need attention`}
                  </p>
                  <ul className="mt-1 flex flex-wrap gap-x-5">
                    {invalidFields.map((field) => (
                      <li key={field}>
                        <button
                          type="button"
                          onClick={() => focusField(field)}
                          className="inline-flex min-h-11 items-center text-[0.9375rem] underline decoration-carbon/40 underline-offset-4 hocus:decoration-signal-deep focus-visible:outline-signal-deep"
                        >
                          {FIELD_LABELS[field]}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {status.state === 'failed' ? (
                <InquiryFailurePanel key={status.attempt} failure={status.failure} inquiry={status.inquiry} />
              ) : null}
            </div>
          </FormGroup>
        </form>
      )}
    </div>
  )
}

/**
 * The form pre-filled from `?service=` and `?reference=`. `useSearchParams`
 * keeps the page static: during prerendering this suspends to the nearest
 * Suspense boundary, whose fallback is the same form without pre-fill.
 */
export function PrefilledInquiryForm(props: Omit<InquiryFormProps, 'prefill'>) {
  const searchParams = useSearchParams()
  return <InquiryForm {...props} prefill={readInquiryPrefill(searchParams)} />
}
