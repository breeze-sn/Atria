import { test, expect } from '@playwright/test'

test('token dialog traps focus, reports blocked copy and returns focus', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => { throw new Error('Denied') } },
    })
  })
  await page.goto('/explore/tokens')
  const trigger = page.getByRole('button', { name: /Open token/ }).first()
  await trigger.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('button', { name: 'Close token details' })).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  const copy = dialog.getByRole('button', { name: 'Copy CSS' })
  await expect(copy).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(dialog.locator('[aria-live="polite"]')).toContainText('Copy failed')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})

test('selection enables bulk copy with visible motion-free feedback', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async value => { window.copiedText = value } },
    })
  })
  await page.goto('/explore/tokens')
  const copy = page.getByRole('button', { name: /Copy selected CSS/ })
  await expect(copy).toBeDisabled()
  await page.getByRole('checkbox', { name: /^Select / }).first().check()
  await expect(copy).toBeEnabled()
  await expect(copy).toHaveCSS('transition-duration', '0s')
  await copy.click()
  await expect(page.locator('.action-feedback')).toHaveText('Copied to clipboard')
  expect(await page.evaluate(() => window.copiedText)).toContain('--atria-')
})

test('token export reports the requested file', async ({ page }) => {
  await page.goto('/explore/tokens')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'JSON', exact: true }).click()
  expect((await download).suggestedFilename()).toBe('atria-tokens.json')
  await expect(page.locator('.action-feedback')).toContainText('Download started for atria-tokens.json')
})

test('builder preserves drag targets and canvas keyboard feedback', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Pointer drag requires the desktop library and canvas side by side')
  await page.goto('/studio')
  const item = page.locator('.builder-add-item').first()
  await expect(item).toBeVisible()
  const before = await item.boundingBox()
  await item.hover()
  await expect(item).toHaveCSS('transform', 'none')
  expect(await item.boundingBox()).toEqual(before)
  const count = page.locator('.builder-canvas-head b').first()
  const initial = parseInt(await count.innerText(), 10)
  await item.dragTo(page.locator('.builder-canvas-scroll'))
  await expect(count).toHaveText(new RegExp('^' + (initial + 1) + ' COMPONENT'))
  const picker = page.getByRole('button', { name: 'Screen background color' })
  await picker.click()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Escape')
  await expect(picker).toBeFocused()
  await expect(picker).toHaveAttribute('aria-expanded', 'false')
  await page.getByRole('button', { name: /Switch screen to/ }).click()
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.locator('.action-feedback')).toHaveText('Saved in this browser')
})
