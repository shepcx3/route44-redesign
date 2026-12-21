import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/**
 * /services, /services/[slug] and /rentals: the service index links, the
 * detail page's inquiry prefill, FAQ disclosure and JSON-LD, and the rentals
 * catalogue's category filter (URL sync, deep links, pre-hydration state),
 * gallery and per-asset actions.
 */

/** Everything visible at once: no reveal animations, no smooth scrolling, no view transitions. */
async function settle(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
}

/** The filter and gallery answer clicks once React has hydrated; by then the catalogue's boot script is gone. */
async function hydrated(page: Page) {
  await page.waitForFunction(() => document.querySelector('main script:not([type])') === null)
}

const listings = (page: Page) => page.locator('main article[id]')
/** Rental slugs can start with a digit ("1969-volkswagen-bus"), which a `#id` CSS selector cannot. */
const asset = (page: Page, slug: string) => page.locator(`[id="${slug}"]`)
const filter = (page: Page, name: RegExp) =>
  page.getByRole('group', { name: 'Filter rentals by category' }).getByRole('button', { name })

test.describe('services', () => {
  test('the index lists all eight services, Rentals pointing at /rentals', async ({ page }) => {
    await settle(page)
    await page.goto('/services')
    await expect(page.locator('main li[id^="service-"]')).toHaveCount(8)
    await expect(page.locator('#service-print-production a').first()).toHaveAttribute(
      'href',
      '/services/print-production',
    )
    await expect(page.locator('#service-rentals a').first()).toHaveAttribute('href', '/rentals')
  })

  test('a service page prefills the inquiry, opens its FAQs and describes itself in JSON-LD', async ({ page }) => {
    await settle(page)
    await page.goto('/services/print-production')
    await expect(page.locator('h1')).toContainText(/print/i)

    const start = page.getByRole('main').getByRole('link', { name: 'Start a project' }).first()
    await expect(start).toHaveAttribute('href', /\/contact\?service=print-production/)

    const faq = page.locator('details.r44-faq').first()
    await expect(faq).not.toHaveAttribute('open')
    await faq.locator('summary').click()
    await expect(faq).toHaveAttribute('open', '')
    await expect(faq.locator('p').first()).toBeVisible()

    const types = await page.$$eval('script[type="application/ld+json"]', (scripts) =>
      scripts.flatMap((script) => {
        const data = JSON.parse(script.textContent ?? '{}')
        const nodes = Array.isArray(data['@graph']) ? data['@graph'] : [data]
        return nodes.map((node: { '@type'?: string }) => node['@type'])
      }),
    )
    expect(types.filter((type) => type === 'Service')).toHaveLength(1)
    expect(types.filter((type) => type === 'BreadcrumbList')).toHaveLength(1)

    const pager = page.getByRole('navigation', { name: 'More services' })
    await expect(pager.locator('a[rel="prev"]')).toHaveAttribute('href', '/services/design-engineering')
    await expect(pager.locator('a[rel="next"]')).toHaveAttribute('href', '/services/custom-fabrication')
  })

  test('the vehicles page links across to rentals', async ({ page }) => {
    await settle(page)
    await page.goto('/services/vehicles-mobile-tours')
    await expect(page.getByRole('link', { name: 'Browse rentals' })).toHaveAttribute('href', '/rentals')
  })
})

