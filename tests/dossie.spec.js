import { expect, test } from '@playwright/test'

test('o verso pode ser lido com teclado, sem perder o volume nem o ângulo', async ({ page }) => {
  await page.goto('/#produto/doux-pistacchio')
  await page.locator('[data-volume="30"]').click()
  const toggle = page.locator('.view-toggle')
  await toggle.press('Enter')
  const model = page.getByRole('group', { name: 'Dossiê 360°' })
  await expect(model.getByRole('button', { name: 'Ver verso' })).toBeFocused()
  await page.keyboard.press('Enter')
  const label = model.locator('.label-copy')
  await expect(label).toBeVisible()
  await expect(label).toContainText('Borrife sobre a pele')
  await expect(model.getByRole('slider')).toHaveValue('180')
  await toggle.click()
  await expect(page.locator('.photo-caption')).toBeVisible()
  await toggle.click()
  await expect(label).toBeVisible()
  await model.getByRole('button', { name: 'Ver frente' }).click()
  await expect(label).toBeHidden()
  await expect(model.getByRole('slider')).toHaveValue('0')
  await expect(page.locator('.buy span')).toHaveText('R$ 28,90')
})

test('a foto e a compra continuam disponíveis durante o carregamento do giro', async ({ page }) => {
  let release
  const suspended = new Promise((resolve) => (release = resolve))
  await page.route('**/frasco-libera.webp', async (route) => {
    await suspended
    await route.continue()
  })
  await page.goto('/#produto/libera', { waitUntil: 'domcontentloaded' })
  await page.locator('.view-toggle').click()
  await expect(page.locator('.preview img')).toBeVisible()
  await expect(page.locator('.model')).toBeHidden()
  await page.locator('.buy').click()
  release()
  await expect(page.locator('.cart-item')).toContainText('Libéra')
  await expect(page.locator('dialog')).toHaveAttribute('data-view', 'cart')
})
