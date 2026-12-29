import { expect, test } from '@playwright/test'

async function waitForStableScroll(page) {
  return page.evaluate(async () => {
    await document.fonts.ready

    let previous = window.scrollY
    let stableFrames = 0

    for (let frame = 0; frame < 120; frame++) {
      await new Promise(resolve => requestAnimationFrame(resolve))

      const current = window.scrollY

      if (current === previous) {
        stableFrames++
      } else {
        stableFrames = 0
      }

      if (stableFrames >= 5) {
        return current
      }

      previous = current
    }

    throw new Error('Scroll position did not stabilize')
  })
}

test('new routes start at the top and history restores both entries', async ({ page }) => {
  await page.goto('/')

  const docs = page.locator('.home-contact-links a[href="/docs"]')
  const scrollY = () => page.evaluate(() => window.scrollY)

  await expect(docs).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  await docs.focus()

  await expect.poll(scrollY).toBeGreaterThan(0)
  const homeY = await waitForStableScroll(page)

  await page.keyboard.press('Enter')

  await expect(page.locator('.docs-page')).toBeFocused()
  await expect.poll(scrollY).toBe(0)

  await page.mouse.wheel(0, 320)
  await expect.poll(scrollY).toBeGreaterThan(0)

  const docsY = await waitForStableScroll(page)

  await page.goBack()

  await expect(page.locator('.landing-page')).toBeVisible()
  await expect.poll(scrollY).toBe(homeY)
  expect(await waitForStableScroll(page)).toBe(homeY)

  await page.goForward()

  await expect(page.locator('.docs-page')).toBeVisible()
  await expect.poll(scrollY).toBe(docsY)
  expect(await waitForStableScroll(page)).toBe(docsY)
})

test('reduced motion skips the fade and Studio survives refresh', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  await page.getByRole('link', { name: /open studio/i }).first().click()

  const studio = page.locator('.atria-builder')

  await expect(studio).toBeVisible()
  expect(await studio.evaluate(node => node.style.opacity)).toBe('')

  await page.reload()
  await expect(studio).toBeVisible()
})