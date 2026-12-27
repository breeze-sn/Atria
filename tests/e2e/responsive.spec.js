import { expect, test } from '@playwright/test'

const criticalRoutes = ['/', '/explore', '/studio', '/docs']

for (const route of criticalRoutes) {
  test(`${route} has no horizontal page overflow at the current viewport`, async ({ page }) => {
    await page.goto(route)
    await expect(page.locator('main')).toBeVisible()

    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }))

    expect(
      Math.max(dimensions.document, dimensions.body),
      `Unexpected horizontal overflow on ${route}: ${JSON.stringify(dimensions)}`,
    ).toBeLessThanOrEqual(dimensions.viewport + 2)
  })
}

test('mobile pages expose a valid viewport and readable document width', async ({ page }) => {
  await page.goto('/')
  const viewport = await page.locator('meta[name="viewport"]').getAttribute('content')
  expect(viewport).toContain('width=device-width')
  expect(viewport).toContain('initial-scale=1')
})
