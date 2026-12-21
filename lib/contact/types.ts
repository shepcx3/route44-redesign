/**
 * Response contract of `POST /api/contact`, shared by the route handler and the
 * contact form. Every error carries a human-readable `message` and a
 * `fallbackEmail`, so the UI can always offer "email us instead".
 */
import type { InquiryField } from './schema'

export const CONTACT_ENDPOINT = '/api/contact'

/** Field name → human-readable messages (first message is the most relevant). */
export type InquiryFieldErrors = Partial<Record<InquiryField, string[]>>

export type ContactErrorCode =
  | 'VALIDATION' //          400 — fix the listed fields
  | 'REJECTED' //            400 — failed spam screening (honeypot / timing)
  | 'BAD_REQUEST' //         400 — body is not a JSON object
  | 'FORBIDDEN' //           403 — cross-origin request
  | 'PAYLOAD_TOO_LARGE' //   413 — body over 32 KB
  | 'UNSUPPORTED_MEDIA_TYPE' // 415 — not application/json
  | 'RATE_LIMITED' //        429 — see `retryAfterSeconds` / `Retry-After`
  | 'SERVER_ERROR' //        500 — unexpected failure
  | 'DELIVERY_FAILED' //     502 — email provider error
  | 'NOT_CONFIGURED' //      503 — delivery not configured on this deployment

export interface ContactSuccessResponse {
  ok: true
  message: string
  /** Present only when CONTACT_DELIVERY_MODE=mock: validated but NOT sent. */
  mocked?: true
}

interface ContactErrorBase<Code extends ContactErrorCode> {
  ok: false
  code: Code
  message: string
  fallbackEmail: string
}

export interface ContactValidationErrorResponse extends ContactErrorBase<'VALIDATION'> {
  fieldErrors: InquiryFieldErrors
}

export interface ContactRateLimitedResponse extends ContactErrorBase<'RATE_LIMITED'> {
  retryAfterSeconds: number
}

export type ContactErrorResponse =
  | ContactValidationErrorResponse
  | ContactRateLimitedResponse
  | ContactErrorBase<Exclude<ContactErrorCode, 'VALIDATION' | 'RATE_LIMITED'>>

export type ContactApiResponse = ContactSuccessResponse | ContactErrorResponse

/**
 * Narrow guard for parsed response JSON (e.g. to detect an HTML error page from
 * a proxy). Checks the envelope only, not every field.
 */
export function isContactApiResponse(value: unknown): value is ContactApiResponse {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  if (typeof candidate.message !== 'string') return false
  if (candidate.ok === true) return true
  return candidate.ok === false && typeof candidate.code === 'string' && typeof candidate.fallbackEmail === 'string'
}
