import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const chapters = [
  ['belle-ame', 'Belle Âme', 'Pera'],
  ['libera', 'Libéra', 'Tangerina'],
  ['noir-velvet', 'Noir Velvet', 'Amêndoa'],
  ['doux-pistacchio', 'Doux Pistacchio', 'Pistache'],
  ['enigme', 'Énigme', 'Pera'],
  ['rose-petillant', 'Rosé Pétillant', 'Orvalho'],
  ['praline', 'Praliné', 'Avelã'],
]
const open = (page, view) =>
  view === 'quiz'
    ? page.locator('.choices [data-open="quiz"]').click()
    : page.locator(`[data-open="${view}"]:visible`).first().click()
const close = (page) => page.locator('dialog .close').click()
const errors = new WeakMap()

test.beforeEach(async ({ page }) => {
  const problems = []
  errors.set(page, problems)
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) problems.push(r.url())
  })
  await page.goto('/')
  await expect(page.locator('.product')).toHaveCount(chapters.length)
  await page.evaluate(() => document.fonts.ready)
})
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([])
})

test('abertura, navegação e filtros da vitrine', async ({ page, isMobile }) => {
  await expect(page.locator('main > :first-child')).toHaveId('composicoes')
  await expect(page.locator('.story')).toBeInViewport()
  await expect(page.locator('.scent-name')).toHaveText('Belle Âme')
  const product = page.locator('.story-action a[data-product]')
  await expect(product).toHaveAccessibleName(/Ver produto/)
  await expect(product).toHaveAttribute('href', '#produto/belle-ame')
  await expect(product).toContainText('R$ 45,90')
  const skip = page.locator('.skip-wheel')
  await expect(skip).toHaveAccessibleName('Ver fragrâncias')
  await expect(skip).toBeInViewport({ ratio: 1 })
  await skip.click()
  await expect(page).toHaveURL(/#colecao$/)
  await expect(page.locator('.section-top').first()).toBeInViewport()
  const boxes = await page.locator('.product .photo').evaluateAll((photos) =>
    photos.map((p) => {
      const { width, height, y } = p.getBoundingClientRect()
      return { width, height, y }
    }),
  )
  expect(boxes.filter((b) => b.y === boxes[0].y)).toHaveLength(isMobile ? 2 : 4)
  for (const box of boxes) {
    expect(box.width).toBeCloseTo(boxes[0].width, 0)
    expect(box.height).toBeCloseTo(boxes[0].height, 0)
  }
  for (const [filter, names] of [
    ['floral', ['Belle Âme', 'Libéra', 'Énigme', 'Rosé Pétillant']],
    ['oriental', ['Noir Velvet']],
    ['gourmand', ['Belle Âme', 'Doux Pistacchio', 'Praliné']],
    ['all', chapters.map(([, name]) => name)],
  ]) {
    await page.locator(`[data-filter="${filter}"]`).click()
    await expect(page.locator('.product:visible h3')).toHaveText(names)
  }
  if (isMobile) {
    await open(page, 'menu')
    await page.locator('dialog a[href="#kits"]').click()
    await expect(page.locator('dialog')).not.toBeVisible()
    await expect(page.locator('#kits h2')).toBeInViewport()
  } else {
    await page.locator('#open-collection').click()
    await page.getByRole('button', { name: /Libéra Floral Aromático/ }).click()
    await expect(page.locator('#panel-title')).toHaveText('Libéra')
    await page.keyboard.press('Escape')
    await expect(page.locator('#open-collection')).toBeFocused()
  }
})
test('favoritos persistem, busca ignora acentos e aceita notas', async ({ page }) => {
  await page.locator('.photo [data-save=libera]').click()
  await page.reload()
  await open(page, 'saved')
  await expect(page.locator('dialog .result')).toHaveCount(1)
  await page.locator('dialog [data-save=libera]').click()
  await expect(page.locator('.empty')).toBeVisible()
  await close(page)
  await open(page, 'search')
  await page.locator('#query').fill('inexistente')
  await expect(page.locator('.results')).toContainText('Nenhuma')
  await page.locator('#query').fill('libera')
  await expect(page.locator('.result')).toHaveCount(1)
  await page.locator('#query').fill('LAVANDA')
  await page.locator('.result [data-product]').click()
  await expect(page.locator('#panel-title')).toHaveText('Libéra')
})
test('as sete fichas permitem girar e comprar o frasco único de 200 mL', async ({ page }) => {
  for (const [id, name] of chapters) {
    const photo = page.locator(`.photo [data-product="${id}"]`)
    await expect(photo).toHaveAttribute('href', '#produto/' + id)
    await expect(photo.locator('img')).toHaveAttribute('src', './images/frasco-' + id + '.webp')
    await photo.click()
    await expect(page).toHaveURL(new RegExp('#produto/' + id + '$'))
    await expect(page.locator('#panel-title')).toHaveText(name)
    await expect(page.locator('.size-label')).toContainText('200 mL')
    await expect(page.locator('dialog .sizes, dialog [data-volume]')).toHaveCount(0)
    await page.locator('.view-toggle').click()
    const canvas = page.locator('dialog canvas')
    await expect(canvas).toBeVisible()
    const front = await canvas.evaluate((el) => el.toDataURL())
    for (let i = 0; i < 4; i++) await page.locator('[data-rotate="45"]').click()
    await expect(page.locator('output')).toHaveText('180°')
    expect(await canvas.evaluate((el) => el.toDataURL())).not.toEqual(front)
    await page.locator('dialog summary').click()
    await expect(page.locator('dialog details')).toContainText('Borrife a 15 cm')
    if (['belle-ame', 'noir-velvet', 'libera', 'doux-pistacchio'].includes(id))
      await expect(page.locator('dialog details')).toContainText('Alcohol')
    await expect(page.locator('.buy span')).toHaveText('R$ 45,90')
    await page.locator('.buy').click()
    const item = page.locator('.cart-item').last()
    await expect(item.locator('h3')).toHaveText(name)
    await expect(item).toContainText('200 mL')
    await expect(item).toContainText('R$ 45,90')
    await close(page)
  }
  await page.reload()
  await open(page, 'cart')
  await expect(page.locator('.cart-item')).toHaveCount(chapters.length)
  await expect(page.locator('.totals')).toContainText('321,30')
  await expect(page.locator('.delivery')).toContainText('ganhou frete grátis')
  const order = new URL(await page.locator('.cart-footer a').getAttribute('href')).searchParams.get(
    'text',
  )
  const lines = order.replaceAll('\u00a0', ' ').split('\n')
  expect(lines.filter((line) => line.startsWith('•'))).toEqual(
    chapters.map(([, name]) => `• 1 × ${name} (200 mL) — R$ 45,90`),
  )
  expect(lines).toContain('Total dos produtos: R$ 321,30')
  expect(order).not.toMatch(/desconto/i)
})
test('kits, quantidade, frete, remoção e cópia para WhatsApp', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await expect(page.locator('.kit-price div')).toHaveText(['R$ 137,70', 'R$ 183,60'])
  await expect(page.locator('#kits')).not.toContainText(/desconto|economize/i)
  await expect(page.locator('.kit-price s')).toHaveCount(0)
  await page.locator('[data-kit=trio]').click()
  await expect(page.locator('.totals')).toContainText('137,70')
  await expect(page.locator('.delivery')).toContainText('11,30')
  await page.locator('[data-adjust="1"]').first().click()
  await expect(page.locator('.totals')).toContainText('183,60')
  await expect(page.locator('.delivery')).toContainText('ganhou frete grátis')
  const updated = new URL(await page.locator('.cart-footer a').getAttribute('href'))
  expect(updated.searchParams.get('text')).toMatch(/2 × Belle Âme \(200 mL\) — R\$\s91,80/)
  await page.locator('[data-adjust="-1"]').first().click()
  await page.locator('[data-adjust="0"]').first().click()
  await expect(page.locator('.totals')).toContainText('91,80')
  await expect(page.locator('.delivery')).toContainText('57,20')
  for (let i = 0; i < 2; i++) await page.locator('[data-adjust="0"]').first().click()
  await expect(page.locator('dialog')).toContainText('vazia')
  await close(page)
  await page.locator('[data-kit=quarteto]').click()
  await expect(page.locator('.totals')).toContainText('183,60')
  await expect(page.locator('.totals')).not.toContainText(/desconto/i)
  await page.locator('#order').click()
  await expect(page.locator('#copied')).toContainText('Pedido copiado!')
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  const link = new URL(await page.locator('.cart-footer a').getAttribute('href'))
  expect(link.origin + link.pathname).toBe('https://wa.me/556296607121')
  expect(link.searchParams.get('text')).toBe(copied.replaceAll('\r\n', '\n'))
  for (const term of [
    'Belle Âme',
    'Libéra',
    'Noir Velvet',
    'Doux Pistacchio',
    '45,90',
    '183,60',
    'Frete grátis',
  ])
    expect(copied).toContain(term)
})
test('sem a área de transferência, cliente pode copiar manualmente', async ({ page }) => {
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await page.locator('[data-add=libera]').click()
  await page.locator('#order').click()
  await expect(page.locator('textarea')).toHaveValue(/Libéra.*45,90/)
})
test('quiz, retorno e refazer com desempate pelas notas', async ({ page }) => {
  await open(page, 'quiz')
  const answer = (i) => page.locator(`[data-answer="${i}"]`).click()
  await answer(1)
  await page.locator('[data-back]').click()
  for (const i of [3, 2, 3]) await answer(i)
  await expect(page.locator('.quiz-result')).toContainText('Doux Pistacchio')
  await page.getByText('Refazer quiz').click()
  for (const i of [0, 2, 1]) await answer(i)
  await expect(page.locator('.quiz-result h3')).toHaveText('Noir Velvet')
  await page.locator('.quiz-result .btn').click()
  await expect(page.locator('#panel-title')).toHaveText('Noir Velvet')
})
test('o quiz recomenda cada uma das sete fragrâncias e abre a ficha correta', async ({ page }) => {
  await open(page, 'quiz')
  for (const [i, [id, name]] of chapters.entries()) {
    if (i) await page.getByText('Refazer quiz').click()
    for (let step = 0; step < 3; step++) {
      const answers = page.locator('[data-answer]')
      await expect(answers).toHaveCount(chapters.length)
      await answers.nth(i).click()
    }
    await expect(page.locator('.quiz-result h3')).toHaveText(name)
    await expect(page.locator('.quiz-result .btn')).toHaveAttribute('data-product', id)
  }
  await page.locator('.quiz-result .btn').click()
  await expect(page.locator('#panel-title')).toHaveText('Praliné')
})
test('tema e acessibilidade automática nos dois temas e no produto', async ({ page }) => {
  const check = async () => {
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect
      .soft(results.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]))
      .toEqual([])
  }
  await check()
  await page.locator('footer .theme').click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await check()
  await page.locator('.photo [data-product=belle-ame]').click()
  await check()
})
test('sem rolagem horizontal e todas as imagens carregadas', async ({ page, isMobile }) => {
  for (const width of isMobile
    ? [320, 360, 375, 390, 430, 600, 700]
    : [701, 768, 820, 940, 941, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 })
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images].map((img) => {
          img.loading = 'eager'
          return img.decode()
        }),
      )
    })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    const cta = await page.locator('.story-action a[data-product]').boundingBox()
    const first = await page.locator('.product').first().boundingBox()
    expect(cta.y + cta.height).toBeLessThan(first.y)
    const rows = await page
      .locator('.product')
      .evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().top))
    expect(rows.filter((y) => y === rows[0])).toHaveLength(width < 360 ? 1 : width > 940 ? 4 : 2)
    for (const view of ['cart', 'search', 'saved', 'quiz', 'compare']) {
      await open(page, view)
      expect(await page.locator('dialog').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
      await close(page)
    }
  }
})

