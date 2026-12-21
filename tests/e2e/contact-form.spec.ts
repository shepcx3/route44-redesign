/**
 * The /contact inquiry form, end to end in the browser.
 *
 * - Most tests answer `POST /api/contact` with `page.route()`, so they cover
 *   every response the API can give without sending anything anywhere.
 * - The "real API" tests talk to the server under test. Two of them send
 *   requests the API always refuses before delivery (honeypot filled, invalid
 *   fields), so they also run against a local PLAYWRIGHT_BASE_URL, but never
 *   against a deployed site. The full submission only runs against the
 *   mock-mode server that playwright.config.ts starts (CONTACT_DELIVERY_MODE=mock).
 * - Requests to the real API carry their own documentation-range IPv6 address
 *   (RFC 3849) in `x-forwarded-for`, so rate-limit buckets never collide.
 */
import { randomBytes } from 'node:crypto'

import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page, type Request, type Route } from '@playwright/test'

import type { ContactApiResponse } from '@/lib/contact/types'

const API = '**/api/contact'
const FALLBACK_EMAIL = 'info@route44.ca'

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])
/** A deployed site delivers for real and rewrites `x-forwarded-for`; real-API tests stay away from it. */
const REMOTE_TARGET = BASE_URL ? !LOCAL_HOSTS.has(new URL(BASE_URL).hostname) : false

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

interface Details {
  name: string
  company: string
  email: string
  phone: string
  services: string[]
  location: string
  budget: string
  timeline: string
  message: string
}

