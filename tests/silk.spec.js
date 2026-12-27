import { expect, test } from '@playwright/test'

test('a vitrine continua acessível sem WebGL', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type === 'webgl2') return null
      return original.call(this, type, ...args)
    }
  })
  await page.goto('/')
  await expect(page.locator('.hero-silk')).toHaveCSS('pointer-events', 'none')
  await page.locator('.hero a[href="#colecao"]').first().click()
  await expect(page.locator('#colecao')).toBeInViewport()
  await page.locator('#products [data-product]').first().click()
  await expect(page.locator('dialog .buy')).toBeVisible()
  expect(errors).toEqual([])
})

test('a luz pausa fora de tela, respeita movimento reduzido e volta depois de perder o contexto', async ({
  page,
}) => {
  const supported = await page.evaluate(() =>
    Boolean(document.createElement('canvas').getContext('webgl2')?.getExtension('WEBGL_lose_context')),
  )
  test.skip(!supported, 'Este navegador não oferece WebGL2 com simulação de perda de contexto.')
  await page.addInitScript(() => {
    const original = WebGL2RenderingContext.prototype.drawArrays
    WebGL2RenderingContext.prototype.drawArrays = function (...args) {
      if (this.canvas.matches('.hero-silk')) this.canvas.draws = (this.canvas.draws || 0) + 1
      return original.apply(this, args)
    }
  })
  await page.goto('/')
  const canvas = page.locator('.hero-silk')
  const frames = () => canvas.evaluate((el) => el.draws || 0)
  const still = async () => {
    const first = await frames()
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
    expect(await frames()).toBe(first)
  }
  await expect.poll(frames).toBeGreaterThan(0)
  await still()
  expect(await canvas.evaluate((el) => el.width * el.height)).toBeLessThanOrEqual(240000)

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const start = await frames()
  await expect.poll(frames).toBeGreaterThan(start + 2)
  await page.locator('.hero .btn').click()
  await expect(page.locator('dialog')).toBeVisible()
  await still()
  await page.keyboard.press('Escape')
  const resumed = await frames()
  await expect.poll(frames).toBeGreaterThan(resumed + 2)
  await canvas.evaluate((el) => {
    const ext = el.getContext('webgl2').getExtension('WEBGL_lose_context')
    el.addEventListener(
      'webglcontextrestored',
      () => {
        el.restored = true
      },
      { once: true },
    )
    el.addEventListener('webglcontextlost', () => setTimeout(() => ext.restoreContext(), 0), {
      once: true,
    })
    ext.loseContext()
  })
  await expect(canvas).toHaveJSProperty('restored', true)
  const restored = await frames()
  await expect.poll(frames).toBeGreaterThan(restored + 2)
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
  await expect(canvas).not.toBeInViewport()
  await still()
})