test('setas de teclado e registro visual da vitrine e do produto', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.evaluate(async () => {
    for (const image of document.images) {
      image.loading = 'eager'
      await image.decode()
    }
  })
  await testInfo.attach('Abertura', { body: await page.screenshot(), contentType: 'image/png' })
  await page.locator('.photo [data-product=libera]').click()
  await expect(page.locator('.size-label')).toContainText('200 mL')
  await expect(page.locator('.preview img')).toBeVisible()
  await expect(page.locator('.model')).toBeHidden()
  await testInfo.attach('Produto', {
    body: await page.screenshot({ animations: 'disabled' }),
    contentType: 'image/png',
  })
  await page.locator('.view-toggle').click()
  await page.getByRole('slider', { name: 'Ângulo do frasco' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('output')).toHaveText('1°')
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog')).not.toBeVisible()
})

async function position(page, index) {
  await page.evaluate((i) => {
    const section = document.querySelector('#composicoes')
    const count = section.querySelectorAll('.scent-list button').length
    const unit = (section.offsetHeight - document.querySelector('.story').offsetHeight) / (count - 1)
    const top = section.offsetTop - document.querySelector('.masthead').offsetHeight
    scrollTo({ top: top + i * unit, behavior: 'instant' })
  }, index)
}

test('rolagem na meia-lua acompanha as notas nos dois sentidos e libera a vitrine', async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const stage = page.locator('.story')
  const top = (await page.locator('.masthead').boundingBox()).height
  const nav = page.locator('.scent-list')
  await expect(stage).toHaveCSS('position', 'sticky')
  for (const i of [...chapters.keys(), 5, 4, 2, 0]) {
    await position(page, i)
    const [id, name, note] = chapters[i]
    await expect(stage).toHaveAttribute('data-scent', id)
    await expect(page.locator('.scent-name')).toHaveText(name)
    await expect(page.locator('.pyramid dd').first()).toContainText(note)
    await expect(nav.locator('button[aria-pressed=true]')).toHaveCount(1)
    await expect(nav.locator('button').nth(i)).toHaveAttribute('aria-pressed', 'true')
    await expect(nav).toBeInViewport({ ratio: 0.98 })
    expect(Math.abs((await stage.boundingBox()).y - top)).toBeLessThanOrEqual(1)
    for (const selector of ['.scent-name', '.controls', '.skip-wheel', '.pyramid']) {
      await expect(stage.locator(selector)).toBeInViewport({ ratio: 0.98 })
    }
    if (i === 3)
      await testInfo.attach('Composição', {
        body: await page.screenshot({ animations: 'disabled' }),
        contentType: 'image/png',
      })
  }
  await position(page, chapters.length - 1)
  await page.mouse.move(192, 350)
  await page.mouse.wheel(0, 380)
  await expect(page.locator('#shop-title')).toBeInViewport()
})