test.describe('rentals catalogue', () => {
  test('server-renders the complete list with an availability inquiry per asset', async ({ page }) => {
    await settle(page)
    await page.goto('/rentals')
    await expect(listings(page)).toHaveCount(36)
    await expect(filter(page, /^All/)).toHaveAttribute('aria-pressed', 'true')

    const bus = asset(page, '1969-volkswagen-bus')
    await expect(bus.getByRole('link', { name: /check availability for the 1969 volkswagen bus/i })).toHaveAttribute(
      'href',
      /\/contact\?service=rentals&reference=Rental/,
    )
    const template = bus.getByRole('link', { name: /download wrap template/i })
    await expect(template).toHaveAttribute('target', '_blank')
    await expect(template).toHaveAttribute('rel', /noopener/)

    // Assets without approved photography get a typographic plate, not an image.
    await expect(asset(page, '26ft-airstream').locator('img')).toHaveCount(0)
    await expect(asset(page, '26ft-airstream')).toContainText(/photo on request/i)
  })

  test('the category filter narrows the list and keeps the URL in sync', async ({ page }) => {
    await settle(page)
    await page.goto('/rentals')
    await hydrated(page)
    await filter(page, /^Vehicles/).click()
    await expect(page).toHaveURL(/\/rentals\?category=vehicles$/)
    await expect(listings(page)).toHaveCount(15)
    await expect(filter(page, /^Vehicles/)).toHaveAttribute('aria-pressed', 'true')
    await expect(filter(page, /^All/)).toHaveAttribute('aria-pressed', 'false')

    await filter(page, /^All/).click()
    await expect(page).toHaveURL(/\/rentals$/)
    await expect(listings(page)).toHaveCount(36)
  })

  test('a shared ?category= link opens filtered', async ({ page }) => {
    await settle(page)
    await page.goto('/rentals?category=containers')
    await expect(listings(page)).toHaveCount(6)
    await expect(filter(page, /^Containers/)).toHaveAttribute('aria-pressed', 'true')
    // An unknown category falls back to the complete list.
    await page.goto('/rentals?category=spaceships')
    await expect(listings(page)).toHaveCount(36)
  })

  test('on a narrow screen the pressed category is scrolled into view inside the filter strip', async ({ page }) => {
    await settle(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/rentals?category=additional')
    const pressed = filter(page, /^Bars, games/i)
    await expect(pressed).toHaveAttribute('aria-pressed', 'true')
    await expect
      .poll(async () => {
        const box = await pressed.boundingBox()
        return box !== null && box.x >= 0 && box.x + box.width <= 390
      })
      .toBe(true)
  })

  test('before hydration, ?category= is already applied (no flash of the full list)', async ({ page }) => {
    await settle(page)
    await page.route(/\/_next\/static\/chunks\/.*\.js/, (route) => route.abort())
    await page.goto('/rentals?category=trailers', { waitUntil: 'domcontentloaded' })
    const visible = await page.$$eval('[data-rental-category]', (sections) =>
      sections
        .filter((section) => section instanceof HTMLElement && section.offsetParent !== null)
        .map((section) => section.dataset.rentalCategory),
    )
    expect(visible).toEqual(['trailers'])
  })

  test('/rentals#<slug> lands on the asset, clear of the header and filter bar', async ({ page }) => {
    await settle(page)
    await page.goto('/rentals#1969-volkswagen-bus')
    const bus = asset(page, '1969-volkswagen-bus')
    await expect(bus).toBeInViewport()
    const [busTop, barBottom] = await page.evaluate(() => [
      document.getElementById('1969-volkswagen-bus')!.getBoundingClientRect().top,
      document.querySelector('.r44-rental-bar')!.getBoundingClientRect().bottom,
    ])
    expect(busTop).toBeGreaterThanOrEqual(barBottom)
  })

  test('the multi-photo gallery steps through its photos', async ({ page }) => {
    await settle(page)
    await page.goto('/rentals#event-cubes')
    await hydrated(page)
    const cubes = asset(page, 'event-cubes')
    const track = cubes.locator('[aria-roledescription="carousel"]')
    await expect(cubes.getByRole('button', { name: 'Previous photo' })).toHaveAttribute('aria-disabled', 'true')
    await cubes.getByRole('button', { name: 'Next photo' }).click()
    await expect.poll(() => track.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
    await expect(cubes.getByRole('button', { name: 'Previous photo' })).toHaveAttribute('aria-disabled', 'false')
  })
})

test.describe('accessibility (axe): services and rentals', () => {
  for (const path of ['/services/print-production', '/services/vehicles-mobile-tours', '/rentals?category=vehicles']) {
    test(`no serious or critical violations on ${path}`, async ({ page }) => {
      await settle(page)
      await page.goto(path, { waitUntil: 'load' })
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      const blocking = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      expect(
        blocking.map(
          (v) =>
            `${v.id}: ${v.nodes
              .map((n) => n.target.join(' '))
              .slice(0, 3)
              .join(' | ')}`,
        ),
      ).toEqual([])
    })
  }
})