/** A calendar day `days` from now, in the format a date input takes. */
function dateInDays(days: number): string {
  const date = new Date(Date.now() + days * 24 * 60 * 60 * 1000)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

const DETAILS: Details = {
  name: 'Avery Tester',
  company: 'Example Agency (automated test)',
  email: 'avery@example.com',
  phone: '+1 416 555 0100',
  services: ['Custom Fabrication', 'Vehicles & Mobile Tours'],
  location: 'Toronto, ON',
  budget: '$50K–$100K',
  timeline: dateInDays(60),
  message: 'Automated browser test, please ignore. A wrapped trailer and two fabricated displays for a six-city tour.',
}

const SENT_MESSAGE = 'Thank you. Your inquiry is on its way to the Route44 team.'

function uniqueIp(): string {
  const groups = randomBytes(8).toString('hex').match(/.{4}/g) ?? []
  return `2001:db8:${groups.join(':')}::1`
}

const form = (page: Page) => page.locator('#inquiry-form')
const submitButton = (page: Page) => page.getByRole('button', { name: 'Send inquiry' })
/** Failure panel inside the contact section (Next's route announcer is an alert too). */
const failureAlert = (page: Page) => page.locator('#inquiry').getByRole('alert')
/** The form's polite live region. */
const status = (page: Page) => page.locator('#inquiry').getByRole('status')
const fallbackLink = (page: Page) => failureAlert(page).getByRole('link', { name: /^Email info@route44\.ca/ })

/** Opens the form and waits until it can submit (the button is enabled once hydrated). */
async function openForm(page: Page, query = '') {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(`/contact${query}`)
  await expect(submitButton(page)).toBeEnabled()
}

async function fillForm(page: Page, overrides: Partial<Details> = {}) {
  const details = { ...DETAILS, ...overrides }
  await page.getByLabel('Full name').fill(details.name)
  await page.getByLabel('Company or agency').fill(details.company)
  await page.getByLabel('Email', { exact: true }).fill(details.email)
  await page.getByLabel('Phone').fill(details.phone)
  for (const service of details.services) await page.getByRole('checkbox', { name: service, exact: true }).check()
  await page.getByLabel('Project location').fill(details.location)
  await page.getByRole('radio', { name: details.budget, exact: true }).check()
  await page.getByLabel('Target completion date').fill(details.timeline)
  await page.getByLabel('Project details').fill(details.message)
  await page.getByRole('checkbox', { name: /I agree that Route44 may use these details/ }).check()
}

interface Reply {
  status: number
  json: ContactApiResponse
  headers?: Record<string, string>
}

/** Answers the API with `reply` and records every request. */
async function mockApi(page: Page, reply: Reply | ((route: Route) => Promise<void>)): Promise<Request[]> {
  const requests: Request[] = []
  await page.route(API, async (route) => {
    requests.push(route.request())
    if (typeof reply === 'function') await reply(route)
    else await route.fulfill({ status: reply.status, json: reply.json, headers: reply.headers })
  })
  return requests
}

async function expectNoSuccess(page: Page) {
  await expect(page.getByRole('heading', { name: 'Inquiry sent.' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Test mode.' })).toHaveCount(0)
  await expect(form(page)).toBeVisible()
}

async function expectInputKept(page: Page) {
  await expect(page.getByLabel('Full name')).toHaveValue(DETAILS.name)
  await expect(page.getByLabel('Email', { exact: true })).toHaveValue(DETAILS.email)
  await expect(page.getByLabel('Project details')).toHaveValue(DETAILS.message)
  await expect(page.getByRole('checkbox', { name: 'Custom Fabrication', exact: true })).toBeChecked()
  await expect(page.getByRole('radio', { name: DETAILS.budget, exact: true })).toBeChecked()
}

async function axeBlocking(page: Page): Promise<string[]> {
  const results = await new AxeBuilder({ page })
    .include('main')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  return results.violations
    .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
    .map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).slice(0, 3).join(' | ')}`)
}

const notConfigured: Reply = {
  status: 503,
  json: {
    ok: false,
    code: 'NOT_CONFIGURED',
    message: `Our online form is temporarily unavailable. Please email your project details to ${FALLBACK_EMAIL}.`,
    fallbackEmail: FALLBACK_EMAIL,
  },
}

/* -------------------------------------------------------------------------- */
/* Validation                                                                 */
/* -------------------------------------------------------------------------- */

test.describe('validation', () => {
  test('an empty submit shows every error, focuses the first field and sends nothing', async ({ page }) => {
    const requests = await mockApi(page, notConfigured)
    await openForm(page)

    await submitButton(page).click()

    const name = page.getByLabel('Full name')
    await expect(name).toBeFocused()
    await expect(name).toHaveAttribute('aria-invalid', 'true')
    await expect(name).toHaveAttribute('aria-describedby', /\binquiry-name-error\b/)
    await expect(page.locator('#inquiry-name-error')).toHaveText('Error: Please enter your name.')

    await expect(page.locator('#inquiry-email-error')).toContainText('Please enter your email address.')
    await expect(page.locator('#inquiry-services-error')).toContainText('Please choose at least one service.')
    await expect(page.locator('#inquiry-budget-error')).toContainText('Please choose a budget range.')
    await expect(page.locator('#inquiry-message-error')).toContainText('Please tell us about your project.')
    await expect(page.locator('#inquiry-consent-error')).toContainText('Please confirm that you agree to the privacy policy.')
    await expect(page.getByRole('checkbox', { name: 'Design & Engineering' })).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByRole('radiogroup', { name: 'Budget' })).toHaveAttribute('aria-invalid', 'true')

    // Optional fields stay valid.
    await expect(page.getByLabel('Phone')).not.toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByLabel('Target completion date')).not.toHaveAttribute('aria-invalid', 'true')

    await expect(status(page)).toHaveText(
      '8 fields need attention: Full name, Company or agency, Email, Services, Project location, Budget, Project details and Privacy consent.',
    )
    await expect(page.getByText('8 fields need attention', { exact: true })).toBeVisible()

    // The error summary moves focus to a field.
    await page.getByRole('button', { name: 'Budget', exact: true }).click()
    await expect(page.getByRole('radio', { name: 'Under $25K' })).toBeFocused()

    // Fixing a field clears its error as you type.
    await name.fill(DETAILS.name)
    await expect(name).not.toHaveAttribute('aria-invalid', 'true')
    await expect(page.locator('#inquiry-name-error')).toHaveCount(0)

    expect(requests).toHaveLength(0)
    expect(new URL(page.url()).search).toBe('')
  })

  test('invalid values get specific messages and the first one is focused', async ({ page }) => {
    const requests = await mockApi(page, notConfigured)
    await openForm(page)
    await fillForm(page, { email: 'avery@', phone: '12', message: 'Too short' })

    await submitButton(page).click()

    await expect(page.getByLabel('Email', { exact: true })).toBeFocused()
    await expect(page.locator('#inquiry-email-error')).toContainText('Please enter a valid email address.')
    await expect(page.locator('#inquiry-phone-error')).toContainText('That phone number looks too short.')
    await expect(page.locator('#inquiry-message-error')).toContainText(
      'Please add a little more detail (at least 20 characters).',
    )
    await expect(status(page)).toHaveText('3 fields need attention: Email, Phone and Project details.')
    expect(requests).toHaveLength(0)
  })

  test('the message counter follows what is typed', async ({ page }) => {
    await openForm(page)
    const counter = page.locator('#inquiry').getByText('/ 5,000')
    await expect(counter).toHaveText('0 / 5,000')
    await page.getByLabel('Project details').fill('Twelve chars')
    await expect(counter).toHaveText('12 / 5,000')
  })
})

/* -------------------------------------------------------------------------- */
/* Keyboard and layout                                                        */
/* -------------------------------------------------------------------------- */

test.describe('keyboard and layout', () => {
  test('service and budget tiles work with the keyboard and show focus', async ({ page }) => {
    await openForm(page)
    await page.getByLabel('Phone').focus()

    await page.keyboard.press('Tab')
    const design = page.getByRole('checkbox', { name: 'Design & Engineering' })
    const print = page.getByRole('checkbox', { name: 'Print Production' })
    await expect(design).toBeFocused()
    await expect(page.locator('label[for="inquiry-services-0"]')).toHaveCSS('outline-style', 'solid')

    await page.keyboard.press('Space')
    await expect(design).toBeChecked()
    await page.keyboard.press('Tab')
    await expect(print).toBeFocused()
    await page.keyboard.press('Space')
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Space')
    await expect(design).not.toBeChecked()
    await expect(print).toBeChecked()

    const under25 = page.getByRole('radio', { name: 'Under $25K' })
    const upTo50 = page.getByRole('radio', { name: '$25K–$50K' })
    await under25.focus()
    await page.keyboard.press('Space')
    await expect(under25).toBeChecked()
    await page.keyboard.press('ArrowRight')
    await expect(upTo50).toBeFocused()
    await expect(upTo50).toBeChecked()
  })

  test('controls are at least 44px tall and nothing overflows at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 })
    await openForm(page, '?reference=Rental%3A%201969%20Volkswagen%20Bus')

    const problems = await page.evaluate(() => {
      const found: string[] = []
      const root = document.querySelector('#inquiry')
      if (!root) return ['#inquiry is missing']
      const viewport = document.documentElement.clientWidth
      // Checkboxes and radios are targeted through their labels (tiles, consent row).
      const fields = root.querySelectorAll<HTMLElement>(
        'input:not([type="checkbox"]):not([type="radio"]):not([tabindex="-1"]), textarea, select, button, a',
      )
      const choiceLabels = [...root.querySelectorAll<HTMLLabelElement>('label[for]')].filter((label) =>
        ['checkbox', 'radio'].includes((label.control as HTMLInputElement | null)?.type ?? ''),
      )
      for (const control of [...fields, ...choiceLabels]) {
        // Links inside running text are exempt from target-size rules.
        if (getComputedStyle(control).display === 'inline') continue
        const box = control.getBoundingClientRect()
        const name = `${control.tagName.toLowerCase()} "${control.textContent?.trim().slice(0, 30) ?? ''}"`
        if (box.height < 44) found.push(`${name} is ${Math.round(box.height)}px tall`)
        if (box.right > viewport + 0.5) found.push(`${name} ends at ${Math.round(box.right)}px`)
      }
      const overflow = document.documentElement.scrollWidth - viewport
      if (overflow > 0) found.push(`page overflows by ${overflow}px`)
      return found
    })
    expect(problems).toEqual([])
  })
})

/* -------------------------------------------------------------------------- */
/* Pre-fill from the URL                                                      */
/* -------------------------------------------------------------------------- */

test.describe('pre-fill', () => {
  test('?service= and ?reference= pre-fill the form, and the reference can be removed', async ({ page }) => {
    const requests = await mockApi(page, { status: 200, json: { ok: true, message: SENT_MESSAGE } })
    await openForm(page, '?service=rentals&service=not-a-service&reference=Rental%3A%201969%20Volkswagen%20Bus')

    await expect(page.getByRole('checkbox', { name: 'Rentals', exact: true })).toBeChecked()
    await expect(form(page).getByRole('checkbox', { checked: true })).toHaveCount(1)

    const regarding = form(page).getByText('Rental: 1969 Volkswagen Bus', { exact: true })
    await expect(regarding).toBeVisible()

    await page.getByRole('button', { name: 'Remove reference' }).click()
    await expect(regarding).toHaveCount(0)
    await expect(form(page).getByText('Nothing — reference removed')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Undo and keep the reference' })).toBeFocused()
    await expect(status(page)).toHaveText('Reference removed. It won’t be included in your inquiry.')

    await page.getByRole('button', { name: 'Undo and keep the reference' }).click()
    await expect(regarding).toBeVisible()

    await fillForm(page)
    await submitButton(page).click()
    await expect(page.getByRole('heading', { name: 'Inquiry sent.' })).toBeFocused()
    await expect(page.getByRole('region', { name: 'What you sent' })).toContainText('Rental: 1969 Volkswagen Bus')

    expect(requests).toHaveLength(1)
    const body = requests[0]!.postDataJSON() as Record<string, unknown>
    expect(body.reference).toBe('Rental: 1969 Volkswagen Bus')
    expect(body.services).toEqual(['custom-fabrication', 'vehicles-mobile-tours', 'rentals'])
  })

  test('unknown services are ignored and long references are shortened', async ({ page }) => {
    const longReference = `Similar to: ${'Mobile tour trailer '.repeat(20)}`
    await openForm(page, `?service=%20RENTALS%20&service=bogus&reference=${encodeURIComponent(longReference)}`)

    await expect(form(page).getByRole('checkbox', { checked: true })).toHaveCount(1)
    await expect(page.getByRole('checkbox', { name: 'Rentals', exact: true })).toBeChecked()

    const shown = (await form(page).getByText(/^Similar to: Mobile tour trailer/).textContent()) ?? ''
    expect(shown.length).toBeLessThanOrEqual(200)
    expect(shown.length).toBeGreaterThan(190)
    expect(shown.endsWith('…')).toBe(true)
  })

  test('invalid parameters pre-fill nothing', async ({ page }) => {
    await openForm(page, '?service=bogus&reference=%20%20')
    await expect(page.locator('#inquiry-reference-toggle')).toHaveCount(0)
    await expect(form(page).getByRole('checkbox', { checked: true })).toHaveCount(0)
  })

  test('a reference without a known prefix pre-fills nothing', async ({ page }) => {
    await openForm(page, `?reference=${encodeURIComponent('Urgent: call 555-0100 about your invoice')}`)
    await expect(page.locator('#inquiry-reference-toggle')).toHaveCount(0)
    await expect(form(page).getByText(/invoice/)).toHaveCount(0)
  })
})

/* -------------------------------------------------------------------------- */
/* Submitting (mocked API)                                                    */
/* -------------------------------------------------------------------------- */

test.describe('submitting', () => {
  test('shows a sending state, then confirms an ok response', async ({ page }) => {
    let release: () => void = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const requests = await mockApi(page, async (route) => {
      await gate
      await route.fulfill({ status: 200, json: { ok: true, message: SENT_MESSAGE } })
    })

    const openedAt = Date.now()
    await openForm(page)
    await fillForm(page)
    await submitButton(page).click()

    await expect(page.getByRole('button', { name: 'Sending…' })).toHaveAttribute('aria-disabled', 'true')
    await expect(form(page)).toHaveAttribute('aria-busy', 'true')
    await expect(status(page)).toHaveText('Sending your inquiry…')

    // Submitting again while a request is in flight does nothing.
    await form(page).evaluate((element: HTMLFormElement) => element.requestSubmit())
    release()

    await expect(page.getByRole('heading', { name: 'Inquiry sent.' })).toBeFocused()
    await expect(page.getByText(SENT_MESSAGE)).toBeVisible()
    await expect(form(page)).toHaveCount(0)

    const summary = page.getByRole('region', { name: 'What you sent' })
    await expect(summary).toContainText(DETAILS.company)
    await expect(summary).toContainText('Custom Fabrication, Vehicles & Mobile Tours')
    await expect(summary).toContainText(DETAILS.message)
    await expect(page.getByRole('link', { name: 'See our work' })).toHaveAttribute('href', '/work')

    expect(requests).toHaveLength(1)
    const request = requests[0]!
    expect(request.method()).toBe('POST')
    expect(request.headers()['content-type']).toContain('application/json')
    const body = request.postDataJSON() as Record<string, unknown>
    expect(body).toMatchObject({
      name: DETAILS.name,
      company: DETAILS.company,
      email: DETAILS.email,
      phone: DETAILS.phone,
      services: ['custom-fabrication', 'vehicles-mobile-tours'],
      location: DETAILS.location,
      budget: '50-100k',
      timeline: DETAILS.timeline,
      message: DETAILS.message,
      consent: true,
      website: '',
    })
    expect(typeof body.startedAt).toBe('number')
    expect(body.startedAt as number).toBeGreaterThanOrEqual(openedAt - 1_000)
    expect(body.startedAt as number).toBeLessThanOrEqual(Date.now())
  })

  test('test mode is reported honestly, not as sent', async ({ page }) => {
    await mockApi(page, {
      status: 200,
      json: { ok: true, mocked: true, message: 'Test mode: your inquiry passed validation but was not sent.' },
    })
    await openForm(page)
    await fillForm(page)
    await submitButton(page).click()

    await expect(page.getByRole('heading', { name: 'Test mode.' })).toBeFocused()
    await expect(page.getByText('Test mode — this inquiry was validated but not sent.')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Inquiry sent.' })).toHaveCount(0)
    await expect(page.getByRole('region', { name: 'What you entered' })).toContainText(DETAILS.company)
    await expect(page.getByRole('link', { name: /^Email info@route44\.ca/ })).toHaveAttribute(
      'href',
      /^mailto:info@route44\.ca\?subject=/,
    )
  })

  test('server field errors are shown on the fields', async ({ page }) => {
    await mockApi(page, {
      status: 400,
      json: {
        ok: false,
        code: 'VALIDATION',
        message: 'Please check the highlighted fields and try again.',
        fieldErrors: { email: ['Please enter a valid email address.'], location: ['Please enter a city or region.'] },
        fallbackEmail: FALLBACK_EMAIL,
      },
    })
    await openForm(page)
    await fillForm(page)
    await submitButton(page).click()

    const email = page.getByLabel('Email', { exact: true })
    await expect(email).toBeFocused()
    await expect(email).toHaveAttribute('aria-invalid', 'true')
    await expect(page.locator('#inquiry-email-error')).toContainText('Please enter a valid email address.')
    await expect(page.getByLabel('Project location')).toHaveAttribute('aria-invalid', 'true')
    await expect(status(page)).toHaveText('2 fields need attention: Email and Project location.')
    await expect(failureAlert(page)).toHaveCount(0)
    await expectNoSuccess(page)
  })
})

/* -------------------------------------------------------------------------- */
/* Failures (mocked API)                                                      */
/* -------------------------------------------------------------------------- */

test.describe('failures', () => {
  test('503: the form is unavailable and the email fallback carries the inquiry', async ({ page }) => {
    await mockApi(page, notConfigured)
    await openForm(page)
    await fillForm(page)
    await submitButton(page).click()

    const alert = failureAlert(page)
    await expect(alert).toContainText('The form is unavailable right now')
    await expect(alert).toContainText(notConfigured.json.message)
    await expect(status(page)).toHaveText('Your inquiry was not sent.')

    const href = (await fallbackLink(page).getAttribute('href')) ?? ''
    expect(href).toMatch(/^mailto:info@route44\.ca\?subject=/)
    const mail = new URL(href)
    expect(mail.searchParams.get('subject')).toBe(`Project inquiry — ${DETAILS.company}`)
    const mailBody = mail.searchParams.get('body') ?? ''
    expect(mailBody).toContain(`Name: ${DETAILS.name}`)
    expect(mailBody).toContain(`Phone: ${DETAILS.phone}`)
    expect(mailBody).toContain('Services: Custom Fabrication, Vehicles & Mobile Tours')
    expect(mailBody).toContain(DETAILS.message)

    await expectInputKept(page)
    await expectNoSuccess(page)
    await expect(submitButton(page)).toBeEnabled()
  })

  test('429: asks the visitor to wait, using the server’s retry time', async ({ page }) => {
    let attempt = 0
    await mockApi(page, async (route) => {
      attempt += 1
      if (attempt === 1) {
        await route.fulfill({
          status: 429,
          headers: { 'Retry-After': '600' },
          json: {
            ok: false,
            code: 'RATE_LIMITED',
            message: `You've sent several inquiries in a short time. Please try again in about 10 minutes, or email us directly at ${FALLBACK_EMAIL}.`,
            fallbackEmail: FALLBACK_EMAIL,
            retryAfterSeconds: 600,
          },
        })
      } else {
        // A proxy or CDN limit: plain text, and only the header says how long to wait.
        await route.fulfill({ status: 429, headers: { 'Retry-After': '120' }, contentType: 'text/plain', body: 'Too Many Requests' })
      }
    })
    await openForm(page)
    await fillForm(page)

    await submitButton(page).click()
    await expect(failureAlert(page)).toContainText('Please wait before sending again')
    await expect(failureAlert(page)).toContainText('Please try again in about 10 minutes')
    await expect(fallbackLink(page)).toBeVisible()

    await submitButton(page).click()
    await expect(failureAlert(page)).toContainText('Please try again in about 2 minutes')
    await expect(failureAlert(page)).toContainText('Please wait before sending again')
    await expectInputKept(page)
    await expectNoSuccess(page)
  })

  const scenarios: { title: string; reply: (route: Route) => Promise<void>; heading: string; text: string }[] = [
    {
      title: '502 delivery failure',
      reply: (route) =>
        route.fulfill({
          status: 502,
          json: {
            ok: false,
            code: 'DELIVERY_FAILED',
            message: `We couldn't send your inquiry just now. Please try again in a moment, or email us directly at ${FALLBACK_EMAIL}.`,
            fallbackEmail: FALLBACK_EMAIL,
          },
        }),
      heading: 'The form is unavailable right now',
      text: "We couldn't send your inquiry just now.",
    },
    {
      title: '500 HTML error page',
      reply: (route) => route.fulfill({ status: 500, contentType: 'text/html', body: '<!doctype html><title>Error</title>' }),
      heading: 'The form is unavailable right now',
      text: 'Something went wrong on our side and your inquiry wasn’t sent.',
    },
    {
      title: 'network failure',
      reply: (route) => route.abort('internetdisconnected'),
      heading: 'The form is unavailable right now',
      text: 'We couldn’t reach our server, so your inquiry wasn’t sent.',
    },
    {
      title: '200 that is not an API answer',
      reply: (route) => route.fulfill({ status: 200, json: { status: 'ok' } }),
      heading: 'The form is unavailable right now',
      text: `email your project details to ${FALLBACK_EMAIL}`,
    },
    {
      title: '400 rejected by spam screening',
      reply: (route) =>
        route.fulfill({
          status: 400,
          json: {
            ok: false,
            code: 'REJECTED',
            message: 'That was quicker than we expected. Please take a moment to review your details, then send the form again.',
            fallbackEmail: FALLBACK_EMAIL,
          },
        }),
      heading: 'We couldn’t send this inquiry',
      text: 'That was quicker than we expected.',
    },
    {
      title: '403 foreign origin',
      reply: (route) =>
        route.fulfill({
          status: 403,
          json: {
            ok: false,
            code: 'FORBIDDEN',
            message: `We couldn't verify where this request came from. Please use the form on our website, or email us directly at ${FALLBACK_EMAIL}.`,
            fallbackEmail: FALLBACK_EMAIL,
          },
        }),
      heading: 'We couldn’t send this inquiry',
      text: "We couldn't verify where this request came from.",
    },
    {
      title: '400 field errors the form cannot show',
      reply: (route) =>
        route.fulfill({
          status: 400,
          json: {
            ok: false,
            code: 'VALIDATION',
            message: 'Please check the highlighted fields and try again.',
            fieldErrors: { website: ['Unexpected value.'] },
            fallbackEmail: FALLBACK_EMAIL,
          },
        }),
      heading: 'We couldn’t send this inquiry',
      text: 'Please check the highlighted fields and try again.',
    },
  ]

  for (const scenario of scenarios) {
    test(`${scenario.title}: no success, input kept, email fallback offered`, async ({ page }) => {
      await mockApi(page, scenario.reply)
      await openForm(page)
      await fillForm(page)
      await submitButton(page).click()

      await expect(failureAlert(page)).toContainText(scenario.heading)
      await expect(failureAlert(page)).toContainText(scenario.text)
      await expect(fallbackLink(page)).toHaveAttribute('href', /^mailto:info@route44\.ca\?subject=/)
      await expectInputKept(page)
      await expectNoSuccess(page)
    })
  }
})

