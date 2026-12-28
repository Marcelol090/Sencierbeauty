import { test, expect } from '@playwright/test'

test('a meia-lua da capa abre o produto escolhido e conserva a seleção ao voltar', async ({ page }) => {
  await page.goto('/')
  const title = page.locator('#hero-title')
  const prev = page.locator('[data-step="-1"]')
  await prev.click()
  await expect(title).toHaveText('Praliné')
  await expect(page.locator('.story-action a')).toHaveAttribute('href', '#produto/praline')
  await expect(page.locator('.story-action a')).toContainText('R$ 45,90')
  await prev.press('ArrowRight')
  await expect(title).toHaveText('Belle Âme')
  await prev.press('ArrowRight')
  await expect(title).toHaveText('Libéra')
  await expect(page.locator('.flacon:visible img')).toHaveAttribute('src', /frasco-libera.webp$/)
  await page.locator('.hero .btn').click()
  await expect(page).toHaveURL(/#produto\/libera$/)
  await expect(page.locator('#panel-title')).toHaveText('Libéra')
  await page.keyboard.press('Escape')
  await expect(page.locator('.hero .btn')).toBeFocused()
  await expect(title).toHaveText('Libéra')
})

test('a meia-lua é a própria abertura, sem opção extra no menu', async ({ page, isMobile }) => {
  await page.goto('/#meia-lua')
  await expect(page.locator('main > :first-child .story')).toBeInViewport({ ratio: 0.98 })
  await expect(page.locator('.scent-list button')).toHaveCount(7)
  if (isMobile) await page.locator('[data-open="menu"]').click()
  await expect(
    page.locator('.invitation, #toggle-wheel, a[href="#composicoes"], a[href="#meia-lua"]'),
  ).toHaveCount(0)
})

test('a foto do catálogo substitui um recorte indisponível sem trocar o produto', async ({ page }) => {
  await page.route('**/frasco-libera.webp', (route) => route.abort())
  await page.goto('/')
  await page.locator('[data-step="1"]').click()
  const bottle = page.locator('.flacon:visible img')
  await expect(bottle).toHaveAttribute('src', /images\/libera.webp$/)
  await bottle.evaluate((el) => el.decode())
  await page.locator('.hero .btn').click()
  await expect(page.locator('#panel-title')).toHaveText('Libéra')
})

test('uma falha tardia da cena anterior preserva o destaque atual', async ({ page }) => {
  await page.goto('/')
  const previous = await page.locator('.flacon:visible img, .ingredients img.current').elementHandles()
  await page.locator('[data-step="1"]').click()
  for (const image of previous) await image.evaluate((el) => el.dispatchEvent(new Event('error')))
  await expect(page.locator('.flacon:visible img')).toHaveAttribute('src', /frasco-libera.webp$/)
  await expect(page.locator('.ingredients img.current')).toBeVisible()
})
