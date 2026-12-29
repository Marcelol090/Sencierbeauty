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

test('inverter o gesto conserva a posição e a opacidade dos dois frascos', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const result = await page.locator('.story').evaluate((el) => {
    const [a, b] = el.querySelectorAll('.flacon')
    const move = (step) => el.querySelector('[data-step="' + step + '"]').click()
    const read = (node) => {
      const rect = node.getBoundingClientRect()
      return [rect.left, rect.top, parseFloat(getComputedStyle(node).opacity)]
    }
    move(1)
    // Fixe o instante do gesto sem depender da velocidade da máquina.
    for (const node of [a, b]) {
      const turn = node
        .getAnimations()
        .find((animation) => animation.effect.getKeyframes().some((key) => key.transform))
      turn.currentTime = 55
    }
    const before = [read(a), read(b)]
    move(-1)
    return { before, after: [read(a), read(b)] }
  })
  for (const i of [0, 1]) {
    expect(result.before[i][2]).toBeGreaterThan(0)
    expect(result.before[i][2]).toBeLessThan(1)
    for (const j of [0, 1, 2]) expect(result.after[i][j]).toBeCloseTo(result.before[i][j], 1)
  }
  await expect(page.locator('.flacon.current img')).toHaveAttribute('src', /frasco-belle-ame/)
})

test('a rolagem só atualiza os ingredientes em foco e o reflexo do frasco ativo', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const read = () =>
    page.locator('.story').evaluate((el) => {
      const hidden = [...el.querySelectorAll('.accord:not(.current), .flacon:not(.current)')]
      return {
        hidden: hidden.map((item) => item.style.cssText),
        visible: el.querySelector('.accord.current').style.cssText,
      }
    })
  const start = await read()
  await page.evaluate(() => scrollTo({ top: 32, behavior: 'instant' }))
  await expect.poll(async () => (await read()).visible).not.toBe(start.visible)
  expect((await read()).hidden).toEqual(start.hidden)
})

test('o diagnóstico é opcional, respeita movimento reduzido e pode ser cancelado', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.bar a.brand')).toBeVisible()
  await page.goto('/?fps=1')
  const meter = page.locator('.bar button.brand')
  await meter.click()
  await expect(meter).toContainText('Modo manual')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('.story')).toHaveCSS('position', 'sticky')
  await meter.click()
  await expect(meter).toContainText('Parar')
  await page.keyboard.press('Escape')
  await expect(meter).toContainText('Medir FPS')
  await meter.click()
  await expect(meter).toContainText(/\d+,\d fps\s+Pior \d+ ms/, { timeout: 15000 })
  await expect(page.locator('.story')).toHaveAttribute('data-scent', 'belle-ame')
  expect(await page.evaluate(() => scrollY)).toBe(0)
})

test('a primeira troca interrompe a entrada e mantém o reflexo no vidro de Libéra', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    const animate = Element.prototype.animate
    Element.prototype.animate = function (...args) {
      const animation = animate.apply(this, args)
      if (this.matches('.ingredients img.current') && !window.initialNotes) {
        animation.pause()
        window.initialNotes = animation
      }
      return animation
    }
  })
  await page.goto('/')
  await page.locator('[data-step="1"]').click()
  await expect(page.locator('.story-action a')).toHaveAttribute('href', '#produto/libera')
  await expect(page.locator('.flacon.current img')).toHaveAttribute('src', /frasco-libera/)
  expect(await page.evaluate(() => window.initialNotes?.playState)).toBe('idle')
  const shine = await page.locator('.flacon.current').evaluate(async (el) => {
    const url = getComputedStyle(el, '::after').backgroundImage.match(/url\("(.+)"\)/)?.[1]
    if (!url) return
    const image = new Image()
    image.src = url
    await image.decode()
    return image.naturalWidth
  })
  expect(shine).toBeGreaterThan(0)
})
