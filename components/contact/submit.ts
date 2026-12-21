/**
 * Sends an inquiry to `POST /api/contact` and turns every possible answer —
 * including network failures and non-JSON error pages from a proxy — into one
 * of four outcomes. Success is reported only for an `ok: true` body on a 2xx
 * response; anything else is a failure with a fallback email address.
 */
import { isStaticExport } from '@/lib/base-path'
import type { InquiryRequestBody } from '@/lib/contact/schema'
import { CONTACT_ENDPOINT, isContactApiResponse, type InquiryFieldErrors } from '@/lib/contact/types'

/** Long enough for the slowest legitimate delivery (the server gives its email provider 10 s). */
const REQUEST_TIMEOUT_MS = 25_000

export type FailureReason = 'unavailable' | 'rate-limited' | 'rejected'

export interface SubmitFailure {
  reason: FailureReason
  /** Human-readable explanation, shown as is. */
  message: string
  fallbackEmail: string
  retryAfterSeconds?: number
}

export type SubmitOutcome =
  | { kind: 'sent'; message: string }
  /** Validated by the server but deliberately not delivered (CONTACT_DELIVERY_MODE=mock). */
  | { kind: 'mocked'; message: string }
  | { kind: 'invalid'; message: string; fieldErrors: InquiryFieldErrors; fallbackEmail: string }
  | ({ kind: 'failed' } & SubmitFailure)

const PLAIN_EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+$/

function safeEmail(value: unknown, fallback: string): string {
  return typeof value === 'string' && PLAIN_EMAIL.test(value) ? value : fallback
}

/** `600` → `about 10 minutes`, `45` → `45 seconds` (same wording as the API). */
export function describeWait(seconds: number): string {
  if (seconds < 60) return `${seconds} second${seconds === 1 ? '' : 's'}`
  const minutes = Math.ceil(seconds / 60)
  return `about ${minutes} minute${minutes === 1 ? '' : 's'}`
}

function retryAfterHeader(response: Response): number | undefined {
  const value = Number(response.headers.get('retry-after'))
  return Number.isFinite(value) && value > 0 ? Math.ceil(value) : undefined
}

function failed(reason: FailureReason, message: string, fallbackEmail: string, retryAfterSeconds?: number): SubmitOutcome {
  return { kind: 'failed', reason, message, fallbackEmail, ...(retryAfterSeconds ? { retryAfterSeconds } : {}) }
}

export async function submitInquiry(body: InquiryRequestBody, fallbackEmail: string): Promise<SubmitOutcome> {
  if (isStaticExport) {
    // The GitHub Pages preview is plain files: there is no server to send through.
    return failed(
      'unavailable',
      `This preview of the site can’t send inquiries. Please email your project details to ${fallbackEmail}.`,
      fallbackEmail,
    )
  }
  let response: Response
  let data: unknown = null
  try {
    response = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      credentials: 'same-origin',
      cache: 'no-store',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    data = await response.json().catch(() => null)
  } catch (error) {
    const timedOut = error instanceof DOMException && (error.name === 'TimeoutError' || error.name === 'AbortError')
    return failed(
      'unavailable',
      timedOut
        ? `Our server didn’t answer in time, so we can’t confirm your inquiry was sent. Please email your project details to ${fallbackEmail}.`
        : `We couldn’t reach our server, so your inquiry wasn’t sent. Check your connection and try again, or email your project details to ${fallbackEmail}.`,
      fallbackEmail,
    )
  }

  if (!isContactApiResponse(data)) {
    // Not our API's JSON (e.g. an HTML error page from a proxy or CDN).
    if (response.status === 429) {
      const wait = retryAfterHeader(response)
      return failed(
        'rate-limited',
        `You’ve sent several inquiries in a short time. Please try again${wait ? ` in ${describeWait(wait)}` : ' later'}, or email us directly at ${fallbackEmail}.`,
        fallbackEmail,
        wait,
      )
    }
    return failed(
      'unavailable',
      `Something went wrong on our side and your inquiry wasn’t sent. Please try again in a moment, or email your project details to ${fallbackEmail}.`,
      fallbackEmail,
    )
  }

  if (data.ok) {
    if (!response.ok) {
      return failed('unavailable', `We couldn’t confirm that your inquiry was sent. Please email your project details to ${fallbackEmail}.`, fallbackEmail)
    }
    return data.mocked === true ? { kind: 'mocked', message: data.message } : { kind: 'sent', message: data.message }
  }

  const email = safeEmail(data.fallbackEmail, fallbackEmail)
  switch (data.code) {
    case 'VALIDATION':
      return { kind: 'invalid', message: data.message, fieldErrors: data.fieldErrors ?? {}, fallbackEmail: email }
    case 'RATE_LIMITED': {
      const wait =
        typeof data.retryAfterSeconds === 'number' && data.retryAfterSeconds > 0
          ? Math.ceil(data.retryAfterSeconds)
          : retryAfterHeader(response)
      return failed('rate-limited', data.message, email, wait)
    }
    case 'NOT_CONFIGURED':
    case 'DELIVERY_FAILED':
    case 'SERVER_ERROR':
      return failed('unavailable', data.message, email)
    default:
      return failed('rejected', data.message, email)
  }
}
