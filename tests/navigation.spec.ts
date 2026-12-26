import { expect, test, type Locator, type Page } from '@playwright/test'

function primaryNav(page: Page) {
  return page.getByRole('navigation', { name: 'Primary navigation' })
}

async function expectBelowHeader(page: Page, heading: Locator) {
  await expect.poll(async () => {
    const header = await page.getByRole('banner').boundingBox()
    const target = await heading.boundingBox()
    return !!header && !!target
      && target.y >= header.y + header.height
      && target.y + target.height <= (page.viewportSize()?.height ?? 0)
  }).toBe(true)
}

test('opens the photo-banner About Me section by keyboard from the Gallery', async ({ page }) => {
  await page.goto('/?page=gallery')
  await expect(page.getByRole('heading', { name: 'Gallery', exact: true })).toBeVisible()

  await primaryNav(page).getByRole('link', { name: 'About Me' }).press('Enter')

  await expect(page).toHaveURL(/\/#about-me$/)
  const about = page.getByRole('region', { name: 'Aadithya Venkatanarayanan' })
  await expect(about).toBeFocused()
  await expectBelowHeader(page, about.getByRole('heading'))
  await expect(about.getByText('I’m Aadithya, a PNW-based engineer and photographer.')).toBeVisible()
})

test('shows the new visual essays with their full story copy', async ({ page }) => {
  await page.goto('/?page=stories')

  for (const title of [
    'When Rainier Turns Red',
    'Above the Cloudline',
    'Seattle Between Hours',
    'The Brief Gold of Larch Season',
  ]) {
    const story = page.locator('.story-essay').filter({
      has: page.getByRole('heading', { name: title, exact: true }),
    })
    await expect(story).toBeVisible()
    await expect(story.locator('.story-essay-passage')).not.toBeEmpty()
    await expect(story.locator('.story-essay-closing')).not.toBeEmpty()
  }
})

test('opens a new filmstrip photo and lists it in its gallery category', async ({ page }) => {
  await page.goto('/')
  const photo = 'View fullsize Green Banks of Rainbow Falls'

  await page.getByRole('region', { name: 'Gallery' }).getByRole('button', { name: photo }).click()
  const viewer = page.getByRole('dialog')
  await expect(viewer.getByRole('img', { name: /waterfall drops/ })).toBeVisible()
  await viewer.getByRole('button', { name: 'Close photo' }).click()

  await primaryNav(page).getByRole('button', { name: 'Gallery' }).click()
  await page.getByRole('button', { name: 'Hawaiʻi & Tropics' }).click()
  await expect(page.getByRole('button', { name: photo })).toBeVisible()
  await expect(page.getByRole('button', { name: 'View fullsize Burrard Bridge After Dark' })).toHaveCount(0)
})

test.describe('narrow touch navigation', () => {
  test.use({ viewport: { width: 320, height: 800 }, hasTouch: true })

  test('keeps the added homepage covers reachable on a narrow phone', async ({ page }) => {
    await page.goto('/')
    const covers = page.getByRole('group', { name: 'Choose featured slide' })
    for (const title of [
      'Last Light on Okanagan Lake',
      'Celebration of Light Over English Bay',
      'Alpenglow Across the Water',
      'A Thread of Gold',
    ]) {
      const cover = covers.getByRole('button', { name: new RegExp(title) })
      await expect(cover).toBeInViewport({ ratio: 1 })
      await cover.tap()
      await expect(cover).toHaveAttribute('aria-pressed', 'true')
      await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
    }

    const canyon = page.getByRole('img', { name: /golden light winds between dark red sandstone/ })
    await expect.poll(() => canyon.evaluate(img => img instanceof HTMLImageElement && img.naturalWidth > 0))
      .toBe(true)
  })

  for (const viewport of [{ width: 320, height: 568 }, { width: 667, height: 375 }]) {
    test(`keeps carousel controls clear of the photo button at ${viewport.width}×${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto('/')

      await page.getByRole('button', { name: /Slide \d+: Celebration of Light Over English Bay/ }).tap()
      await expect(page.getByRole('heading', { name: 'Celebration of Light Over English Bay' })).toBeVisible()
      const fullsize = page.getByRole('button', { name: 'View Fullsize', exact: true })
      const controls = page.getByRole('group', { name: 'Choose featured slide' })
      await expect.poll(async () => {
        const button = await fullsize.boundingBox()
        const dots = await controls.boundingBox()
        return !!button && !!dots && button.y + button.height <= dots.y
      }).toBe(true)

      await fullsize.tap()
      await expect(page.getByRole('dialog', { name: 'Celebration of Light Over English Bay' })).toBeVisible()
    })
  }

  test('opens Gear below the header and restores the section on reload', async ({ page }) => {
    await page.goto('/')
    const link = primaryNav(page).getByRole('link', { name: 'Gear', exact: true })
    await expect(link).toBeInViewport({ ratio: 1 })
    await link.tap()

    await expect(page).toHaveURL(/\/#gear$/)
    const gear = page.getByRole('region', { name: 'Camera & lenses' })
    const heading = gear.getByRole('heading', { name: 'Camera & lenses' })
    await expectBelowHeader(page, heading)

    await page.reload()
    await expect(gear).toBeFocused()
    await expectBelowHeader(page, heading)
  })
})