test('arraste e teclado na meia-lua, giro na ficha do produto', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await position(page, 0)
  await expect(page.locator('.story')).toBeInViewport({ ratio: 0.99 })
  const wheel = page.locator('.wheel')
  const drag = async (locator) => {
    await expect(locator).toBeVisible()
    const box = await locator.boundingBox()
    const x = Math.round(box.x + box.width * 0.5),
      y = Math.round(box.y + box.height * 0.5)
    if (isMobile) {
      const s = await page.context().newCDPSession(page)
      const send = (type, x) =>
        s.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] })
      await send('touchStart', x)
      for (let i = 1; i <= 6; i++) await send('touchMove', x - i * 15)
      await send('touchEnd')
      await s.detach()
    } else {
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x - 100, y, { steps: 7 })
      await page.mouse.up()
    }
  }
  await drag(wheel)
  await expect(page.locator('.scent-name')).toHaveText('Libéra')
  await page.locator('[data-step="1"]').focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.scent-name')).toHaveText('Noir Velvet')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('.scent-name')).toHaveText('Libéra')
  await page.locator('[data-step="1"]').click()
  await expect(page.locator('.scent-name')).toHaveText('Noir Velvet')
  await page.locator('.story-action a[data-product]').click()
  await expect(page.locator('#panel-title')).toHaveText('Noir Velvet')
  await expect(page.locator('.view-toggle')).toHaveAttribute('aria-pressed', 'false')
  await page.locator('.view-toggle').click()
  await drag(page.locator('dialog canvas'))
  await expect(page.locator('output')).not.toHaveText('0°')
  await close(page)
  await expect(page).not.toHaveURL(/#produto/)
  await expect(page.locator('.scent-name')).toHaveText('Noir Velvet')
  await expect(page.locator('.story')).toBeInViewport({ ratio: 0.99 })
})

test('movimento reduzido mantém as sete opções manuais com compra direta', async ({ page }) => {
  await expect(page.locator('.story')).toHaveCSS('position', 'relative')
  await expect(page.locator('.scent-name')).toHaveText('Belle Âme')
  const scrolled = await page.evaluate(() => scrollY)
  for (let i = 0; i < chapters.length; i++) {
    const [id, name, note] = chapters[i]
    await page.locator('.scent-list').getByRole('button', { name, exact: true }).click()
    await expect(page.locator('.scent-name')).toHaveText(name)
    await expect(page.locator('.pyramid dd').first()).toContainText(note)
    expect(await page.evaluate(() => scrollY)).toEqual(scrolled)
    const action = page.locator('.story-action [data-product]')
    await expect(action).toBeVisible()
    await expect(action).toHaveAttribute('href', '#produto/' + id)
    await expect(action).toHaveAttribute('data-product', id)
    await expect(action).toContainText('R$ 45,90')
    await expect(page.locator('.story')).not.toContainText(/prévia/i)
  }
  await page.locator('.skip-wheel').click()
  await expect(page.locator('#colecao h2')).toBeInViewport()
})

