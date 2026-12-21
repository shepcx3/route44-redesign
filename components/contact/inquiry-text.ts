/**
 * Plain-text renderings of an inquiry: the rows of the "what you sent"
 * summary, and a `mailto:` link that carries the visitor's details to their
 * own email app when the form cannot deliver them.
 */
import { budgetLabel, parseIsoDate, serviceLabel, type Inquiry } from '@/lib/contact/schema'

export interface SummaryRow {
  label: string
  value: string
  /** Long free text (keeps line breaks). */
  long?: boolean
}

const dayFormatter = new Intl.DateTimeFormat('en-CA', { dateStyle: 'long', timeZone: 'UTC' })

/** `2027-03-01` → `March 1, 2027` (the value is a calendar day, so it is formatted in UTC). */
export function formatTargetDate(value: string): string {
  const day = parseIsoDate(value)
  return day === null ? value : dayFormatter.format(new Date(day))
}

export function inquirySummaryRows(inquiry: Inquiry): SummaryRow[] {
  const rows: (SummaryRow | null)[] = [
    { label: 'Name', value: inquiry.name },
    { label: 'Company', value: inquiry.company },
    { label: 'Email', value: inquiry.email },
    inquiry.phone ? { label: 'Phone', value: inquiry.phone } : null,
    { label: 'Services', value: inquiry.services.map(serviceLabel).join(', ') },
    { label: 'Project location', value: inquiry.location },
    { label: 'Budget', value: budgetLabel(inquiry.budget) },
    inquiry.timeline ? { label: 'Target date', value: formatTargetDate(inquiry.timeline) } : null,
    inquiry.reference ? { label: 'Regarding', value: inquiry.reference } : null,
    { label: 'Project details', value: inquiry.message, long: true },
  ]
  return rows.filter((row): row is SummaryRow => row !== null)
}

/** Replaces unpaired UTF-16 surrogates, which `encodeURIComponent` cannot encode. */
function wellFormed(value: string): string {
  return value.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '\uFFFD')
}

function cut(value: string, length: number): string {
  let result = value.slice(0, length)
  const last = result.charCodeAt(result.length - 1)
  if (last >= 0xd800 && last <= 0xdbff) result = result.slice(0, -1)
  return result
}

/**
 * Some mail apps (notably Outlook on Windows) ignore `mailto:` links longer
 * than about 2,000 characters, so long messages are shortened to fit.
 */
const MAILTO_MAX_LENGTH = 1_900

export interface InquiryMailto {
  href: string
  /** True when the message had to be shortened to fit the link. */
  shortened: boolean
}

export function inquiryMailto(address: string, inquiry: Inquiry): InquiryMailto {
  const subject = `Project inquiry — ${inquiry.company}`
  const details = inquirySummaryRows(inquiry)
    .filter((row) => !row.long)
    .map((row) => `${row.label}: ${row.value}`)
    .join('\r\n')
  const message = wellFormed(inquiry.message).replace(/\r?\n/g, '\r\n')

  const build = (text: string) =>
    `mailto:${address}?subject=${encodeURIComponent(wellFormed(subject))}&body=${encodeURIComponent(
      wellFormed(`${details}\r\n\r\nProject details:\r\n${text}`),
    )}`

  const full = build(message)
  if (full.length <= MAILTO_MAX_LENGTH) return { href: full, shortened: false }

  // Longest prefix of the message that still fits (the encoded length grows with the prefix).
  let low = 0
  let high = message.length
  while (low < high) {
    const mid = Math.ceil((low + high) / 2)
    if (build(`${cut(message, mid)} […]`).length <= MAILTO_MAX_LENGTH) low = mid
    else high = mid - 1
  }
  return { href: build(`${cut(message, low).trimEnd()} […]`), shortened: true }
}
