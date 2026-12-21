/**
 * POST /api/contact — project-inquiry endpoint.
 *
 * Pipeline: content type → same origin → size → rate limit → JSON → schema
 * validation → spam screening → delivery (Resend / mock / not configured).
 *
 * Every response is JSON (`ContactApiResponse`) with `Cache-Control: no-store`,
 * and every error includes a human `message` plus `fallbackEmail` so the UI can
 * always offer a direct-email alternative.
 *
 * Client IP comes from `x-forwarded-for` / `x-real-ip`. On Vercel these are set
 * by the platform; behind any other host, make sure a trusted proxy sets them,
 * otherwise clients can spoof them to dodge the rate limit.
 */
import { z } from 'zod'

import { rejectionMessage, screenSubmission } from '@/lib/contact/anti-spam'
import { describeError, getFallbackEmail } from '@/lib/contact/config'
import { deliverInquiry } from '@/lib/contact/deliver'
import { rateLimit, type RateLimitResult } from '@/lib/contact/rate-limit'
import { inquiryRequestSchema } from '@/lib/contact/schema'
import type { ContactApiResponse, ContactErrorCode } from '@/lib/contact/types'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_BODY_BYTES = 32 * 1024

type SimpleErrorCode = Exclude<ContactErrorCode, 'VALIDATION' | 'RATE_LIMITED'>

/* -------------------------------------------------------------------------- */
/* Response helpers                                                           */
/* -------------------------------------------------------------------------- */

function respond(body: ContactApiResponse, status: number, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
}

function rateLimitHeaders(limit: RateLimitResult): Record<string, string> {
  return {
    'RateLimit-Limit': String(limit.limit),
    'RateLimit-Remaining': String(limit.remaining),
    'RateLimit-Reset': String(limit.resetSeconds),
  }
}

function describeWait(seconds: number): string {
  if (seconds < 60) return `${seconds} second${seconds === 1 ? '' : 's'}`
  const minutes = Math.ceil(seconds / 60)
  return `about ${minutes} minute${minutes === 1 ? '' : 's'}`
}

/* -------------------------------------------------------------------------- */
/* Request helpers                                                            */
/* -------------------------------------------------------------------------- */

function isJsonContentType(value: string | null): boolean {
  const mediaType = value?.split(';')[0]?.trim().toLowerCase()
  return mediaType === 'application/json'
}

function firstListValue(value: string | null): string | null {
  const first = value?.split(',')[0]?.trim()
  return first ? first : null
}

/** `host[:port]` as `new URL()` would print it for the given protocol (drops default ports). */
function normalizeHost(host: string, protocol: string): string | null {
  try {
    return new URL(`${protocol}//${host}`).host
  } catch {
    return null
  }
}

/**
 * Browsers send `Origin` on every POST. When present, it must match the host
 * this request was addressed to (`x-forwarded-host` behind a proxy, else
 * `Host`). An opaque origin (`Origin: null`) is treated as foreign.
 */
function isSameOrigin(headers: Headers): boolean {
  const origin = headers.get('origin')
  if (origin === null) return true
  let originUrl: URL
  try {
    originUrl = new URL(origin)
  } catch {
    return false
  }
  const candidates = [firstListValue(headers.get('x-forwarded-host')), headers.get('host')]
  return candidates.some(
    (host) => host !== null && host !== '' && normalizeHost(host, originUrl.protocol) === originUrl.host,
  )
}

function getClientIp(headers: Headers): string {
  return firstListValue(headers.get('x-forwarded-for')) ?? firstListValue(headers.get('x-real-ip')) ?? 'unknown'
}

/** Reads the body as text, or returns `null` once it exceeds `limit` bytes. */
async function readBodyWithLimit(request: Request, limit: number): Promise<string | null> {
  if (!request.body) return ''
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let received = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    received += value.byteLength
    if (received > limit) {
      await reader.cancel().catch(() => undefined)
      return null
    }
    chunks.push(value)
  }
  const bytes = new Uint8Array(received)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  return new TextDecoder().decode(bytes)
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/* -------------------------------------------------------------------------- */
/* Handler                                                                    */
/* -------------------------------------------------------------------------- */