test('comparar doces e comprar pela vitrine após pular a meia-lua', async ({
  page,
  isMobile,
}, testInfo) => {
  const activate = (locator) => (isMobile ? locator.tap() : locator.click())
  const screenshot = async (name) =>
    testInfo.attach(name, { body: await page.screenshot(), contentType: 'image/png' })
  await activate(page.locator('.skip-wheel'))
  await page.locator('.photo img').evaluateAll((imgs) => Promise.all(imgs.map((img) => img.decode())))
  await screenshot('Vitrine')
  await activate(page.getByRole('button', { name: 'Doces', exact: true }))
  const cards = page.locator('.product:visible')
  await expect(cards.locator('h3')).toHaveText(['Belle Âme', 'Doux Pistacchio', 'Praliné'])
  await expect(cards.locator('.product-meta p')).toHaveText([
    /Doce.*pera e baunilha/,
    /Doce.*pistache e chantilly/,
    /Avelã.*caramelo.*mel/,
  ])
  await expect(cards.locator('.price span')).toHaveText(['200 mL', '200 mL', '200 mL'])
  await expect(cards.locator('.price strong')).toHaveText(['R$ 45,90', 'R$ 45,90', 'R$ 45,90'])
  const bottom = isMobile ? (await page.locator('.dock').boundingBox()).y : page.viewportSize().height
  const origin = await page.evaluate(() => scrollY)
  for (const [i, card] of (await cards.all()).entries()) {
    if (i === 2 && isMobile)
      await card.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const box = await card.boundingBox()
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.y + box.height).toBeLessThan(bottom)
    await expect(card.locator('.product-meta p')).toHaveCSS('font-size', '16px')
    await expect(card.locator('.price strong')).toHaveCSS('font-size', '18px')
    const add = await card.locator('[data-add]').boundingBox()
    expect(Math.min(add.width, add.height)).toBeGreaterThanOrEqual(44)
  }
  await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), origin)
  await screenshot('Comparação de doces')
  if (isMobile) {
    const single = await page.addStyleTag({ content: '.products { --columns: 1 !important }' })
    await screenshot('Alternativa em uma coluna')
    const prices = await cards
      .locator('.price strong')
      .evaluateAll((elements) => elements.map((el) => el.getBoundingClientRect().bottom))
    expect(prices.filter((y) => y <= bottom)).toHaveLength(1)
    await single.evaluate((el) => el.remove())
  }
  await activate(cards.first().locator('h3 a'))
  await expect(page).toHaveURL(/#produto\/belle-ame$/)
  await expect(page.locator('.detail dd')).toHaveCount(3)
  await expect(page.locator('.detail dd').last()).toContainText('Baunilha')
  await expect(page.locator('.buy')).toContainText('45,90')
  await expect(page.locator('.buy')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('dialog canvas')).toBeHidden()
  await activate(page.locator('.buy'))
  await expect(page.locator('.cart-item')).toContainText('Belle Âme')
  await expect(page).toHaveURL(/#colecao$/)
  await close(page)
  await expect(cards).toHaveCount(3)
  await activate(cards.nth(1).locator('[data-add]'))
  await expect(page.locator('.cart-item')).toHaveCount(2)
  await expect(page.locator('.totals')).toContainText('91,80')
  await expect(page.locator('.cart-lines h3')).toHaveText(['Belle Âme', 'Doux Pistacchio'])
  await expect(page.locator('#products .portrait')).toHaveCount(chapters.length)
})

test('endereço do produto, voltar à seleção e reabrir a ficha por link', async ({ page }) => {
  await page.locator('.skip-wheel').click()
  await page.locator('[data-filter=gourmand]').click()
  await page.locator('.photo [data-product=doux-pistacchio]').click()
  await expect(page).toHaveURL(/#produto\/doux-pistacchio$/)
  await page.goBack()
  await expect(page.locator('dialog')).toBeHidden()
  await expect(page.locator('[data-filter=gourmand]')).toHaveAttribute('aria-pressed', 'true')
  await page.goForward()
  await expect(page.locator('dialog')).toBeVisible()
  // Simula o fechamento anterior entregue depois da reabertura pelo histórico.
  await page.locator('dialog').dispatchEvent('close')
  await expect(page.locator('#panel-title')).toHaveText('Doux Pistacchio')
  await page.goto('/?direto#produto/libera')
  await expect(page.locator('#panel-title')).toHaveText('Libéra')
  await close(page)
  await expect(page).toHaveURL(/#colecao$/)
  await expect(page.locator('#shop-title')).toBeInViewport()
})

test('se a arte do 360° falhar, a foto, as notas, o volume e a compra continuam disponíveis', async ({
  page,
}) => {
  await page.route('**/images/frasco-libera.webp', (route) => route.abort())
  await page.reload()
  await page.locator('.photo [data-product=libera]').click()
  await page.locator('.view-toggle').click()
  await expect(page.locator('.view-toggle')).toHaveText('360° indisponível')
  await expect(page.locator('.preview img')).toBeVisible()
  await expect(page.locator('.detail dd').first()).toContainText('lavanda')
  await expect(page.locator('.size-label')).toContainText('200 mL')
  await expect(page.locator('.buy span')).toHaveText('R$ 45,90')
  await page.locator('.buy').click()
  await expect(page.locator('.cart-item')).toContainText('Libéra')
  await expect(page.locator('.totals')).toContainText('45,90')
})

test('a troca de preferência interrompe o movimento e mantém a escolha até a vitrine', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const activate = (locator) => (isMobile ? locator.tap() : locator.click())
  await activate(page.locator('[data-step="1"]'))
  await expect(page.locator('.scent-name')).toHaveText('Libéra')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.scent-name')).toHaveText('Libéra')
  await expect(page.locator('.story')).toHaveCSS('position', 'relative')
  await expect
    .poll(() =>
      page
        .locator('.story')
        .evaluate(
          (el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
        ),
    )
    .toBe(0)
  await activate(page.locator('.skip-wheel'))
  await expect(page.locator('#shop-title')).toBeInViewport()
  await activate(page.locator('[data-filter=gourmand]'))
  await expect(page.locator('.product:visible')).toHaveCount(3)
})

test('a abertura deixa o botão acima da barra inferior em janelas baixas', async ({
  page,
  isMobile,
}) => {
  for (const [width, height] of isMobile
    ? [
        [320, 568],
        [360, 640],
        [375, 667],
        [390, 740],
      ]
    : [
        [1024, 720],
        [1280, 768],
      ]) {
    await page.setViewportSize({ width, height })
    const limit = isMobile ? (await page.locator('.dock').boundingBox()).y : height
    for (const selector of ['.story-action [data-product]', '.skip-wheel']) {
      const cta = await page.locator(selector).boundingBox()
      expect(cta.y).toBeGreaterThanOrEqual(0)
      expect(cta.y + cta.height).toBeLessThanOrEqual(limit)
    }
  }
})

test('a névoa acompanha o borrifador e a última escolha prevalece nas trocas rápidas', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const stage = page.locator('.story')
  await page.locator('.flacon img').evaluateAll((list) => Promise.all(list.map((img) => img.decode())))
  const result = await stage.evaluate((stage) => {
    const change = (i) => stage.querySelectorAll('.scent-list button')[i].click()
    const rect = (s) => stage.querySelector(s).getBoundingClientRect()
    const source = rect('.flacon')
    const axis = source.x + source.width / 2
    const top = rect('.controls').top
    change(1)
    const mist = stage.querySelector('.mist')
    const frames = mist.getAnimations({ subtree: true })
    for (const animation of frames) {
      animation.pause()
      animation.currentTime = 175
    }
    const vapor = rect('.mist')
    const centered = Math.abs(vapor.x + vapor.width / 2 - axis)
    const visible = [...mist.children].some((el) => Number(getComputedStyle(el).opacity) > 0.1)
    for (const i of [2, 4, 0, 5, 6, 3]) change(i)
    return { visible, centered, top, canceled: frames.every((a) => a.playState === 'idle') }
  })
  expect(result.visible && result.canceled).toBe(true)
  expect(result.centered).toBeLessThan(1)
  await expect(stage).toHaveAttribute('data-scent', 'doux-pistacchio')
  await expect(stage.locator('.ingredients .current')).toHaveAttribute(
    'src',
    /notas-doux-pistacchio.webp/,
  )
  await expect(stage.locator('.story-action a')).toHaveAttribute('data-product', 'doux-pistacchio')
  await expect
    .poll(() => stage.locator('.mist').evaluate((el) => el.getAnimations({ subtree: true }).length))
    .toBe(0)
  expect(Math.abs((await stage.locator('.controls').boundingBox()).y - result.top)).toBeLessThan(1)
  await expect.poll(() => visibleBottles(stage)).toEqual(['frasco-doux-pistacchio.webp'])
})

// Durante a passagem dois frascos podem coexistir. No repouso só há um legível.
function visibleBottles(stage) {
  return stage.locator('.flacon').evaluateAll((nodes) =>
    nodes
      .filter((node) => {
        const style = getComputedStyle(node)
        return style.visibility === 'visible' && style.display !== 'none' && Number(style.opacity) > 0.5
      })
      .map((node) => node.querySelector('img').src.split('/').pop()),
  )
}

test('o link de composições abre as sete cenas sem baixar a névoa com movimento reduzido', async ({
  page,
}) => {
  const assets = () =>
    page.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name.split('/').pop()))
  // Os recortes da saída, do coração e do fundo agora também compõem a vitrine.
  await expect
    .poll(assets)
    .toEqual(expect.arrayContaining(['vitrine.webp', 'acentos.webp', 'acordes.webp']))
  expect(await assets()).not.toContain('nevoa.webp')
  await page.goto('/#composicoes')
  const stage = page.locator('.story')
  await expect(stage).toBeInViewport({ ratio: 0.99 })
  await stage.locator('img').evaluateAll((list) => Promise.all(list.map((i) => i.decode())))
  for (const [i, [id]] of chapters.entries()) {
    await stage.locator('.scent-list button').nth(i).click()
    await expect(stage.locator('.ingredients .current')).toHaveAttribute(
      'src',
      new RegExp('notas-' + id + '\\.webp$'),
    )
    await expect.poll(() => visibleBottles(stage)).toEqual(['frasco-' + id + '.webp'])
    await expect(stage).toHaveAttribute('data-scent', id)
    expect(await stage.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0)
  }
  expect(await assets()).not.toContain('nevoa.webp')
  await stage.locator('.skip-wheel').click()
  await expect(page).toHaveURL(/#colecao$/)
})

