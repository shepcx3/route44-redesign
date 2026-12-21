/**
 * Contract tests for POST /api/contact.
 *
 * They run against the local `next start` server that playwright.config.ts
 * launches with CONTACT_DELIVERY_MODE=mock, so nothing is ever emailed.
 *
 * - API behaviour doesn't depend on the browser, so the suite runs once
 *   (desktop project only).
 * - Every request uses its own documentation-range IPv6 address (RFC 3849) in
 *   `x-forwarded-for`, so rate-limit buckets never collide between tests.
 * - Skipped when PLAYWRIGHT_BASE_URL targets a deployment: delivery there is
 *   real and the platform rewrites `x-forwarded-for`.
 */
import { randomBytes } from 'node:crypto'

import { expect, test, type APIRequestContext, type APIResponse } from '@playwright/test'

import type { ContactApiResponse, ContactValidationErrorResponse } from '@/lib/contact/types'

const ENDPOINT = '/api/contact'
const DAY_MS = 24 * 60 * 60 * 1000

type Payload = Record<string, unknown>

function uniqueIp(): string {
  const groups = randomBytes(8).toString('hex').match(/.{4}/g) ?? []
  return `2001:db8:${groups.join(':')}::1`
}

function isoDateInDays(days: number): string {
  return new Date(Date.now() + days * DAY_MS).toISOString().slice(0, 10)
}

function validInquiry(overrides: Payload = {}): Payload {
  return {
    name: 'Playwright Tester',
    company: 'Route44 QA (automated test)',
    email: 'qa@example.com',
    phone: '+1 (416) 555-0100',
    services: ['custom-fabrication', 'vehicles-mobile-tours'],
    location: 'Toronto, ON',
    budget: '50-100k',
    timeline: isoDateInDays(90),
    message: 'Automated API test, please ignore. Mobile tour with a wrapped trailer and fabricated displays.',
    reference: 'Automated test suite',
    consent: true,
    website: '',
    startedAt: Date.now() - 10_000,
    ...overrides,
  }
}

function post(
  request: APIRequestContext,
  data: Payload | string,
  options: { ip?: string; headers?: Record<string, string> } = {},
): Promise<APIResponse> {
  return request.post(ENDPOINT, {
    data,
    headers: { 'x-forwarded-for': options.ip ?? uniqueIp(), ...options.headers },
  })
}

async function readJson(response: APIResponse): Promise<ContactApiResponse> {
  return (await response.json()) as ContactApiResponse
}

async function expectFieldErrors(response: APIResponse): Promise<ContactValidationErrorResponse['fieldErrors']> {
  expect(response.status()).toBe(400)
  const body = await readJson(response)
  expect(body).toMatchObject({ ok: false, code: 'VALIDATION' })
  return (body as ContactValidationErrorResponse).fieldErrors
}

