import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/**
 * Portfolio: the archive (/work) filters, layouts and URL state, and the case
 * study pages with their figure lightbox.
 */

const TOTAL = 47

async function stillMotion(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
}

function filterButton(page: Page, name: RegExp) {
  return page.getByRole('group', { name: 'Filter projects by discipline' }).getByRole('button', { name })
}

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(0)
}

test.describe('archive without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the default archive is complete in the server HTML', async ({ page }) => {
    await page.goto('/work')
    await expect(page.locator('h1')).toHaveCount(1)
    const grid = page.locator('section[aria-labelledby="archive-title"] ul')
    await expect(grid.locator(':scope > li')).toHaveCount(TOTAL)
    await expect(grid.locator('a[href^="/work/"]')).toHaveCount(TOTAL)
    // Controls need JavaScript, so they stay hidden.
    await expect(page.getByRole('group', { name: 'Filter projects by discipline' })).toBeHidden()
  })
})

test.describe('archive', () => {
  test('filters by discipline, switches layout and keeps both in the URL', async ({ page }) => {
    await stillMotion(page)
    await page.goto('/work')
    const historyLength = await page.evaluate(() => history.length)

    const fabrication = filterButton(page, /^Fabrication/)
    await expect(fabrication).toHaveAttribute('aria-pressed', 'false')
    const count = Number((await fabrication.innerText()).match(/\d+/)?.[0])
    expect(count).toBeGreaterThan(0)

    await fabrication.click()
    await expect(fabrication).toHaveAttribute('aria-pressed', 'true')
    await expect(filterButton(page, /^All work/)).toHaveAttribute('aria-pressed', 'false')
    await expect(page).toHaveURL(/\/work\?category=fabrication$/)
    await expect(page.locator('section[aria-labelledby="archive-title"] ul > li')).toHaveCount(count)
    await expect(page.locator('[aria-live="polite"]').filter({ hasText: 'projects in Fabrication' })).toHaveText(
      `${count} projects in Fabrication, shown as a grid.`,
    )

    await page.getByRole('group', { name: 'Layout' }).getByRole('button', { name: 'List' }).click()
    await expect(page).toHaveURL(/\/work\?category=fabrication&view=list$/)
    await expect(page.locator('section[aria-labelledby="archive-title"] ol > li')).toHaveCount(count)

    // Filtering replaces the URL rather than stacking history entries.
    expect(await page.evaluate(() => history.length)).toBe(historyLength)

    // A shared URL opens in the same state.
    await page.reload()
    await expect(filterButton(page, /^Fabrication/)).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: 'List' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('section[aria-labelledby="archive-title"] ol > li')).toHaveCount(count)
    await noHorizontalOverflow(page)
  })

  test('filters work from the keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard path checked on desktop.')
    await stillMotion(page)
    await page.goto('/work')
    const vehicles = filterButton(page, /^Vehicles/)
    await vehicles.focus()
    await page.keyboard.press('Enter')
    await expect(vehicles).toHaveAttribute('aria-pressed', 'true')
    await expect(page).toHaveURL(/category=vehicles/)
    await expect(vehicles).toBeFocused()
  })

  test('list view passes axe and fits a 320px screen', async ({ page }) => {
    await stillMotion(page)
    await page.setViewportSize({ width: 320, height: 720 })
    await page.goto('/work?view=list')
    await expect(page.getByRole('button', { name: 'List' })).toHaveAttribute('aria-pressed', 'true')
    await noHorizontalOverflow(page)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
  })
})