test('o giro em 360° pode ser interrompido e retoma o ângulo indicado pelo controle', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.locator('.photo [data-product=libera]').click()
  await page.locator('.view-toggle').click()
  const canvas = page.locator('dialog canvas')
  await expect.poll(() => canvas.evaluate((el) => el.width)).toBeGreaterThan(300)
  const front = await canvas.evaluate((el) => el.toDataURL())
  const next = page.locator('[data-rotate="45"]')
  await next.evaluate((el) => {
    el.click()
    el.click()
  })
  await expect(page.locator('dialog output')).toHaveText('90°')
  await page.locator('dialog input[type=range]').press('Home')
  await expect(page.locator('dialog output')).toHaveText('0°')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await next.click()
  await expect(page.locator('dialog output')).toHaveText('45°')
  expect(await canvas.evaluate((el) => el.toDataURL())).not.toEqual(front)
  await page.locator('[data-rotate="-45"]').click()
  expect(await canvas.evaluate((el) => el.toDataURL())).toEqual(front)
})

test('o cetim reage à rolagem nos dois sentidos sem deslocar o preço ou interceptar a compra', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('.story')).toHaveCSS('position', 'sticky')
  const read = (section) =>
    page.evaluate(async (section) => {
      document.querySelector(section).scrollIntoView({ behavior: 'instant' })
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      const silk = getComputedStyle(document.querySelector('.fabric img'))
      const button = document.querySelector('[data-kit=trio]').getBoundingClientRect()
      const price = document.querySelector('.kit-price div').getBoundingClientRect()
      return {
        shift: new DOMMatrixReadOnly(silk.transform).m42,
        priceY: price.y + scrollY,
        buttonY: button.y + scrollY,
      }
    }, section)

  const start = await read('#kits')
  const end = await read('#essencia')
  const back = await read('#kits')
  expect(end.shift).toBeGreaterThan(start.shift)
  expect(back.shift).toBeCloseTo(start.shift, 1)
  expect(end.buttonY).toBeCloseTo(start.buttonY, 1)
  expect(end.priceY).toBeCloseTo(start.priceY, 1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.story')).toHaveCSS('position', 'relative')
  await expect(page.locator('.fabric img')).toHaveCSS('transform', 'none')
  await expect(page.locator('.kit-picture img').first()).toHaveCSS('animation-name', 'none')
  await expect(page.locator('.kit-price div').first()).toBeInViewport({ ratio: 1 })
  await page.locator('[data-kit=trio]').click()
  await expect(page.locator('.cart-item')).toHaveCount(3)
})

test('a foto de aplicação liga a história da marca às dúvidas e ao retorno à vitrine', async ({
  page,
  isMobile,
}) => {
  if (isMobile) await open(page, 'menu')
  await page.locator(isMobile ? 'dialog a[href="#essencia"]' : '.links a[href="#essencia"]').click()
  await expect(page.locator('#about-title')).toBeInViewport({ ratio: 1 })
  const photo = await page.locator('.ritual').boundingBox()
  const copy = await page.locator('.statement').boundingBox()
  const guide = await page.locator('.guide-intro').boundingBox()
  if (isMobile) expect(photo.y).toBeGreaterThan(copy.y + copy.height)
  else expect(photo.x).toBeGreaterThan(copy.x + copy.width)
  expect(guide.y).toBeGreaterThan(photo.y + photo.height)
  const faq = page.locator('.faq details').nth(2)
  await faq.locator('summary').focus()
  await page.keyboard.press('Enter')
  await expect(faq.locator('p')).toBeVisible()
  await page.locator('.guide a').click()
  await expect(page.locator('#shop-title')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('.product:visible')).toHaveCount(chapters.length)
})

