import { test, expect } from '@playwright/test'

test('a busca usa os mesmos perfis da vitrine e distingue rosa de tuberosa', async ({ page }) => {
  await page.goto('/')
  await page.locator('.skip-wheel').click()
  const ids = (selector) =>
    page.locator(selector).evaluateAll((items) => items.map((item) => item.dataset.product))
  const results = () => ids('.result [data-product]')
  const input = page.locator('#query')
  for (const [filter, singular] of [
    ['floral', 'floral'],
    ['oriental', 'noturna'],
    ['gourmand', 'doce'],
  ]) {
    const button = page.locator(`[data-filter="${filter}"]`)
    await button.click()
    const visible = await ids('.product:visible .portrait')
    expect(visible.length).toBeGreaterThan(0)
    await page.locator('[data-open="search"]:visible').first().click()
    for (const term of [await button.innerText(), singular]) {
      await input.fill(term)
      expect(await results()).toEqual(visible)
    }
    await page.locator('dialog .close').click()
  }

  await page.locator('[data-open="search"]:visible').first().click()
  await input.fill('rosa')
  expect(await results()).toEqual(['rose-petillant'])
  await expect(page.locator('.result')).toContainText('Fundo · Pétalas de rosa')
  await input.fill('noturnas; TUBER')
  expect(await results()).toEqual(['noir-velvet'])
  await input.fill('florais, citri')
  expect(await results()).toEqual(['enigme'])
  await input.fill('doces floral')
  expect(await results()).toEqual(['belle-ame'])
})
