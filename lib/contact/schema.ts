/**
 * Project-inquiry schema — the single source of truth for the contact form.
 *
 * Shared by the browser (react-hook-form via `@hookform/resolvers/zod`) and the
 * `/api/contact` route handler, so client and server validate identically.
 * Keep this module free of server-only imports: it ships to the browser.
 *
 * Text fields are normalised while parsing (whitespace collapsed, control
 * characters removed, trimmed), so the values handed to `onSubmit` and to the
 * email template are already clean.
 */
import { z } from 'zod'

// No JIT: zod otherwise probes `new Function()` once, and although the
// probe is caught, the site's Content-Security-Policy (no 'unsafe-eval')
// still reports it as a violation in the browser. Validation is unchanged.
z.config({ jitless: true })

/* -------------------------------------------------------------------------- */
/* Options                                                                    */
/* -------------------------------------------------------------------------- */

export const SERVICE_OPTIONS = [
  { value: 'design-engineering', label: 'Design & Engineering' },
  { value: 'print-production', label: 'Print Production' },
  { value: 'custom-fabrication', label: 'Custom Fabrication' },
  { value: 'experiential-activations', label: 'Experiential Activations' },
  { value: 'vehicles-mobile-tours', label: 'Vehicles & Mobile Tours' },
  { value: 'installation-logistics', label: 'Installation & Logistics' },
  { value: 'packaging-displays', label: 'Packaging & Displays' },
  { value: 'rentals', label: 'Rentals' },
  { value: 'not-sure', label: 'Not sure yet' },
] as const satisfies readonly { value: string; label: string }[]

export const BUDGET_OPTIONS = [
  { value: 'under-25k', label: 'Under $25K' },
  { value: '25-50k', label: '$25K–$50K' },
  { value: '50-100k', label: '$50K–$100K' },
  { value: '100-250k', label: '$100K–$250K' },
  { value: '250k-plus', label: '$250K+' },
  { value: 'undecided', label: 'Not sure yet' },
] as const satisfies readonly { value: string; label: string }[]

export type ServiceValue = (typeof SERVICE_OPTIONS)[number]['value']
export type BudgetValue = (typeof BUDGET_OPTIONS)[number]['value']

const SERVICE_VALUES = SERVICE_OPTIONS.map((option) => option.value)
const BUDGET_VALUES = BUDGET_OPTIONS.map((option) => option.value)

export function serviceLabel(value: ServiceValue): string {
  return SERVICE_OPTIONS.find((option) => option.value === value)?.label ?? value
}

export function budgetLabel(value: BudgetValue): string {
  return BUDGET_OPTIONS.find((option) => option.value === value)?.label ?? value
}

/** Length limits, exported so the UI can set `maxLength` and character counters. */
export const INQUIRY_LIMITS = {
  name: { min: 2, max: 120 },
  company: { min: 1, max: 160 },
  email: { max: 254 },
  phone: { min: 7, max: 25 },
  location: { min: 2, max: 160 },
  message: { min: 20, max: 5000 },
  reference: { max: 200 },
} as const

/** How far ahead a target date may be. */
export const TIMELINE_MAX_YEARS = 5

/* -------------------------------------------------------------------------- */
/* Normalisation helpers                                                      */
/* -------------------------------------------------------------------------- */

/** Collapses whitespace and control characters (incl. pasted line breaks) to single spaces, then trims. */
export function normalizeSingleLine(value: string): string {
  return value.replace(/[\p{Cc}\s]+/gu, ' ').trim()
}

/** Normalises line endings, removes control characters other than tab/newline, then trims. */
export function normalizeMultiLine(value: string): string {
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/(?![\t\n])\p{Cc}/gu, '')
    .trim()
}

/* -------------------------------------------------------------------------- */
/* Date helpers (timeline)                                                    */
/* -------------------------------------------------------------------------- */

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/
const HOUR_MS = 60 * 60 * 1000

/**
 * Parses `YYYY-MM-DD` as a calendar day and returns its UTC-midnight timestamp,
 * or `null` when the string is not a real date (e.g. `2027-02-30`).
 */
export function parseIsoDate(value: string): number | null {
  const match = ISO_DATE_PATTERN.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const time = Date.UTC(year, month - 1, day)
  const date = new Date(time)
  const isRealDay =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  return isRealDay ? time : null
}