test.describe('case study', () => {
  test('facts link to the filtered archive, services and a prefilled inquiry', async ({ page }) => {
    await page.goto('/work/casa-bacardi')
    await expect(page.locator('h1')).toHaveText('Casa Bacardí')
    const facts = page.locator('dl')
    await expect(facts.getByRole('link', { name: 'Vehicles', exact: true })).toHaveAttribute('href', '/work?category=vehicles')
    await expect(facts.getByRole('link', { name: 'Experiential Activations', exact: true })).toHaveAttribute(
      'href',
      '/services/experiential-activations',
    )
    const cta = page.getByRole('link', { name: /Start a similar project/ })
    const href = (await cta.getAttribute('href')) ?? ''
    expect(new URL(href, 'http://x').searchParams.get('reference')).toBe('Similar to: Bacardí — Casa Bacardí')

    const json = await page.locator('script[type="application/ld+json"]').allTextContents()
    expect(json.some((text) => text.includes('"@type":"CreativeWork"'))).toBe(true)
    expect(json.filter((text) => text.includes('"@type":"BreadcrumbList"'))).toHaveLength(1)
  })

  test('lightbox: focus, keys, counter and scroll lock', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard path checked on desktop; swipe is covered below.')
    await stillMotion(page)
    await page.goto('/work/casa-bacardi')
    const opener = page.getByRole('button', { name: 'Enlarge figure 01' })
    await opener.click()

    const dialog = page.getByRole('dialog', { name: /Figures/ })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused()
    await expect(dialog.locator('[aria-live="polite"]')).toContainText('Fig. 01 of 02')
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden')

    await page.keyboard.press('ArrowRight')
    await expect(dialog.locator('[aria-live="polite"]')).toContainText('Fig. 02 of 02')
    await page.keyboard.press('ArrowRight')
    await expect(dialog.locator('[aria-live="polite"]')).toContainText('Fig. 01 of 02')
    await page.keyboard.press('End')
    await expect(dialog.locator('[aria-live="polite"]')).toContainText('Fig. 02 of 02')

    const results = await new AxeBuilder({ page }).include('dialog').analyze()
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(serious.map((v) => v.id)).toEqual([])

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(opener).toBeFocused()
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('')
  })

  test('lightbox: swipe moves between figures on touch', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Touch only.')
    await stillMotion(page)
    await page.goto('/work/aperol-spritz')
    await page.getByRole('button', { name: 'Enlarge figure 01' }).click()
    const dialog = page.getByRole('dialog', { name: /Figures/ })
    await expect(dialog.locator('[aria-live="polite"]')).toContainText('Fig. 01 of 04')

    const stage = dialog.locator('[class*="container-type:size"]')
    const box = (await stage.boundingBox())!
    const y = box.y + box.height / 2
    const swipe = async (from: number, to: number) => {
      await stage.dispatchEvent('pointerdown', { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: from, clientY: y })
      for (const x of [from + (to - from) / 3, from + ((to - from) * 2) / 3, to]) {
        await stage.dispatchEvent('pointermove', { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y })
      }
      await stage.dispatchEvent('pointerup', { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: to, clientY: y })
    }
    await swipe(box.x + box.width * 0.8, box.x + box.width * 0.2)
    await expect(dialog.locator('[aria-live="polite"]')).toContainText('Fig. 02 of 04')
    await swipe(box.x + box.width * 0.2, box.x + box.width * 0.8)
    await expect(dialog.locator('[aria-live="polite"]')).toContainText('Fig. 01 of 04')

    await dialog.getByRole('button', { name: 'Next figure' }).click()
    await expect(dialog.locator('[aria-live="polite"]')).toContainText('Fig. 02 of 04')
    await dialog.getByRole('button', { name: 'Close' }).click()
    await expect(dialog).toBeHidden()
  })

  for (const slug of ['prime-video-beast-games', 'corona-beach-bar', 'aperol-spritz']) {
    test(`${slug} fits 320px and passes axe`, async ({ page }) => {
      await stillMotion(page)
      await page.setViewportSize({ width: 320, height: 720 })
      await page.goto(`/work/${slug}`)
      await expect(page.locator('h1')).toHaveCount(1)
      await noHorizontalOverflow(page)
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
    })
  }
})
