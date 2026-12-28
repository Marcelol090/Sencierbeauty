import { expect, test } from '@playwright/test'

const open = async (page, view) => {
  await page.locator(`[data-open="${view}"]:visible`).first().click()
  await expect(page.locator('dialog[open]')).toHaveAttribute('data-view', view)
}

test('sacola e favoritos sincronizam entre abas, inclusive painéis abertos', async ({
  page,
  context,
}) => {
  const other = await context.newPage()
  await Promise.all([page.goto('/'), other.goto('/')])
  const heart = '.product [data-save="noir-velvet"]'
  await page.locator('[data-add=libera]').click()
  await other.locator(heart).click()
  await expect(page.locator(heart)).toHaveAttribute('aria-pressed', 'true')
  await expect(other.locator('.count')).toHaveText('1')
  await expect(page.locator('.totals')).toContainText('1 frasco')
  await expect(page.locator('.totals')).toContainText('Frete a confirmar')
  await Promise.all([page.reload(), other.reload()])
  for (const tab of [page, other]) {
    await expect(tab.locator(heart)).toHaveAttribute('aria-pressed', 'true')
    await expect(tab.locator('.count')).toHaveText('1')
  }
  await expect(page.locator('.cart-item h3')).toHaveText('Libéra')
  await other.locator('[data-add=praline]').click()
  await expect(page.locator('.cart-item h3')).toHaveText(['Libéra', 'Praliné'])
  await page.locator('[data-adjust="1"]').first().click()
  await expect(other.locator('.totals')).toContainText('3 frascos')
  await expect(other.locator('.totals')).toContainText('137,70')
  const link = new URL(await other.locator('.cart-footer a').getAttribute('href'))
  expect(link.searchParams.get('text')).toContain('2 × Libéra')
  await other.evaluate(() => localStorage.removeItem('sencier.cart'))
  await expect(page.locator('dialog')).toContainText('sacola está vazia')
  await Promise.all([page.goBack(), other.goBack()])
  await open(page, 'saved')
  await other.locator('.product [data-save="libera"]').click()
  await expect(page.locator('dialog .result')).toHaveCount(2)
  await other.evaluate(() => localStorage.clear())
  await expect(page.locator('dialog .result')).toHaveCount(0)
  await expect(page.locator(heart)).toHaveAttribute('aria-pressed', 'false')
})

test('armazenamento bloqueado mantém a compra e os favoritos em memória', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Bloqueado', 'SecurityError')
      },
    })
  })
  await page.goto('/')
  await page.locator('.product [data-save="libera"]').click()
  await page.locator('[data-add=libera]').click()
  await page.locator('[data-adjust="1"]').click()
  await expect(page.locator('.totals')).toContainText('2 frascos')
  await page.goBack()
  await open(page, 'saved')
  await expect(page.locator('.result')).toContainText('Libéra')
  await page.goBack()
  await open(page, 'cart')
  await expect(page.locator('.totals')).toContainText('91,80')
})

test('Voltar fecha cada gaveta sem perder âncora, filtro ou rolagem', async ({ page, isMobile }) => {
  await page.goto('/')
  await page.locator('.skip-wheel').click()
  await page.locator('[data-filter=gourmand]').click()
  const views = ['compare', 'search', 'saved', 'cart', 'quiz']
  if (isMobile) views.push('menu')
  for (const view of views) {
    await open(page, view)
    if (view === 'quiz') await page.locator('[data-answer="1"]').click()
    const top = await page.evaluate(() => scrollY)
    await page.goBack()
    await expect(page.locator('dialog')).toBeHidden()
    await expect(page).toHaveURL(/#colecao$/)
    await expect(page.locator('[data-filter=gourmand]')).toHaveAttribute('aria-pressed', 'true')
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(top)
  }
  await page.goBack()
  await expect(page).toHaveURL(/\/$/)
})

test('busca, ficha e compra voltam à coleção sem empilhar entradas repetidas', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#support-link')).toHaveAttribute('href', 'https://wa.me/556296607121')
  await page.locator('.skip-wheel').click()
  await open(page, 'search')
  await page.locator('#query').fill('lavanda')
  await page.locator('.result [data-product=libera]').click()
  await page.goBack()
  await expect(page.locator('#query')).toHaveValue('lavanda')
  await page.goForward()
  await expect(page.locator('#panel-title')).toHaveText('Libéra')
  await page.locator('[data-buy=libera]').click()
  await expect(page.locator('.cart-item')).toContainText('Libéra')
  await page.locator('[data-adjust="1"]').click()
  await page.goBack()
  await expect(page.locator('dialog')).toBeHidden()
  await expect(page).toHaveURL(/#colecao$/)
  await open(page, 'compare')
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog')).toBeHidden()
  await page.goBack()
  await expect(page).toHaveURL(/\/$/)
})