test('o parallax separa o frasco das notas durante o percurso e retorna ao ponto inicial', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#composicoes')
  const stage = page.locator('.story')
  await expect(stage).toHaveAttribute('data-scent', 'belle-ame')
  const measure = () =>
    stage.evaluate((node) => {
      const center = (selector) => {
        const rect = node.querySelector(selector).getBoundingClientRect()
        return [rect.left + rect.width / 2, rect.top + rect.height / 2]
      }
      const bottle = center('.flacon')
      const layers = ['.accent', '.heart', '.base-note'].map((selector) => {
        const [x, y] = center('.accord.current ' + selector)
        return [x - bottle[0], y - bottle[1]]
      })
      return { bottle, layers, controls: center('.controls'), text: center('.pyramid') }
    })
  const distance = ([x, y], [a, b]) => Math.hypot(a - x, b - y)
  const start = await measure()
  await position(page, 0.38)
  await expect.poll(async () => distance(start.bottle, (await measure()).bottle)).toBeGreaterThan(4)
  await expect
    .poll(async () => {
      const { layers } = await measure()
      return Math.min(...layers.map((point, i) => distance(start.layers[i], point)))
    })
    .toBeGreaterThan(3)
  const middle = await measure()
  for (const key of ['controls', 'text']) expect(distance(start[key], middle[key])).toBeLessThan(1)
  await expect(stage).toHaveAttribute('data-scent', 'belle-ame')
  await position(page, 0)
  await expect.poll(async () => distance(start.bottle, (await measure()).bottle)).toBeLessThan(3)
  await expect
    .poll(async () => {
      const { layers } = await measure()
      return Math.max(...layers.map((point, i) => distance(start.layers[i], point)))
    })
    .toBeLessThan(4)
})

test('reduzir o movimento no fim da meia-lua mantém o perfume escolhido na tela', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#composicoes')
  const stage = page.locator('.story')
  await expect(stage).toHaveCSS('position', 'sticky')
  await position(page, chapters.length - 1)
  await expect(stage).toHaveAttribute('data-scent', 'praline')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(stage).toHaveCSS('position', 'relative')
  await expect(stage.locator('.scent-name')).toBeInViewport({ ratio: 1 })
  await expect(stage).toHaveAttribute('data-scent', 'praline')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(stage).toHaveCSS('position', 'sticky')
  await expect(stage.locator('.scent-name')).toBeInViewport({ ratio: 1 })
  await expect(stage).toHaveAttribute('data-scent', 'praline')
})

test('cada cena combina as três notas e a cor da fragrância selecionada', async ({ page }) => {
  const stage = page.locator('.story')
  const palettes = new Set()
  for (const [i, [id]] of chapters.entries()) {
    await stage.locator('.scent-list button').nth(i).click()
    await expect(stage.locator('.accord.current')).toHaveAttribute('data-scent', id)
    const { notes, tint } = await stage.evaluate((node) => ({
      notes: Array.from(node.querySelectorAll('.accord.current span'), (el) => {
        const art = getComputedStyle(el, '::before')
        return art.backgroundImage + ' ' + art.backgroundPosition
      }),
      tint: getComputedStyle(node).getPropertyValue('--tint'),
    }))
    expect(notes).toHaveLength(3)
    expect(new Set(notes).size).toBe(3)
    for (const art of notes) expect(art).toMatch(/(acentos|acordes)\.webp/)
    palettes.add(tint)
  }
  expect(palettes.size).toBe(chapters.length)
  await page.locator('.skip-wheel').click()
  await expect(page.locator('#shop-title')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('.product').first()).toBeInViewport({ ratio: 1 })
})

for (const manual of [false, true]) {
  test(`parallax da vitrine nos dois sentidos, com ${manual ? 'rolagem alternativa' : 'linha do tempo CSS'}`, async ({
    page,
  }) => {
    if (manual) {
      await page.addInitScript(() => {
        const check = CSS.supports.bind(CSS)
        CSS.supports = (...args) => !args[0].includes('animation-timeline') && check(...args)
      })
      await page.reload()
    }
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(page.locator('.story')).toHaveCSS('position', 'sticky')
    const link = page.locator('.portrait').first()
    await expect(page.locator('.portrait.manual')).toHaveCount(manual ? chapters.length : 0)
    await expect(page.locator('.portrait .note')).toHaveCount(chapters.length * 3)
    const sample = async (ratio) =>
      link.evaluate(async (node, ratio) => {
        const box = node.getBoundingClientRect()
        const top = document.querySelector('.masthead').offsetHeight
        const bottom = innerHeight - document.querySelector('.dock').offsetHeight
        scrollTo({
          top: scrollY + box.top - bottom + ratio * (bottom - top + box.height),
          behavior: 'instant',
        })
        for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame)
        const matrix = (selector, pseudo) =>
          new DOMMatrixReadOnly(getComputedStyle(node.querySelector(selector), pseudo).transform)
        const anchored = ['h3', '.price', '[data-add]', '.save'].map(
          (s) => node.closest('article').querySelector(s).getBoundingClientRect().top + scrollY,
        )
        return {
          background: matrix('.arch', '::before').f,
          bottle: matrix('.vial').a,
          top: matrix('.opening').f,
          heart: matrix('.blossom').e,
          base: matrix('.trail').f,
          anchored,
        }
      }, ratio)
    const early = await sample(0.23)
    const center = await sample(0.5)
    expect(early.background).toBeLessThan(center.background - 1)
    expect(early.bottle).toBeLessThan(center.bottle - 0.02)
    expect(early.top).toBeGreaterThan(center.top + 7)
    expect(early.heart).toBeLessThan(center.heart - 4)
    expect(early.base).toBeLessThan(center.base - 3)
    expect(early.anchored).toEqual(center.anchored)
    expect(await sample(0.23)).toEqual(early)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const still = await sample(0.5)
    expect(still.anchored.map((y, i) => Math.round(y - still.anchored[0]))).toEqual(
      early.anchored.map((y) => Math.round(y - early.anchored[0])),
    )
    expect(still).toMatchObject({
      background: 0,
      bottle: 1,
      top: 0,
      heart: 0,
      base: 0,
    })
    expect(await sample(0.23)).toEqual(still)
    await expect(page.locator('.story')).toHaveCSS('position', 'relative')
  })
}

test('o recorte pode falhar sem perder a foto, o preço e a compra na vitrine', async ({ page }) => {
  await page.route('**/images/frasco-belle-ame.webp', (route) => route.abort())
  await page.reload()
  const heroPhoto = page.locator('.wheel .flacon img').first()
  await expect(heroPhoto).toHaveAttribute('src', './images/belle-ame.webp')
  await heroPhoto.evaluate((img) => img.decode())
  await expect(heroPhoto).toBeInViewport()
  const link = page.locator('.portrait[data-product="belle-ame"]')
  await link.scrollIntoViewIfNeeded()
  await expect(link.locator('img')).toHaveAttribute('src', './images/belle-ame.webp')
  await link.locator('img').evaluate((img) => img.decode())
  await expect(link.locator('.note')).toHaveCount(0)
  await expect(page.locator('.portrait:not(.still)')).toHaveCount(chapters.length - 1)
  await link.click()
  await expect(page.locator('.buy')).toContainText('45,90')
  await page.locator('.buy').click()
  await expect(page.locator('.cart-item')).toContainText('Belle Âme')
})