/** Formats a timestamp as `YYYY-MM-DD` (UTC calendar day). */
export function toIsoDate(time: number): string {
  return new Date(time).toISOString().slice(0, 10)
}

/**
 * Earliest acceptable target date, as a UTC-midnight timestamp.
 *
 * "Today" depends on the visitor's time zone, and the server cannot know it.
 * To never reject a date that is still "today" for the visitor, we compare
 * against the earliest calendar day currently in effect anywhere (UTC−12).
 * Comparisons are made between calendar days, never between local times.
 */
export function earliestTimelineDay(now: number = Date.now()): number {
  const earliest = new Date(now - 12 * HOUR_MS)
  return Date.UTC(earliest.getUTCFullYear(), earliest.getUTCMonth(), earliest.getUTCDate())
}

function latestTimelineDay(now: number): number {
  const latest = new Date(now + 14 * HOUR_MS) // latest calendar day in effect anywhere (UTC+14)
  return Date.UTC(latest.getUTCFullYear() + TIMELINE_MAX_YEARS, latest.getUTCMonth(), latest.getUTCDate())
}

function timelineProblem(value: string, now: number): string | null {
  if (value === '') return null
  const day = parseIsoDate(value)
  if (day === null) return 'Please enter a valid date.'
  if (day < earliestTimelineDay(now)) return "Please choose a date that's today or later."
  if (day > latestTimelineDay(now)) {
    return `Please choose a date within the next ${TIMELINE_MAX_YEARS} years.`
  }
  return null
}

/* -------------------------------------------------------------------------- */
/* Field schemas                                                              */
/* -------------------------------------------------------------------------- */

interface TextRules {
  min: number
  max: number
  /** Shown when the field is missing or empty. */
  required: string
  /** Shown when the field is non-empty but shorter than `min`. Defaults to `required`. */
  tooShort?: string
  tooLong: string
}

/** Required text field that reports exactly one friendly message per problem. */
function requiredText(rules: TextRules, normalize: (value: string) => string = normalizeSingleLine) {
  return z
    .string({ error: rules.required })
    .overwrite(normalize)
    .superRefine((value, ctx) => {
      if (value.length === 0) ctx.addIssue(rules.required)
      else if (value.length < rules.min) ctx.addIssue(rules.tooShort ?? rules.required)
      else if (value.length > rules.max) ctx.addIssue(rules.tooLong)
    })
}

const PHONE_CHARACTERS = /^[0-9 +().-]+$/

function phoneProblem(value: string): string | null {
  if (value === '') return null
  if (!PHONE_CHARACTERS.test(value)) {
    return 'Please use digits, spaces and + ( ) - . only. You can add an extension in your message.'
  }
  const digits = value.replace(/\D/g, '').length
  if (value.length < INQUIRY_LIMITS.phone.min || digits < 7) {
    return 'That phone number looks too short. Please include the area code.'
  }
  if (value.length > INQUIRY_LIMITS.phone.max) {
    return `That phone number looks too long. Please keep it to ${INQUIRY_LIMITS.phone.max} characters.`
  }
  return null
}

const EMAIL_REQUIRED = 'Please enter your email address.'

const emailField = z
  .string({ error: EMAIL_REQUIRED })
  .trim()
  .pipe(
    z
      .email({
        error: (issue) => (issue.input === '' ? EMAIL_REQUIRED : 'Please enter a valid email address.'),
      })
      .max(INQUIRY_LIMITS.email.max, {
        error: `Please use an email address of ${INQUIRY_LIMITS.email.max} characters or fewer.`,
      }),
  )

const phoneField = z
  .string({ error: 'Please enter a valid phone number.' })
  .overwrite(normalizeSingleLine)
  .superRefine((value, ctx) => {
    const problem = phoneProblem(value)
    if (problem) ctx.addIssue(problem)
  })
  .optional()

const SERVICES_REQUIRED = 'Please choose at least one service.'

const servicesField = z
  .array(z.enum(SERVICE_VALUES, { error: 'Please choose services from the list.' }), {
    error: SERVICES_REQUIRED,
  })
  .overwrite((values) => Array.from(new Set(values)))
  .min(1, { error: SERVICES_REQUIRED })

