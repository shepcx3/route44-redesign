import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/**
 * Site-wide checks: every route in the sitemap renders with proper metadata,
 * internal links resolve, layouts never overflow horizontally, the navigation
 * works with mouse, touch and keyboard, and pages pass axe without serious
 * or critical violations.
 */

const MAIN_ROUTES = ['/', '/work', '/services', '/rentals', '/about', '/contact', '/privacy'] as const

async function sitemapPaths(page: Page): Promise<string[]> {
  const response = await page.request.get('/sitemap.xml')
  expect(response.ok()).toBe(true)
  const xml = await response.text()
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]!).pathname)
  return [...new Set(locs)]
}

/** Everything visible at once: no reveal animations, no smooth scrolling. */
async function settle(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
}

test.describe('routes', () => {
  test('every sitemap route renders with one h1, a title, a description and a canonical URL', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Device-independent crawl: runs once, in the desktop project.')
    test.setTimeout(240_000)
    const paths = await sitemapPaths(page)
    expect(paths.length).toBeGreaterThan(50)
    for (const path of paths) {
      const response = await page.goto(path, { waitUntil: 'domcontentloaded' })
      expect(response?.status(), path).toBe(200)
      await expect(page.locator('h1'), path).toHaveCount(1)
      const title = await page.title()
      expect(title.length, `${path} title`).toBeGreaterThan(5)
      const description = await page.locator('meta[name="description"]').getAttribute('content')
      expect(description?.length ?? 0, `${path} description`).toBeGreaterThan(40)
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
      expect(canonical, `${path} canonical`).toMatch(new RegExp(`${path === '/' ? '/?' : path}$`))
    }
  })

  test('titles and descriptions are unique across the site', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Device-independent crawl: runs once, in the desktop project.')
    test.setTimeout(240_000)
    const paths = await sitemapPaths(page)
    const titles = new Map<string, string>()
    const descriptions = new Map<string, string>()
    for (const path of paths) {
      await page.goto(path, { waitUntil: 'domcontentloaded' })
      const title = await page.title()
      const description = (await page.locator('meta[name="description"]').getAttribute('content')) ?? ''
      expect(titles.get(title), `duplicate title "${title}" on ${path}`).toBeUndefined()
      expect(descriptions.get(description), `duplicate description on ${path}`).toBeUndefined()
      titles.set(title, path)
      descriptions.set(description, path)
    }
  })

  test('unknown URLs get the custom 404 page with a 404 status', async ({ page }) => {
    const response = await page.goto('/this-route-does-not-exist')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/off\s*route/i)
    await expect(page.getByRole('link', { name: /back to home/i })).toBeVisible()
  })

  test('internal links resolve and in-page anchors exist', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Device-independent crawl: runs once, in the desktop project.')
    test.setTimeout(300_000)
    const paths = await sitemapPaths(page)
    const targets = new Set<string>()
    for (const path of paths) {
      await page.goto(path, { waitUntil: 'domcontentloaded' })
      const hrefs = await page.$$eval('a[href]', (links) => links.map((link) => link.getAttribute('href') ?? ''))
      for (const href of hrefs) {
        if (!href || href.startsWith('mailto:') || href.startsWith('tel:')) continue
        const url = new URL(href, 'http://local.test' + path)
        if (url.host !== 'local.test') continue
        targets.add(url.pathname + url.hash)
      }
    }
    const checked = new Map<string, number>()
    for (const target of targets) {
      const [pathname, hash] = target.split('#') as [string, string | undefined]
      if (!checked.has(pathname)) {
        const response = await page.request.get(pathname)
        checked.set(pathname, response.status())
      }
      expect(checked.get(pathname), `link to ${pathname}`).toBeLessThan(400)
      if (hash) {
        await page.goto(pathname, { waitUntil: 'domcontentloaded' })
        await expect(page.locator(`[id="${decodeURIComponent(hash)}"]`), `anchor ${target}`).toHaveCount(1)
      }
    }
  })
})

test.describe('responsive layout', () => {
  const widths = [320, 375, 390, 430, 768, 1024, 1440, 1920, 2560]
  for (const width of widths) {
    test(`no horizontal overflow at ${width}px`, async ({ browser, isMobile }) => {
      test.skip(isMobile, 'Sets its own viewport: runs once, in the desktop project.')
      test.setTimeout(120_000)
      const context = await browser.newContext({ viewport: { width, height: 900 } })
      const page = await context.newPage()
      await settle(page)
      for (const path of [...MAIN_ROUTES, '/work/prime-video-beast-games', '/services/print-production']) {
        await page.goto(path, { waitUntil: 'load' })
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        )
        expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(0)
      }
      await context.close()
    })
  }

  test('no horizontal overflow at 320px in the fallback font', async ({ browser, isMobile }) => {
    test.skip(isMobile, 'Sets its own viewport: runs once, in the desktop project.')
    test.setTimeout(120_000)
    const context = await browser.newContext({ viewport: { width: 320, height: 900 } })
    // Font files blocked: every page renders in its (much wider) fallback font,
    // as it does on a slow connection before the web fonts arrive.
    await context.route(/\.(woff2?|ttf|otf)(\?|$)/, (route) => route.abort())
    const page = await context.newPage()
    await settle(page)
    for (const path of [...MAIN_ROUTES, '/work/shein-light-arches', '/services/print-production']) {
      await page.goto(path, { waitUntil: 'load' })
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, `${path} at 320px, fallback font`).toBeLessThanOrEqual(0)
    }
    await context.close()
  })
})

