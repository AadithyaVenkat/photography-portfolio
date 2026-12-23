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

test.describe('narrow touch navigation', () => {
  test.use({ viewport: { width: 320, height: 800 }, hasTouch: true })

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