test('vitrine com ponteiro, foco e toque mantém a foto clicável', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const link = page.locator('.portrait[data-product="libera"]')
  await link.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const frame = await link.boundingBox()
  const vial = link.locator('img')
  if (!isMobile) {
    // A linha do tempo afeta o pai. A aproximação por foco acontece na imagem.
    const scale = () => vial.evaluate((node) => Number.parseFloat(getComputedStyle(node).scale) || 1)
    expect(await scale()).toBe(1)
    await link.hover({ position: { x: frame.width * 0.25, y: frame.height * 0.3 } })
    await expect.poll(scale).toBeGreaterThan(1.05)
    const x = async () => (await vial.boundingBox()).x
    const left = await x()
    await link.hover({ position: { x: frame.width * 0.75, y: frame.height * 0.3 } })
    await expect.poll(x).toBeGreaterThan(left + 2)
    await page.mouse.move(0, 0)
    await expect.poll(scale).toBe(1)
    await page.locator('[data-add="belle-ame"]').focus()
    await page.keyboard.press('Tab')
    await expect(link).toBeFocused()
    await expect.poll(scale).toBeGreaterThan(1.05)
    await page.keyboard.press('Enter')
  } else {
    await link.tap({ position: { x: frame.width * 0.22, y: frame.height * 0.78 } })
  }
  await expect(page.locator('#panel-title')).toHaveText('Libéra')
  await expect(page.locator('.detail dd')).toHaveCount(3)
})

test('as notas ficam dentro da página e o preço cabe em telas baixas de notebook', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const [width, height] of isMobile
    ? [
        [320, 568],
        [350, 720],
        [701, 680],
      ]
    : [
        [1280, 720],
        [1366, 768],
        [1440, 768],
      ]) {
    await page.setViewportSize({ width, height })
    await page.locator('#colecao').evaluate((n) => n.scrollIntoView({ behavior: 'instant' }))
    if (!isMobile)
      await expect(page.locator('.product').first().locator('[data-add]')).toBeInViewport({ ratio: 1 })
    for (const el of await page.locator('.portrait').all()) {
      const docWidth = await el.evaluate(async (node) => {
        node.scrollIntoView({ block: 'center', behavior: 'instant' })
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        return document.documentElement.scrollWidth
      })
      expect(docWidth).toBe(width)
    }
  }
})

test('a busca combina notas, mostra onde aparecem e guarda o termo durante a consulta', async ({
  page,
}) => {
  await open(page, 'search')
  const input = page.locator('#query')
  const results = page.locator('.result')
  for (const [note, name] of [
    ['Íris', 'Belle Âme'],
    ['Lavanda', 'Libéra'],
    ['Cacau', 'Noir Velvet'],
    ['Pistache', 'Doux Pistacchio'],
  ]) {
    const shortcut = page.getByRole('button', { name: note, exact: true })
    await shortcut.click()
    await expect(input).toHaveValue(note)
    await expect(shortcut).toHaveAttribute('aria-pressed', 'true')
    await expect(results).toHaveCount(1)
    await expect(results).toContainText(name)
    await shortcut.click()
    await expect(results).toHaveCount(chapters.length)
  }
  for (const [query, id] of [
    ['enigme', 'enigme'],
    ['rose petillant', 'rose-petillant'],
    ['praline', 'praline'],
  ]) {
    await input.fill(query)
    await expect(results.first().locator('[data-product]')).toHaveAttribute('data-product', id)
  }
  // A busca por Praliné mostra a fragrância antes da nota pralinê de Belle Âme.
  await expect(results).toHaveCount(2)
  await expect(results.last()).toContainText('Belle Âme')
  await input.fill('CACAU cafe')
  await expect(results).toHaveCount(1)
  await expect(results).toContainText('Saída · Amêndoa, café suave e bergamota')
  await expect(results).toContainText('Fundo · Fava tonka, cacau, sândalo e baunilha')
  await results.locator('[data-product]').click()
  await expect(page.locator('#panel-title')).toHaveText('Noir Velvet')
  await page.getByRole('button', { name: 'Busca', exact: true }).click()
  await expect(input).toHaveValue('CACAU cafe')
  await expect(results.locator('[data-product]')).toBeFocused()
  await input.fill('lavanda cacau')
  await expect(results).toHaveCount(0)
  await page.getByRole('button', { name: 'Limpar busca' }).click()
  await expect(input).toBeFocused()
  await expect(results).toHaveCount(chapters.length)
})