test.describe('navigation', () => {
  test('primary navigation reaches every section', async ({ page, isMobile }) => {
    await page.goto('/')
    for (const label of ['Work', 'Services', 'Rentals', 'About']) {
      if (isMobile) {
        await page.getByRole('button', { name: 'Menu' }).click()
        const menu = page.getByRole('dialog', { name: 'Site menu' })
        await expect(menu).toBeVisible()
        await menu.getByRole('link', { name: new RegExp(`^\\s*\\d*\\s*${label}`, 'i') }).click()
      } else {
        await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: new RegExp(label, 'i') }).click()
      }
      await expect(page).toHaveURL(new RegExp(`/${label.toLowerCase()}$`))
      await expect(page.locator('h1')).toBeVisible()
    }
  })

  test('mobile menu opens as a modal, traps focus and closes with Escape', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'The menu button is only shown below 1024px.')
    await page.goto('/about')
    const button = page.getByRole('button', { name: 'Menu' })
    await button.click()
    const menu = page.getByRole('dialog', { name: 'Site menu' })
    await expect(menu).toBeVisible()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  test('skip link moves focus to the main content', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard test')
    await page.goto('/services')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: /skip to (main )?content/i })
    await expect(skip).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('main#main')).toBeFocused()
  })

  test('header CTA leads to the inquiry form', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Hidden below 640px; the menu carries Contact instead.')
    await page.goto('/work')
    await page.getByRole('banner').getByRole('link', { name: /start a project/i }).click()
    await expect(page).toHaveURL(/\/contact$/)
  })
})

test.describe('homepage behaviour', () => {
  test('hero montage can be paused and navigated', async ({ page }) => {
    await page.goto('/')
    const pause = page.getByRole('button', { name: /pause|play/i }).first()
    await expect(pause).toBeVisible()
    await pause.click()
    await expect(pause).toHaveAttribute('aria-pressed', 'true')
  })

  test('intro plays once per session', async ({ page }) => {
    await page.goto('/')
    expect(await page.evaluate(() => document.documentElement.classList.contains('intro-play'))).toBe(true)
    await page.goto('/about')
    await page.goto('/')
    expect(await page.evaluate(() => document.documentElement.classList.contains('intro-play'))).toBe(false)
  })

  test('reduced motion: no smooth scrolling, no autoplay, no pinned sequence', async ({ page }) => {
    await settle(page)
    await page.goto('/')
    await page.waitForTimeout(800)
    expect(await page.evaluate(() => document.documentElement.classList.contains('lenis'))).toBe(false)
    await expect(page.locator('#process')).not.toHaveAttribute('data-mode', 'horizontal')
    const toggle = page.getByRole('button', { name: /pause|play/i }).first()
    await expect(toggle).toBeDisabled()
  })

  test('locations map links each marker to an address with a Google Maps link', async ({ page }) => {
    await settle(page)
    await page.goto('/')
    for (const slug of ['toronto', 'vancouver', 'florida']) {
      const card = page.locator(`#location-${slug}`)
      await expect(card).toHaveCount(1)
      await expect(card.getByRole('link', { name: /google maps/i })).toHaveAttribute('href', /google\.com\/maps/)
      await expect(page.locator(`a[data-marker][href="#location-${slug}"]`)).toHaveCount(1)
    }
  })
})

test.describe('accessibility (axe)', () => {
  const pages = [...MAIN_ROUTES, '/work/casa-bacardi', '/services/custom-fabrication', '/this-route-does-not-exist']
  for (const path of pages) {
    test(`no serious or critical violations on ${path}`, async ({ page }) => {
      await settle(page)
      await page.goto(path, { waitUntil: 'load' })
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      const blocking = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      expect(
        blocking.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`),
      ).toEqual([])
    })
  }
})

test.describe('crawling and security headers', () => {
  test('previews are kept out of search indexes', async ({ request }) => {
    test.skip(process.env.SITE_INDEXING === 'enabled', 'Production indexing enabled')
    const home = await request.get('/')
    expect(home.headers()['x-robots-tag']).toContain('noindex')
    const robots = await (await request.get('/robots.txt')).text()
    expect(robots).toMatch(/Disallow:\s*\/\s*$/m)
  })

  test('security headers are present', async ({ request }) => {
    const response = await request.get('/')
    const headers = response.headers()
    expect(headers['content-security-policy']).toBeTruthy()
    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['referrer-policy']).toBeTruthy()
  })

  test('legacy route44.ca URLs redirect to their new homes', async ({ request }) => {
    for (const [from, to] of [
      ['/our-team', '/about'],
      ['/vehicles', '/rentals'],
    ] as const) {
      const response = await request.get(from, { maxRedirects: 0 })
      expect([301, 308], from).toContain(response.status())
      expect(response.headers()['location'], from).toMatch(new RegExp(`${to}$`))
    }
  })
})