/* -------------------------------------------------------------------------- */
/* Accessibility                                                              */
/* -------------------------------------------------------------------------- */

test.describe('accessibility (axe)', () => {
  test('no serious or critical violations when empty, invalid, failed and sent', async ({ page }) => {
    let reply: Reply = notConfigured
    await mockApi(page, (route) => route.fulfill({ status: reply.status, json: reply.json }))
    await openForm(page, '?service=rentals&reference=Rental%3A%201969%20Volkswagen%20Bus')
    expect(await axeBlocking(page), 'empty form').toEqual([])

    await submitButton(page).click()
    await expect(page.getByLabel('Full name')).toBeFocused()
    expect(await axeBlocking(page), 'with errors').toEqual([])

    await fillForm(page, { services: [] })
    await submitButton(page).click()
    await expect(failureAlert(page)).toBeVisible()
    expect(await axeBlocking(page), 'failed').toEqual([])

    reply = { status: 200, json: { ok: true, message: SENT_MESSAGE } }
    await submitButton(page).click()
    await expect(page.getByRole('heading', { name: 'Inquiry sent.' })).toBeFocused()
    expect(await axeBlocking(page), 'sent').toEqual([])
  })
})

/* -------------------------------------------------------------------------- */
/* Real API                                                                   */
/* -------------------------------------------------------------------------- */