test.describe('POST /api/contact', () => {
  test.skip(
    Boolean(process.env.PLAYWRIGHT_BASE_URL),
    'Needs the local mock-mode server: deployments send real email and rewrite x-forwarded-for.',
  )

  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'API contract tests run once, in the desktop project.')
  })

  test('accepts a valid inquiry without sending it in mock mode', async ({ request }) => {
    const response = await post(request, validInquiry())

    expect(response.status()).toBe(200)
    expect(response.headers()['cache-control']).toContain('no-store')
    expect(await readJson(response)).toMatchObject({ ok: true, mocked: true })
  })

  test('accepts optional fields left empty', async ({ request }) => {
    const response = await post(request, validInquiry({ phone: '', timeline: '', reference: undefined }))

    expect(response.status()).toBe(200)
    expect(await readJson(response)).toMatchObject({ ok: true, mocked: true })
  })

  test('returns field errors for invalid email, message and services', async ({ request }) => {
    const fieldErrors = await expectFieldErrors(
      await post(request, validInquiry({ email: 'not-an-email', message: 'Too short', services: [] })),
    )

    expect(fieldErrors.email).toEqual(['Please enter a valid email address.'])
    expect(fieldErrors.message?.[0]).toMatch(/at least 20 characters/)
    expect(fieldErrors.services).toEqual(['Please choose at least one service.'])
    expect(Object.keys(fieldErrors).sort()).toEqual(['email', 'message', 'services'])
  })

  test('lists every missing required field', async ({ request }) => {
    const fieldErrors = await expectFieldErrors(
      await post(request, { website: '', startedAt: Date.now() - 10_000 }),
    )

    expect(Object.keys(fieldErrors).sort()).toEqual([
      'budget',
      'company',
      'consent',
      'email',
      'location',
      'message',
      'name',
      'services',
    ])
    for (const messages of Object.values(fieldErrors)) {
      expect(messages?.[0]).toMatch(/^Please /)
    }
  })

  test('rejects unknown services, past dates and invalid phone numbers', async ({ request }) => {
    const fieldErrors = await expectFieldErrors(
      await post(
        request,
        validInquiry({
          services: ['custom-fabrication', 'teleportation'],
          timeline: isoDateInDays(-3),
          phone: 'call me maybe',
        }),
      ),
    )

    expect(Object.keys(fieldErrors).sort()).toEqual(['phone', 'services', 'timeline'])
  })

  test('rejects a filled honeypot honestly', async ({ request }) => {
    const response = await post(request, validInquiry({ website: 'https://spam.example' }))

    expect(response.status()).toBe(400)
    const body = await readJson(response)
    expect(body).toMatchObject({ ok: false, code: 'REJECTED' })
    expect(body.message.length).toBeGreaterThan(0)
    expect(body).toHaveProperty('fallbackEmail', expect.stringContaining('@'))
  })

  test('rejects submissions that are too fast, untimed or stale', async ({ request }) => {
    const cases: Payload[] = [
      validInquiry({ startedAt: Date.now() }), // faster than a person can type
      validInquiry({ startedAt: undefined }), // no timestamp at all
      validInquiry({ startedAt: Date.now() - 2 * DAY_MS }), // form rendered days ago
    ]
    for (const payload of cases) {
      const response = await post(request, payload)
      expect(response.status()).toBe(400)
      expect(await readJson(response)).toMatchObject({ ok: false, code: 'REJECTED' })
    }
  })

  test('rejects non-JSON bodies with 415', async ({ request }) => {
    const plainText = await request.post(ENDPOINT, {
      data: 'name=Test',
      headers: { 'content-type': 'text/plain', 'x-forwarded-for': uniqueIp() },
    })
    expect(plainText.status()).toBe(415)
    expect(await readJson(plainText)).toMatchObject({ ok: false, code: 'UNSUPPORTED_MEDIA_TYPE' })

    const urlEncoded = await request.post(ENDPOINT, {
      form: { name: 'Test' },
      headers: { 'x-forwarded-for': uniqueIp() },
    })
    expect(urlEncoded.status()).toBe(415)
  })

  test('rejects malformed JSON with 400', async ({ request }) => {
    const response = await post(request, '{"name": ', { headers: { 'content-type': 'application/json' } })

    expect(response.status()).toBe(400)
    expect(await readJson(response)).toMatchObject({ ok: false, code: 'BAD_REQUEST' })
  })

  test('rejects bodies over 32 KB with 413', async ({ request }) => {
    const response = await post(request, validInquiry({ message: 'x'.repeat(40_000) }))

    expect(response.status()).toBe(413)
    expect(await readJson(response)).toMatchObject({ ok: false, code: 'PAYLOAD_TOO_LARGE' })
  })

  test('rate limits repeated submissions from the same IP', async ({ request }) => {
    const ip = uniqueIp()
    // Honeypot-tripped payloads count against the limit but can never reach delivery.
    const probe = validInquiry({ website: 'rate-limit probe' })

    const first = await post(request, probe, { ip })
    expect(first.status()).toBe(400)
    const limit = Number(first.headers()['ratelimit-limit'])
    expect(limit).toBeGreaterThan(0)
    test.skip(limit > 50, `CONTACT_RATE_LIMIT_MAX=${limit} is too high to exercise in a test.`)

    for (let attempt = 2; attempt <= limit; attempt += 1) {
      const response = await post(request, probe, { ip })
      expect(response.status(), `attempt ${attempt} of ${limit}`).toBe(400)
    }

    const limited = await post(request, probe, { ip })
    expect(limited.status()).toBe(429)
    expect(Number(limited.headers()['retry-after'])).toBeGreaterThan(0)
    expect(limited.headers()['cache-control']).toContain('no-store')
    expect(await readJson(limited)).toMatchObject({
      ok: false,
      code: 'RATE_LIMITED',
      retryAfterSeconds: expect.any(Number),
      fallbackEmail: expect.stringContaining('@'),
    })

    // Other visitors are unaffected.
    expect((await post(request, probe)).status()).toBe(400)
  })

  test('rejects cross-origin requests with 403', async ({ request }) => {
    const response = await post(request, validInquiry(), { headers: { origin: 'https://evil.example' } })

    expect(response.status()).toBe(403)
    expect(await readJson(response)).toMatchObject({ ok: false, code: 'FORBIDDEN' })
  })

  test('accepts same-origin requests', async ({ request, baseURL }) => {
    if (!baseURL) throw new Error('baseURL must be configured in playwright.config.ts')
    const response = await post(request, validInquiry(), { headers: { origin: new URL(baseURL).origin } })

    expect(response.status()).toBe(200)
    expect(await readJson(response)).toMatchObject({ ok: true, mocked: true })
  })

  test('only allows POST', async ({ request }) => {
    const response = await request.get(ENDPOINT)

    expect(response.status()).toBe(405)
  })
})
