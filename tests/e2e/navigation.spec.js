import { expect, test } from '@playwright/test'

const routes = [
  '/',
  '/explore',
  '/explore/foundations',
  '/explore/tokens',
  '/explore/components',
  '/explore/community',
  '/studio',
  '/docs',
]

for (const route of routes) {
  test(`renders ${route} without a runtime error`, async ({ page }) => {
    const pageErrors = []
    page.on('pageerror', error => pageErrors.push(error.message))

    await page.goto(route)
    await expect(page.locator('main')).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
    expect(pageErrors).toEqual([])
  })
}

test('primary navigation reaches the library and studio', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /explore library/i }).first().click()
  await expect(page).toHaveURL(url => url.pathname === '/explore')
  await expect(page.getByRole('main')).toBeVisible()

  await page.goto('/')
  await page.getByRole('link', { name: /open studio/i }).first().click()
  await expect(page).toHaveURL(url => url.pathname === '/studio')
  await expect(page.locator('main')).toBeVisible()
})
