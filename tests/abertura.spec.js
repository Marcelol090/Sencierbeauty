import { test, expect } from '@playwright/test'

test('a abertura libera a vitrine em uma tela de rolagem e mantém o nome selecionado à vista', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const story = page.locator('.story')
  const length = await story.evaluate(
    (el) => (el.parentElement.offsetHeight - el.offsetHeight) / innerHeight,
  )
  expect(length).toBeGreaterThan(0)
  expect(length).toBeLessThanOrEqual(1)
  const current = page.locator('.scent-list [aria-pressed=true]')
  for (const name of ['Praliné', 'Rosé Pétillant', 'Énigme']) {
    await page.locator('[data-step="-1"]').click()
    await expect(current).toHaveText(name)
    await expect(current).toBeInViewport({ ratio: 0.99 })
    expect(
      await current.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    ).toBeGreaterThanOrEqual(12)
    await expect(page.locator('.story-action a')).toBeInViewport({ ratio: 1 })
  }
})

test('pequenas oscilações no meio do percurso não reiniciam a troca de perfume', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const names = await page.locator('.story').evaluate(async (el) => {
    const step =
      (el.parentElement.offsetHeight - el.offsetHeight) /
      (el.querySelectorAll('.scent-list button').length - 1)
    const states = []
    for (const n of [0.49, 0.51, 0.57, 0.49, 0.42]) {
      window.scrollTo({ top: step * n, behavior: 'instant' })
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
      states.push(el.dataset.scent)
    }
    return states
  })
  expect(names).toEqual(['belle-ame', 'belle-ame', 'libera', 'libera', 'belle-ame'])
})

test('o rodapé oferece atendimento e leva à política de entregas aberta', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#support-link')).toHaveAttribute('href', 'https://wa.me/556296607121')
  await page.locator('footer a[href="#entregas"]').click()
  await expect(page.locator('#entregas p')).toBeInViewport({ ratio: 0.98 })
  await expect(page.locator('#entregas p')).toContainText('R$ 149')
})

test('em 320 px com movimento reduzido os nomes ficam acima dos atalhos', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/')
  await page.locator('[data-step="-1"]').click()
  const selected = page.locator('.scent-list [aria-pressed=true]')
  await expect(selected).toHaveText('Praliné')
  await expect(selected).toBeInViewport({ ratio: 0.99 })
  const item = await selected.boundingBox()
  expect(item.y + item.height).toBeLessThanOrEqual((await page.locator('.dock').boundingBox()).y)
})
