/**
 * Pre-fill for the inquiry form, read from the URL that other pages link to
 * via `routes.inquiry({ service, reference })`, e.g.
 * `/contact?service=rentals&reference=Rental: 1969 Volkswagen Bus`.
 *
 * Only known service values are accepted. The reference must start with one
 * of INQUIRY_REFERENCE_PREFIXES; it is normalised the same way the schema
 * normalises it, then capped at the schema's limit.
 */
import { INQUIRY_LIMITS, normalizeSingleLine, SERVICE_OPTIONS, type ServiceValue } from '@/lib/contact/schema'
import { INQUIRY_REFERENCE_PREFIXES } from '@/lib/routes'

export interface InquiryPrefill {
  services: ServiceValue[]
  /** Normalised, at most `INQUIRY_LIMITS.reference.max` characters; empty when absent. */
  reference: string
}

export const EMPTY_PREFILL: InquiryPrefill = { services: [], reference: '' }

const SERVICE_VALUES: ReadonlySet<string> = new Set(SERVICE_OPTIONS.map((option) => option.value))

function isServiceValue(value: string): value is ServiceValue {
  return SERVICE_VALUES.has(value)
}

/** Shortens to `max` UTF-16 units with an ellipsis, never splitting a surrogate pair. */
function clamp(value: string, max: number): string {
  if (value.length <= max) return value
  let cut = value.slice(0, max - 1)
  const last = cut.charCodeAt(cut.length - 1)
  if (last >= 0xd800 && last <= 0xdbff) cut = cut.slice(0, -1)
  return `${cut.trimEnd()}…`
}

type ParamsReader = Pick<URLSearchParams, 'get' | 'getAll'>

export function readInquiryPrefill(params: ParamsReader): InquiryPrefill {
  const services = Array.from(
    new Set(params.getAll('service').map((value) => value.trim().toLowerCase())),
  ).filter(isServiceValue)
  const raw = normalizeSingleLine(params.get('reference') ?? '')
  const known = INQUIRY_REFERENCE_PREFIXES.some((prefix) => raw.startsWith(prefix) && raw.length > prefix.length)
  const reference = known ? clamp(raw, INQUIRY_LIMITS.reference.max) : ''
  return { services, reference }
}