const timelineField = z
  .string({ error: 'Please enter a valid date.' })
  .trim()
  .superRefine((value, ctx) => {
    const problem = timelineProblem(value, Date.now())
    if (problem) ctx.addIssue(problem)
  })
  .optional()

const CONSENT_REQUIRED = 'Please confirm that you agree to the privacy policy.'

const referenceField = z
  .string({ error: 'Please enter a valid reference.' })
  .overwrite(normalizeSingleLine)
  .max(INQUIRY_LIMITS.reference.max, {
    error: `That reference is too long. Please keep it to ${INQUIRY_LIMITS.reference.max} characters.`,
  })
  .optional()

/* -------------------------------------------------------------------------- */
/* Inquiry schema (client-facing fields)                                      */
/* -------------------------------------------------------------------------- */

export const inquirySchema = z.object({
  name: requiredText({
    ...INQUIRY_LIMITS.name,
    required: 'Please enter your name.',
    tooShort: 'Please enter your full name.',
    tooLong: `Please keep your name to ${INQUIRY_LIMITS.name.max} characters or fewer.`,
  }),
  company: requiredText({
    ...INQUIRY_LIMITS.company,
    required: 'Please enter your company or agency name.',
    tooLong: `Please keep the company name to ${INQUIRY_LIMITS.company.max} characters or fewer.`,
  }),
  email: emailField,
  phone: phoneField,
  services: servicesField,
  location: requiredText({
    ...INQUIRY_LIMITS.location,
    required: 'Please tell us where the project will take place.',
    tooShort: 'Please enter a city or region.',
    tooLong: `Please keep the location to ${INQUIRY_LIMITS.location.max} characters or fewer.`,
  }),
  budget: z.enum(BUDGET_VALUES, { error: 'Please choose a budget range. “Not sure yet” is fine.' }),
  timeline: timelineField,
  message: requiredText(
    {
      ...INQUIRY_LIMITS.message,
      required: 'Please tell us about your project.',
      tooShort: `Please add a little more detail (at least ${INQUIRY_LIMITS.message.min} characters).`,
      tooLong: 'Please keep your message to 5,000 characters or fewer.',
    },
    normalizeMultiLine,
  ),
  reference: referenceField,
  /**
   * Must be exactly `true` (output type `true`). The input type stays `boolean`
   * so the form can default the checkbox to `false`.
   */
  consent: z
    .boolean({ error: CONSENT_REQUIRED })
    .refine((value): value is true => value, { error: CONSENT_REQUIRED }),
})

/** Values as the form holds them (react-hook-form input type). */
export type InquiryFormInput = z.input<typeof inquirySchema>
/** Parsed, normalised inquiry (react-hook-form output type / server data). */
export type Inquiry = z.output<typeof inquirySchema>
export type InquiryField = keyof Inquiry

/** Field names in display order, e.g. to focus the first invalid field. */
export const INQUIRY_FIELDS: readonly InquiryField[] = inquirySchema.keyof().options

/* -------------------------------------------------------------------------- */
/* Request schema (server-side anti-spam extension)                           */
/* -------------------------------------------------------------------------- */

/** Value substituted for a honeypot that arrives as something other than a string. */
const HONEYPOT_NOT_A_STRING = '[not-a-string]'

/**
 * Body accepted by `POST /api/contact`: the inquiry plus two anti-spam fields.
 *
 * The anti-spam fields never produce validation errors (`.catch`); suspicious
 * values are normalised and then rejected by `screenSubmission()` with an
 * honest `REJECTED` response instead of field errors.
 */
export const inquiryRequestSchema = inquirySchema.extend({
  /** Honeypot. Hidden from people, so it must arrive empty or absent. */
  website: z.string().optional().catch(HONEYPOT_NOT_A_STRING),
  /** Epoch milliseconds at which the form was rendered. Invalid values become `undefined`. */
  startedAt: z.coerce.number().nonnegative().optional().catch(undefined),
})

export type InquiryRequest = z.output<typeof inquiryRequestSchema>

/** JSON body the contact form should POST to `/api/contact`. */
export type InquiryRequestBody = Inquiry & {
  /** Honeypot value: always send the (normally empty) hidden input's value. */
  website: string
  /** `Date.now()` captured when the form was rendered. */
  startedAt: number
}
