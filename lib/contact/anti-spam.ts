/**
 * Lightweight bot screening for inquiries: a honeypot field plus a time trap.
 * Failures are answered honestly (HTTP 400 `REJECTED`), never with a fake success.
 */

/** Humans need longer than this to fill in the form. */
export const MIN_FILL_TIME_MS = 2_500
/** Forms rendered longer ago than this must be refreshed. */
export const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000

export type RejectionReason = 'honeypot' | 'missing-timestamp' | 'too-fast' | 'clock-skew' | 'expired'

interface ScreenedFields {
  website?: string | undefined
  startedAt?: number | undefined
}

/**
 * Returns why a submission looks automated, or `null` if it passes.
 *
 * `startedAt` comes from the visitor's clock and is compared with the server's,
 * so a device whose clock runs ahead produces a negative elapsed time; that is
 * reported separately (`clock-skew`) so the message can say what to fix.
 */
export function screenSubmission(fields: ScreenedFields, now: number = Date.now()): RejectionReason | null {
  if (fields.website !== undefined && fields.website.trim() !== '') return 'honeypot'
  if (fields.startedAt === undefined) return 'missing-timestamp'
  const elapsed = now - fields.startedAt
  if (elapsed < 0) return 'clock-skew'
  if (elapsed < MIN_FILL_TIME_MS) return 'too-fast'
  if (elapsed > MAX_FORM_AGE_MS) return 'expired'
  return null
}

/** Human-readable explanation for a rejected submission. */
export function rejectionMessage(reason: RejectionReason, fallbackEmail: string): string {
  switch (reason) {
    case 'honeypot':
      return `We couldn't verify this submission. Please email us directly at ${fallbackEmail}.`
    case 'missing-timestamp':
      return `We couldn't verify this submission. Please refresh the page and try again, or email us directly at ${fallbackEmail}.`
    case 'too-fast':
      return 'That was quicker than we expected. Please take a moment to review your details, then send the form again.'
    case 'clock-skew':
      return `We couldn't verify this submission because your device's clock appears to be set ahead. Please check it and try again, or email us directly at ${fallbackEmail}.`
    case 'expired':
      return `This form was opened more than 24 hours ago. Please refresh the page and send your inquiry again, or email us directly at ${fallbackEmail}.`
  }
}