test('a dupla acompanha o filtro e permite voltar da ficha e comprar sem perder a seleção', async ({
  page,
}) => {
  await page.locator('.skip-wheel').click()
  await page.locator('[data-filter=gourmand]').click()
  await open(page, 'compare')
  const one = page.getByLabel('Primeira fragrância')
  const two = page.getByLabel('Segunda fragrância')
  await expect(one).toHaveValue('belle-ame')
  await expect(two).toHaveValue('doux-pistacchio')
  await expect(two.locator('[value=belle-ame]')).toBeDisabled()
  await expect(page.locator('.comparison tbody tr:not(.legend) strong')).toHaveText([
    'bergamota',
    'bergamota',
    'jasmim',
    'jasmim',
    'fava tonka',
    'fava tonka',
  ])
  await expect(page.locator('.comparison .legend')).toHaveText(
    'As duas têm bergamota, jasmim e fava tonka.',
  )
  const prices = page.locator('.comparison-actions span')
  await expect(prices).toHaveText(['200 mL · R$ 45,90', '200 mL · R$ 45,90'])
  for (const btn of await page.locator('.comparison-actions button').all()) {
    await expect(btn).toBeInViewport({ ratio: 1 })
  }
  await two.selectOption('noir-velvet')
  await expect(page.locator('.comparison')).toContainText('Amêndoa, café suave e bergamota')
  await expect(page.locator('.comparison')).not.toContainText('Pistache verde')
  await page.locator('dialog [data-product=noir-velvet]').click()
  await expect(page).toHaveURL(/#produto\/noir-velvet$/)
  await page.goBack()
  await expect(two).toHaveValue('noir-velvet')
  await expect(page.locator('dialog [data-product=noir-velvet]')).toBeFocused()
  await page.locator('dialog [data-product=belle-ame]').click()
  await expect(page.locator('.size-label')).toContainText('200 mL')
  await page.locator('[data-buy=belle-ame]').click()
  await expect(page.locator('.cart-lines')).toContainText('Belle Âme')
  await expect(page.locator('.totals')).toContainText('45,90')
  await close(page)
  await expect(page.locator('[data-filter=gourmand]')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('[data-filter=floral]').click()
  await open(page, 'compare')
  await expect(two).toHaveValue('libera')
})

test('a comparação parte dos favoritos e distingue notas com nomes parecidos', async ({ page }) => {
  for (const id of ['libera', 'noir-velvet']) await page.locator(`.product [data-save=${id}]`).click()
  await open(page, 'saved')
  await page.getByRole('button', { name: 'Comparar favoritos' }).click()
  await expect(page.getByLabel('Primeira fragrância')).toHaveValue('libera')
  await expect(page.getByLabel('Segunda fragrância')).toHaveValue('noir-velvet')
  await expect(page.locator('.comparison tbody tr:not(.legend) strong')).toHaveText([
    'jasmim sambac',
    'Jasmim sambac',
  ])
  await page.locator('dialog [data-product=libera]').click()
  await page.getByRole('button', { name: 'Comparação' }).click()
  await expect(page.getByLabel('Segunda fragrância')).toHaveValue('noir-velvet')
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog')).not.toBeVisible()
  await page.locator('[data-filter=oriental]').click()
  await open(page, 'compare')
  await expect(page.getByLabel('Primeira fragrância')).toHaveValue('noir-velvet')
  await expect(page.getByLabel('Segunda fragrância')).not.toHaveValue('noir-velvet')
})

test('comparação e busca por notas seguem os critérios automáticos de acessibilidade nos dois temas', async ({
  page,
}) => {
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.locator('footer .theme').click()
    for (const view of ['compare', 'search']) {
      await open(page, view)
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
      expect
        .soft(violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]))
        .toEqual([])
      await close(page)
    }
  }
})

test('as 21 duplas mantêm os preços e as ações visíveis também nas telas baixas', async ({
  page,
  isMobile,
}) => {
  await open(page, 'compare')
  const picks = page.locator('.comparison select')
  const initial = page.viewportSize()
  const compact = isMobile ? { width: 360, height: 640 } : { width: 1280, height: 720 }
  for (const size of [initial, compact]) {
    await page.setViewportSize(size)
    // Cada par aparece uma vez. A última fragrância permanece à direita ao trocar a coluna esquerda.
    const ids = chapters.map(([id]) => id)
    for (const [i, first] of ids.slice(0, -1).entries()) {
      await picks.nth(0).selectOption(first)
      for (const second of ids.slice(i + 1)) {
        await picks.nth(1).selectOption(second)
        const fit = await page.locator('#panel').evaluate(
          (dialog, [first, second]) => {
            const bounds = dialog.getBoundingClientRect()
            const controls = dialog.querySelectorAll('.comparison-actions button')
            const prices = dialog.querySelectorAll('.comparison-actions span')
            return (
              dialog.scrollWidth === dialog.clientWidth &&
              dialog.scrollHeight === dialog.clientHeight &&
              prices.length === 2 &&
              [...prices].every(
                (p) => p.textContent.replaceAll('\u00a0', ' ') === '200 mL · R$ 45,90',
              ) &&
              controls.length === 2 &&
              [...controls].every((button, index) => {
                const rect = button.getBoundingClientRect()
                return (
                  button.dataset.product === [first, second][index] &&
                  rect.top >= bounds.top &&
                  rect.bottom <= bounds.bottom &&
                  rect.height >= 44
                )
              })
            )
          },
          [first, second],
        )
        expect(fit, `${size.width} px · ${first} e ${second}`).toBe(true)
      }
    }
  }
})

test('sacola antiga conserva só as unidades de 200 mL ao novo preço', async ({ page }) => {
  await page.evaluate(() =>
    localStorage.setItem(
      'sencier.cart',
      JSON.stringify([
        { id: 'belle-ame', vol: 30, qty: 3 },
        { id: 'libera', vol: 15, qty: 1 },
        { id: 'noir-velvet', vol: 200, qty: 2 },
      ]),
    ),
  )
  await page.reload()
  await open(page, 'cart')
  await expect(page.locator('.cart-item')).toHaveCount(1)
  await expect(page.locator('.cart-item')).toContainText('Noir Velvet')
  await expect(page.locator('.totals')).toContainText('91,80')
  const text = new URL(await page.locator('.cart-footer a').getAttribute('href')).searchParams.get(
    'text',
  )
  expect(text).toContain('2 × Noir Velvet (200 mL)')
  expect(text).not.toMatch(/(15|30) mL|desconto/i)
})

test('a oitava posição acompanha os filtros e leva ao teste de fragrâncias', async ({ page }) => {
  await page.locator('.skip-wheel').click()
  const card = page.locator('.guide-card')
  await page.locator('[data-filter=floral]').click()
  await expect(card).toBeHidden()
  await page.locator('[data-filter=all]').click()
  await expect(card).toBeVisible()
  const last = page.locator('.product').last()
  expect((await card.locator('.photo').boundingBox()).height).toBeCloseTo(
    (await last.locator('.photo').boundingBox()).height,
    0,
  )
  await card.click()
  await expect(page.locator('dialog [data-answer]')).toHaveCount(7)
})

test('seletor compacto preserva sete imagens e o alinhamento ao mudar de perfume', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const selectors = page.locator('.scent-list button')
  const positions = await selectors.evaluateAll(async (buttons) =>
    Promise.all(
      buttons.map(async (button) => {
        const art = getComputedStyle(button, '::before')
        const img = new Image()
        img.src = art.backgroundImage.slice(5, -2)
        await img.decode()
        return button.getBoundingClientRect().y
      }),
    ),
  )
  expect(new Set(positions).size).toBe(1)
  const y = (await page.locator('.story-action a').boundingBox()).y
  for (const [id] of chapters) {
    await page.locator('.scent-list [data-scent="' + id + '"]').click()
    await expect(page.locator('.story-action a')).toHaveAttribute('data-product', id)
    expect((await page.locator('.story-action a').boundingBox()).y).toBeCloseTo(y, 0)
  }
})