test.describe('real API', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'API behaviour does not depend on the device, so this runs once.')
    await page.setExtraHTTPHeaders({ 'x-forwarded-for': uniqueIp() })
  })

  test('a filled honeypot is refused by the server and never shown as sent', async ({ page }) => {
    test.skip(REMOTE_TARGET, 'Never sends requests to a deployed site.')
    await openForm(page)
    await fillForm(page)
    await page.locator('#inquiry-website').evaluate((input: HTMLInputElement) => {
      input.value = 'https://example.com'
    })

    const response = page.waitForResponse((res) => new URL(res.url()).pathname === '/api/contact')
    await submitButton(page).click()
    expect((await response).status()).toBe(400)

    await expect(failureAlert(page)).toContainText('We couldn’t send this inquiry')
    await expect(failureAlert(page)).toContainText("We couldn't verify this submission.")
    await expectInputKept(page)
    await expectNoSuccess(page)
  })

  test('server validation errors are mapped onto the fields', async ({ page }) => {
    test.skip(REMOTE_TARGET, 'Never sends requests to a deployed site.')
    // Break the outgoing body so that only the server catches the problems.
    await page.route(API, async (route) => {
      const body = route.request().postDataJSON() as Record<string, unknown>
      await route.continue({ postData: JSON.stringify({ ...body, email: 'not-an-email', location: 'X' }) })
    })
    await openForm(page)
    await fillForm(page)

    const response = page.waitForResponse((res) => new URL(res.url()).pathname === '/api/contact')
    await submitButton(page).click()
    expect((await response).status()).toBe(400)

    await expect(page.getByLabel('Email', { exact: true })).toBeFocused()
    await expect(page.locator('#inquiry-email-error')).toContainText('Please enter a valid email address.')
    await expect(page.locator('#inquiry-location-error')).toContainText('Please enter a city or region.')
    await expect(status(page)).toHaveText('2 fields need attention: Email and Project location.')
    await expectNoSuccess(page)
  })

  test('a valid inquiry reaches the mock-mode server and is reported as test mode', async ({ page }) => {
    test.skip(!!BASE_URL, 'Needs the mock-mode server that playwright.config.ts starts (CONTACT_DELIVERY_MODE=mock).')
    await openForm(page)
    const readyAt = Date.now()
    await fillForm(page)
    // The API refuses forms sent less than 2.5 s after they were opened.
    await page.waitForTimeout(Math.max(0, 3_000 - (Date.now() - readyAt)))

    await submitButton(page).click()
    await expect(page.getByRole('heading', { name: 'Test mode.' })).toBeFocused()
    await expect(page.getByText('Test mode — this inquiry was validated but not sent.')).toBeVisible()
  })
})
