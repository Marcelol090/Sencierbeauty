import { expect, test } from '@playwright/test'

test('a compra não encobre as notas, o volume ou a composição durante a leitura', async ({
  page,
  isMobile,
}) => {
  const sizes = isMobile
    ? [
        [320, 568],
        [360, 640],
        [390, 844],
      ]
    : [[1440, 900]]
  await page.goto('/#produto/belle-ame')
  const detail = page.locator('.detail')
  const buy = detail.locator('.buy')
  await detail.locator('summary').click()
  await page.evaluate(() => document.fonts.ready)
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    await expect(buy).toContainText('45,90')
    await expect(detail.locator('.size-label')).toContainText('200 mL')
    for (const selector of ['dl div:last-child dd', '.size-label', 'details p:last-of-type']) {
      const line = detail.locator(selector)
      await line.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      await expect(line).toBeInViewport({ ratio: 1 })
      await expect(buy).toBeInViewport({ ratio: 1 })
      const button = await buy.boundingBox()
      const text = await line.boundingBox()
      expect(text.y + text.height <= button.y || text.y >= button.y + button.height).toBe(true)
      if (isMobile) {
        const scroll = await detail.boundingBox()
        expect(scroll.y + scroll.height).toBeLessThanOrEqual(button.y)
      }
    }
  }
  await buy.click()
  await expect(page.locator('.cart-item')).toContainText('Belle Âme')
})

test('as duas embalagens giram sem sobrepor a transcrição ou deslocar o preço', async ({
  page,
  isMobile,
}) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 568 })
  for (const id of ['praline', 'belle-ame']) {
    await page.goto('/#produto/' + id)
    const toggle = page.locator('.view-toggle')
    const buy = page.locator('.buy')
    await toggle.click()
    const model = page.locator('.model')
    await model.locator('[data-rotate="45"]').click()
    await expect(model.locator('output')).toHaveText('45°')
    await model.locator('.flip').click()
    const label = model.locator('.label-copy')
    await expect(label).toContainText('Cuidados')
    await expect(label).toBeInViewport({ ratio: 1 })
    const copy = await label.boundingBox()
    const header = await model.locator('.model-header').boundingBox()
    const controls = await model.locator('.rotate').boundingBox()
    expect(copy.y).toBeGreaterThanOrEqual(header.y + header.height)
    expect(copy.y + copy.height).toBeLessThanOrEqual(controls.y)
    const arrow = await model.locator('[data-rotate="45"]').boundingBox()
    if (isMobile) expect(arrow.x + arrow.width).toBeLessThanOrEqual((await toggle.boundingBox()).x)
    await expect(buy).toBeInViewport({ ratio: 1 })
    await expect(buy.locator('span')).toHaveText('R$ 45,90')
    await toggle.click()
    await expect(page.locator('.preview img')).toBeVisible()
  }
})
