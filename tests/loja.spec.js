import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const open = (page, view) => page.locator(`[data-open="${view}"]:visible`).first().click()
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
  await expect(page.locator('.product')).toHaveCount(4)
  await page.evaluate(() => document.fonts.ready)
})
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([])
})

test('vitrine, navegação, carrossel e famílias', async ({ page, isMobile }) => {
  const next = page.getByLabel('Próxima fragrância')
  for (const name of [
    'Noir Velvet',
    'Sol Doré',
    'Ambre Caramel',
    'Doux Pistacchio',
    'Libéra',
    'Belle Âme',
  ]) {
    await next.click()
    await expect(page.locator('.wheel-name')).toContainText(name)
  }
  await expect(page.locator('.copy .btn svg')).toBeVisible()
  await page.locator('.copy a').click()
  await expect(page).toHaveURL(/#colecao$/)
  await expect(page.locator('.section-top').first()).toBeInViewport()
  for (const [filter, count] of [
    ['floral', 2],
    ['oriental', 1],
    ['gourmand', 1],
    ['all', 4],
  ]) {
    await page.locator(`[data-filter="${filter}"]`).click()
    await expect(page.locator('.product:visible')).toHaveCount(count)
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
test('giro 360°, composição, tamanhos e preço na sacola', async ({ page }) => {
  for (const [id, vol, price] of [
    ['belle-ame', 200, '64,90'],
    ['noir-velvet', 30, '28,90'],
    ['doux-pistacchio', 15, '16,90'],
    ['libera', 30, '28,90'],
  ]) {
    await page.locator(`.photo [data-product="${id}"]`).click()
    await page.locator('.view-toggle').click()
    const canvas = page.locator('dialog canvas')
    await expect(canvas).toBeVisible()
    const front = await canvas.evaluate((el) => el.toDataURL())
    for (let i = 0; i < 4; i++) await page.locator('[data-rotate="45"]').click()
    await expect(page.locator('output')).toHaveText('180°')
    expect(await canvas.evaluate((el) => el.toDataURL())).not.toEqual(front)
    await page.locator('dialog summary').click()
    await expect(page.locator('dialog details')).toContainText('Alcohol')
    await page.locator(`[data-volume="${vol}"]`).click()
    await expect(page.locator('.buy')).toContainText(price)
    await page.locator('.buy').click()
    await expect(page.locator('.cart-item').last()).toContainText(vol + ' mL')
    await close(page)
  }
  await page.reload()
  await open(page, 'cart')
  await expect(page.locator('.cart-item')).toHaveCount(4)
  await expect(page.locator('.totals')).toContainText('139,60')
  await expect(page.locator('.delivery')).toContainText('9,40')
})
test('kits, quantidade, frete, remoção e cópia para WhatsApp', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.locator('[data-kit=trio]').click()
  await expect(page.locator('.totals')).toContainText('164,70')
  await expect(page.locator('.totals')).toContainText('30,00')
  await expect(page.locator('.delivery')).toContainText('ganhou frete grátis')
  await page.locator('[data-adjust="1"]').first().click()
  await expect(page.locator('.totals')).toContainText('199,60')
  await page.locator('[data-adjust="-1"]').first().click()
  await page.locator('[data-adjust="0"]').first().click()
  await expect(page.locator('.totals')).toContainText('129,80')
  await expect(page.locator('.delivery')).toContainText('19,20')
  for (let i = 0; i < 2; i++) await page.locator('[data-adjust="0"]').first().click()
  await expect(page.locator('dialog')).toContainText('vazia')
  await close(page)
  await page.locator('[data-kit=quarteto]').click()
  await expect(page.locator('.totals')).toContainText('60,00')
  await page.locator('#order').click()
  await expect(page.locator('#copied')).toContainText('Pedido copiado!')
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  for (const term of [
    'Belle Âme',
    'Libéra',
    'Noir Velvet',
    'Doux Pistacchio',
    '60,00',
    '199,60',
    'Frete grátis',
  ])
    expect(copied).toContain(term)
})
test('sem a área de transferência, cliente pode copiar manualmente', async ({ page }) => {
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await page.locator('[data-add=libera]').click()
  await page.locator('#order').click()
  await expect(page.locator('textarea')).toHaveValue(/Libéra.*64,90/)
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
    : [701, 768, 820, 940, 1024, 1280, 1440, 1920]) {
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
    const cta = await page.locator('.copy .btn').boundingBox()
    const controls = await page.locator('.controls').boundingBox()
    expect(cta.y + cta.height).toBeLessThan(controls.y)
    for (const view of ['cart', 'search', 'saved', 'quiz']) {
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
  await testInfo.attach('Vitrine', { body: await page.screenshot(), contentType: 'image/png' })
  await page.locator('[data-step="1"]').focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.wheel-name')).toHaveText('Noir Velvet')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('.wheel-name')).toHaveText('Belle Âme')
  await page.locator('.photo [data-product=libera]').click()
  await page.locator('[data-volume="30"]').click()
  await expect(page.locator('.photo-caption')).toBeVisible()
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

const chapters = [
  ['noir-velvet', 'Noir Velvet', 'Good Girl', 'Amêndoa'],
  ['belle-ame', 'Belle Âme', 'La Vie Est Belle', 'Pera'],
  ['libera', 'Libéra', 'Libre', 'Tangerina'],
  ['doux-pistacchio', 'Doux Pistacchio', 'Kayali Yum Pistachio Gelato | 33', 'Pistache'],
  ['ambre-caramel', 'Ambre Caramel', 'Cheirosa 71', 'Baunilha'],
  ['sol-dore', 'Sol Doré', 'Cheirosa 62', 'Pistache'],
]

async function position(page, index) {
  await page.evaluate((i) => {
    const section = document.querySelector('#composicoes')
    const unit = (section.offsetHeight - document.querySelector('.story').offsetHeight) / 5
    const top = section.offsetTop - document.querySelector('.masthead').offsetHeight
    scrollTo({ top: top + i * unit, behavior: 'instant' })
  }, index)
}

test('rolagem nos dois sentidos segue a composição e libera a próxima seção', async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const stage = page.locator('.story')
  const top = (await page.locator('.masthead').boundingBox()).height
  const nav = page.locator('.scent-nav')
  await expect(stage).toHaveCSS('position', 'sticky')
  await position(page, 0)
  await expect(page.locator('.wheel-name')).toHaveText('Noir Velvet')
  for (const i of [0, 1, 2, 3, 4, 5, 4, 2, 0]) {
    await position(page, i)
    const [id, name, reference, note] = chapters[i]
    await expect(stage).toHaveAttribute('data-scent', id)
    await expect(page.locator('.scent-name')).toHaveText(name)
    await expect(page.locator('.inspiration strong')).toHaveText(reference)
    await expect(page.locator('.pyramid dd').first()).toContainText(note)
    await expect(page.locator('.showing .ingredients')).toHaveAttribute('src', new RegExp('notas-' + id))
    await expect(page.locator('.scent-list [aria-pressed=true]')).toHaveAttribute(
      'data-index',
      String(i),
    )
    await expect(nav).toBeInViewport({ ratio: 0.98 })
    expect(Math.abs((await stage.boundingBox()).y - top)).toBeLessThanOrEqual(1)
    const layout = await page.evaluate(() => {
      const rect = (s) => document.querySelector(s).getBoundingClientRect()
      return (
        rect('.showing .spray').top >= rect('.story-top').bottom - 2 &&
        rect('.showing .spray').bottom < rect('.scent-nav').top &&
        Math.abs(rect('.showing .spray').left + rect('.showing .spray').width / 2 - innerWidth / 2) <
          innerWidth * 0.075 &&
        rect('.story-copy').top >= rect('.story-top').bottom &&
        rect('.open-file').bottom <= rect('.scent-nav').top + 1 &&
        rect('.pyramid').bottom <= rect('.scent-nav').top + 1
      )
    })
    expect(layout).toBe(true)
    if (i === 3)
      await testInfo.attach('Composição', {
        body: await page.screenshot({ animations: 'disabled' }),
        contentType: 'image/png',
      })
  }
  await position(page, 5)
  await page.mouse.move(192, 350)
  await page.mouse.wheel(0, 380)
  await expect(page.locator('#dossie')).toBeInViewport({ ratio: 0.15 })
  await expect(page.locator('#file-scent')).toHaveValue('sol-dore')
})

test('roda por arraste, setas de composição e abertura do respectivo dossiê', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const wheel = page.locator('.wheel')
  const drag = async (locator) => {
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
  await expect(page.locator('.wheel-name')).toHaveText('Noir Velvet')
  await page.locator('.wheel-name').click()
  await expect(page.locator('.scent-name')).toHaveText('Noir Velvet')
  await expect(page.locator('.story')).toBeInViewport({ ratio: 0.9 })
  await drag(page.locator('.still-life'))
  await expect(page.locator('.scent-name')).toHaveText('Belle Âme')
  await page.locator('[data-next="1"]').focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.scent-name')).toHaveText('Libéra')
  await page.locator('.open-file').click()
  await expect(page.locator('#dossie h2')).toBeInViewport()
  await expect(page.locator('#file-scent')).toHaveValue('libera')
  await expect(page.locator('.file-reading h3')).toHaveText('Libéra')
  await page.locator('[data-face="180"]').click()
  await expect(page.locator('.angle')).toHaveText('180°')
  await page.locator('[data-face="0"]').click()
  await expect(page.locator('.angle')).toHaveText('0°')
  await drag(page.locator('.file-bottle'))
  await expect(page.locator('.angle')).not.toHaveText('0°')
  await page.locator('.file-action button').click()
  await expect(page.locator('#panel-title')).toHaveText('Libéra')
})

test('movimento reduzido mantém as seis opções sem fixação e separa as prévias', async ({ page }) => {
  await expect(page.locator('.story')).toHaveCSS('position', 'relative')
  await page.locator('.wheel-name').click()
  await expect(page.locator('.scent-name')).toHaveText('Belle Âme')
  const scrolled = await page.evaluate(() => scrollY)
  for (let i = 0; i < chapters.length; i++) {
    await page.locator('.scent-list button').nth(i).click()
    await expect(page.locator('.scent-name')).toHaveText(chapters[i][1])
    await expect(page.locator('.inspiration strong')).toHaveText(chapters[i][2])
    expect(await page.evaluate(() => scrollY)).toEqual(scrolled)
  }
  await page.locator('.open-file').click()
  await expect(page.locator('#file-scent')).toHaveValue('sol-dore')
  for (const [id, name] of chapters) {
    await page.locator('#file-scent').selectOption(id)
    await expect(page.locator('.file-reading h3')).toHaveText(name)
    await page.locator('[data-face="180"]').click()
    await expect(page.locator('.file-reading')).toContainText('Como usar')
    await page.locator('[data-face="0"]').click()
    await expect(page.locator('.angle')).toHaveText('0°')
    const preview = ['ambre-caramel', 'sol-dore'].includes(id)
    await expect(page.locator('.file-action button')).toHaveCount(preview ? 0 : 1)
    if (preview) await expect(page.locator('[data-product="' + id + '"]')).toHaveCount(0)
  }
  await page.locator('.file-action a').click()
  await expect(page.locator('#colecao h2')).toBeInViewport()
})
