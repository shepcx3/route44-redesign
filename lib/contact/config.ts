/**
 * Server-side configuration for the inquiry pipeline. Environment variables are
 * read at call time (not at import), so a deployment's settings always apply.
 */
import 'server-only'

export const DEFAULT_CONTACT_EMAIL = 'info@route44.ca'

const PLAIN_ADDRESS = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/

const warned = new Set<string>()

/** Logs a configuration warning once per server instance. */
export function warnOnce(id: string, message: string): void {
  if (warned.has(id)) return
  warned.add(id)
  console.warn(message)
}

/** Error description that is safe to log (no request data). */
export function describeError(error: unknown): string {
  if (error instanceof Error) return `${error.name}: ${error.message}`
  return String(error)
}

/** `"Route44 <info@route44.ca>"` → `"info@route44.ca"`; plain addresses pass through. */
function extractAddress(entry: string): string {
  const match = /<([^<>]+)>\s*$/.exec(entry)
  return (match?.[1] ?? entry).trim()
}

/**
 * Recipients from CONTACT_TO_EMAIL (comma-separated; `Name <address>` allowed),
 * defaulting to info@route44.ca. Invalid entries are skipped with a warning.
 */
export function getContactRecipients(): string[] {
  const entries = (process.env.CONTACT_TO_EMAIL ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry !== '')
  const valid = entries.filter((entry) => PLAIN_ADDRESS.test(extractAddress(entry)))
  if (valid.length !== entries.length) {
    warnOnce('contact-to-invalid', '[contact] Ignoring invalid address(es) in CONTACT_TO_EMAIL.')
  }
  return valid.length > 0 ? valid : [DEFAULT_CONTACT_EMAIL]
}

/** Public address offered to visitors when the form cannot deliver (first recipient). */
export function getFallbackEmail(): string {
  const [first] = getContactRecipients()
  return first ? extractAddress(first) : DEFAULT_CONTACT_EMAIL
}

/**
 * True when CONTACT_DELIVERY_MODE=mock — used by automated tests so inquiries
 * are validated but never sent. Always false on Vercel production, so a stray
 * variable can never silently swallow real leads.
 */
export function isMockDeliveryEnabled(): boolean {
  if (process.env.CONTACT_DELIVERY_MODE !== 'mock') return false
  if (process.env.VERCEL_ENV === 'production') {
    warnOnce(
      'contact-mock-in-production',
      '[contact] CONTACT_DELIVERY_MODE=mock is ignored on Vercel production; inquiries are delivered normally.',
    )
    return false
  }
  return true
}
