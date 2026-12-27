import { expect, test } from '@playwright/test'

const routes = [
  { path: '/', heading: /make your system/i },
  { path: '/explore', heading: /good design/i },
  { path: '/explore/foundations', heading: /foundation|colour|color/i },
  { path: '/explore/tokens', heading: /token/i },
  { path: '/explore/components', heading: /component/i },
  { path: '/explore/community', heading: /community/i },
  { path: '/studio', heading: /studio|component|canvas/i },
  { path: '/docs', heading: /understand the system/i },
]

for (const route of routes) {
  test(`renders ${route.path} without a runtime error`, async ({ page }) => {
    const pageErrors = []
    page.on('pageerror', error => pageErrors.push(error.message))

    await page.goto(route.path)
    await expect(page.locator('main')).toBeVisible()
    await expect(page.getByRole('heading', { name: route.heading }).first()).toBeVisible()
    expect(pageErrors).toEqual([])
  })
}

test('primary navigation reaches the library and studio', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /explore library/i }).first().click()
  await expect(page).toHaveURL(/\/explore$/)
  await expect(page.getByRole('main')).toBeVisible()

  await page.goto('/')
  await page.getByRole('link', { name: /open studio/i }).first().click()
  await expect(page).toHaveURL(/\/studio$/)
  await expect(page.locator('main')).toBeVisible()
})