export async function POST(request: Request): Promise<Response> {
  const fallbackEmail = getFallbackEmail()
  try {
    return await handleInquiry(request, fallbackEmail)
  } catch (error) {
    console.error(`[contact] Unexpected error while handling an inquiry (${describeError(error)}).`)
    return respond(
      {
        ok: false,
        code: 'SERVER_ERROR',
        message: `Something went wrong on our side. Please try again in a moment, or email us directly at ${fallbackEmail}.`,
        fallbackEmail,
      },
      500,
    )
  }
}

async function handleInquiry(request: Request, fallbackEmail: string): Promise<Response> {
  const fail = (status: number, code: SimpleErrorCode, message: string, headers?: Record<string, string>) =>
    respond({ ok: false, code, message, fallbackEmail }, status, headers)

  if (!isJsonContentType(request.headers.get('content-type'))) {
    return fail(
      415,
      'UNSUPPORTED_MEDIA_TYPE',
      `We couldn't read that submission. Please refresh the page and try again, or email us directly at ${fallbackEmail}.`,
    )
  }

  if (!isSameOrigin(request.headers)) {
    return fail(
      403,
      'FORBIDDEN',
      `We couldn't verify where this request came from. Please use the form on our website, or email us directly at ${fallbackEmail}.`,
    )
  }

  const tooLargeMessage = `Your inquiry is too large to send through the form. Please shorten your message, or email us directly at ${fallbackEmail}.`
  const declaredLength = request.headers.get('content-length')
  if (declaredLength !== null && Number(declaredLength) > MAX_BODY_BYTES) {
    return fail(413, 'PAYLOAD_TOO_LARGE', tooLargeMessage)
  }

  const limit = await rateLimit(getClientIp(request.headers))
  const limitHeaders = rateLimitHeaders(limit)
  if (!limit.allowed) {
    return respond(
      {
        ok: false,
        code: 'RATE_LIMITED',
        message: `You've sent several inquiries in a short time. Please try again in ${describeWait(limit.retryAfterSeconds)}, or email us directly at ${fallbackEmail}.`,
        fallbackEmail,
        retryAfterSeconds: limit.retryAfterSeconds,
      },
      429,
      { ...limitHeaders, 'Retry-After': String(limit.retryAfterSeconds) },
    )
  }

  const rawBody = await readBodyWithLimit(request, MAX_BODY_BYTES)
  if (rawBody === null) return fail(413, 'PAYLOAD_TOO_LARGE', tooLargeMessage, limitHeaders)

  let body: unknown
  try {
    body = JSON.parse(rawBody)
  } catch {
    body = undefined
  }
  if (!isPlainObject(body)) {
    return fail(
      400,
      'BAD_REQUEST',
      `We couldn't read that submission. Please refresh the page and try again, or email us directly at ${fallbackEmail}.`,
      limitHeaders,
    )
  }

  const parsed = inquiryRequestSchema.safeParse(body)
  if (!parsed.success) {
    return respond(
      {
        ok: false,
        code: 'VALIDATION',
        message: 'Please check the highlighted fields and try again.',
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
        fallbackEmail,
      },
      400,
      limitHeaders,
    )
  }

  const rejection = screenSubmission(parsed.data)
  if (rejection) {
    console.info('[contact] Submission rejected by spam screening.', { reason: rejection })
    return fail(400, 'REJECTED', rejectionMessage(rejection, fallbackEmail), limitHeaders)
  }

  const result = await deliverInquiry(parsed.data, { pageUrl: request.headers.get('referer') })
  switch (result.status) {
    case 'sent':
      console.info('[contact] Inquiry delivered.', { id: result.id })
      return respond({ ok: true, message: 'Thank you. Your inquiry is on its way to the Route44 team.' }, 200, limitHeaders)
    case 'mocked':
      return respond(
        { ok: true, mocked: true, message: 'Test mode: your inquiry passed validation but was not sent.' },
        200,
        limitHeaders,
      )
    case 'not-configured':
      return fail(
        503,
        'NOT_CONFIGURED',
        `Our online form is temporarily unavailable. Please email your project details to ${fallbackEmail}.`,
        limitHeaders,
      )
    case 'failed':
      return fail(
        502,
        'DELIVERY_FAILED',
        `We couldn't send your inquiry just now. Please try again in a moment, or email us directly at ${fallbackEmail}.`,
        limitHeaders,
      )
  }
}
