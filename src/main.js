import {
  createElement,
  Heart,
  Menu,
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Search,
  ShoppingBag,
  Truck,
  ChevronDown,
  ChevronRight,
  X,
  Minus,
  Plus,
  Moon,
  Sun,
  Trash2,
  Check,
  Rotate3d,
  Copy,
  LayoutGrid,
} from 'lucide'
import { startExperience } from './experience.js'
import { preparePortraits } from './portraits.js'
import { reduced, transitionIn, reflow } from './motion.js'
import wordmark from './wordmark.svg?raw'
import {
  PRODUCTS,
  FREE_SHIPPING,
  WHATSAPP,
  BOTTLE,
  KITS,
  product,
  money,
  totals,
  orderText,
  questions,
  match,
} from './catalog.js'
import { drawBottle3D, LABEL } from './bottle.js'
import { phases, plantIndex, bindSearch, comparisonTable, renderComparison } from './discovery.js'

const icons = {
  Heart,
  Menu,
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Search,
  ShoppingBag,
  Truck,
  ChevronDown,
  ChevronRight,
  X,
  Minus,
  Plus,
  Moon,
  Sun,
  Trash2,
  Check,
  Rotate3d,
  Copy,
  LayoutGrid,
}
const icon = (name) =>
  createElement(icons[name], { 'aria-hidden': 'true', 'stroke-width': 1.55 }).outerHTML
const $ = (selector, base = document) => base.querySelector(selector)
const $$ = (selector, base = document) => [...base.querySelectorAll(selector)]
const price = money(BOTTLE.price)
const img = (p, lazy = false) =>
  `<img data-photo="${p.id}" src="./images/${p.id}.webp" alt="${p.name}" ${lazy ? 'loading="lazy"' : ''}>`
const storage = {
  memory: new Map(),
  read(key, fallback, onError = fallback) {
    if (this.memory.has(key)) return this.memory.get(key)
    try {
      return JSON.parse(localStorage.getItem('sencier.' + key)) ?? fallback
    } catch {
      return onError
    }
  },
  write(key, value) {
    try {
      localStorage.setItem('sencier.' + key, JSON.stringify(value))
      this.memory.delete(key)
    } catch {
      this.memory.set(key, value)
    }
  },
}
const restoreArray = (key, current) => {
  const value = storage.read(key, [], current)
  return Array.isArray(value) ? value : []
}
const readCart = (current) =>
  restoreArray('cart', current).filter(
    (item) =>
      item && product(item.id) && item.vol === 200 && Number.isSafeInteger(item.qty) && item.qty > 0,
  )
const readSaved = (current) => new Set(restoreArray('saved', current).filter((id) => product(id)))
let cart = readCart()
let saved = readSaved()
const panel = $('#panel')
const menu = $('#collection-menu')
const trigger = $('#open-collection')
const mobile = window.matchMedia('(max-width:700px)')
let productOrigin,
  answers = []
$$('[data-icon]').forEach((el) => {
  el.outerHTML = icon(el.dataset.icon)
})

function favorite(p) {
  return `<button class="icon save" data-save="${p.id}" aria-pressed="${saved.has(p.id)}" aria-label="Favoritar ${p.name}">${icon('Heart')}</button>`
}
function sync() {
  const { count } = totals(cart)
  $('.count').textContent = count
  $('.count').hidden = !count
  $('[data-open="cart"]').setAttribute(
    'aria-label',
    `Sacola, ${count} ${count === 1 ? 'item' : 'itens'}`,
  )
  $$('[data-open="saved"]').forEach((el) => el.classList.toggle('filled', saved.size > 0))
  $$('[data-save]').forEach((el) => el.setAttribute('aria-pressed', saved.has(el.dataset.save)))
}

function card(p) {
  // Belle Âme participa tanto de Doces como de Florais.
  const profiles = p.family.includes('Gourmand') ? [p.filter, 'gourmand'] : [p.filter]
  const url = '#produto/' + p.id
  return `<article class="product" data-family="${[...new Set(profiles)].join(' ')}" aria-labelledby="name-${p.id}">
    <div class="photo">
      <a class="portrait" href="${url}" data-product="${p.id}" data-scent="${p.id}" aria-label="Ver ${p.name}">
        <span class="arch" aria-hidden="true"></span>
        <span class="vial"><img src="./images/frasco-${p.id}.webp" alt="" width="246" height="832" loading="lazy" draggable="false"></span>
        <span class="note opening" aria-hidden="true"></span>
        <span class="note blossom" aria-hidden="true"></span>
        <span class="note trail" aria-hidden="true"></span>
      </a>${favorite(p)}
    </div>
    <div class="product-meta">
      <h3 id="name-${p.id}"><a href="${url}" data-product="${p.id}">${p.name}</a></h3>
      <p>${p.profile}</p>
    </div>
    <div class="card-buy">
      <div class="price"><span>${BOTTLE.label}</span> <strong>${price}</strong></div>
      <button class="round icon" data-add="${p.id}" aria-label="Adicionar ${p.name} de ${BOTTLE.label} à sacola">${icon('Plus')}</button>
    </div>
  </article>`
}
function kitCard(kit) {
  const total = kit.items.length * BOTTLE.price
  const names = kit.items.map((id) => product(id).name)
  const last = names.pop()
  return `<article class="kit">
    <div class="kit-picture">${img(kit, true)}</div>
    <div class="kit-caption"><h3>${kit.name}</h3><span>${kit.items.length} × ${BOTTLE.label}</span></div>
    <p>${names.join(', ')} e ${last}</p>
    <div class="kit-price"><div>${money(total)}</div>
    <button class="btn" data-kit="${kit.id}">Adicionar ${kit.id} ${icon('Plus')}</button></div>
  </article>`
}
function filter(family) {
  if ($('[data-filter][aria-pressed=true]').dataset.filter === family) return
  $$('[data-filter]').forEach((el) => el.setAttribute('aria-pressed', el.dataset.filter === family))
  const cards = $$('.product')
  reflow(cards, () => {
    cards.forEach((el) => {
      el.hidden = family !== 'all' && !el.dataset.family.split(' ').includes(family)
    })
    const count = cards.filter((el) => !el.hidden).length
    $('.guide-card').hidden = family !== 'all'
    $('.products').dataset.count = count
    $('#filtered').textContent = count === 1 ? '1 fragrância' : count + ' fragrâncias'
  })
}
function dropdown(show) {
  menu.hidden = !show
  trigger.setAttribute('aria-expanded', show)
}
function theme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  $$('.theme').forEach((button) => {
    button.innerHTML = dark ? icon('Sun') + 'Tema claro' : icon('Moon') + 'Tema escuro'
  })
  storage.write('dark', dark)
}

$$('.brand').forEach((el) => {
  el.innerHTML = wordmark
})
$('#threshold').textContent = money(FREE_SHIPPING).replace(',00', '')
$('#support-link')?.setAttribute('href', 'https://wa.me/' + WHATSAPP)
menu.innerHTML =
  `<a href="#colecao">Ver todas as fragrâncias ${icon('ArrowRight')}</a>` +
  PRODUCTS.map(
    (p) => `<button data-product="${p.id}">${p.name}<small>${p.family}</small></button>`,
  ).join('')
$('#products').innerHTML = PRODUCTS.map(card).join('')
preparePortraits($$('.portrait'))
$('#sets').innerHTML = KITS.map(kitCard).join('')
theme(storage.read('dark', false))
sync()
startExperience()
if (new URLSearchParams(location.search).get('fps') === '1') import('./measure.js')

const closeButton = `<button class="icon close" data-close aria-label="Fechar">${icon('X')}</button>`
const seeAll = `<a class="btn" href="#colecao">Ver fragrâncias ${icon('ArrowRight')}</a>`
function show(type, content, focus = '[data-close]') {
  const changed = panel.open && panel.dataset.view !== type
  // Uma única entrada para a gaveta, inclusive ao trocar de tela ou quantidade.
  if (type !== 'product' && history.state?.panel !== type) {
    if (history.state?.panel) history.replaceState({ panel: type }, '')
    else history.pushState({ panel: type }, '')
  }
  panel.dataset.view = type
  panel.innerHTML = content
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
  const initialFocus = $(focus, panel) || $('[data-close]', panel)
  initialFocus.focus({ preventScroll: true })
  if (changed) transitionIn(panel, { x: type === 'cart' ? 18 : 0, y: type === 'product' ? 12 : 0 })
}
function heading(text) {
  return `<div class="panel-top"><h2 id="panel-title">${text}</h2>${closeButton}</div>`
}
function navMenu() {
  show(
    'menu',
    `${heading('Menu')}<nav class="drawer-links">
    <a href="#colecao">Fragrâncias ${icon('ArrowRight')}</a>
    <a href="#kits">Kits ${icon('ArrowRight')}</a>
    <a href="#essencia">A Senciér ${icon('ArrowRight')}</a>
    <button data-open="quiz">Me ajude a escolher ${icon('ChevronRight')}</button>
    <button data-open="search">Buscar ${icon('Search')}</button>
    <button data-open="saved">Favoritos ${icon('Heart')}</button>
  </nav><button class="theme"></button>`,
  )
  theme(document.documentElement.dataset.theme === 'dark')
}

function result(p, description = `<small>${p.profile}</small>`) {
  return `<div class="result"><button data-product="${p.id}">
    ${img(p)}<span>${p.name}${description}<small>${BOTTLE.label} · ${price}</small></span>
  </button>${favorite(p)}</div>`
}
function favorites(focus) {
  const items = [...saved].map((id) => result(product(id))).join('')
  const compareButton =
    saved.size > 1 ? '<button class="text-link" data-open="compare">Comparar favoritos</button>' : ''
  show(
    'saved',
    heading('Favoritos') +
      (items
        ? `<div class="results">${items}${compareButton}</div>`
        : `<div class="empty">${icon('Heart')}<p>Toque no coração de uma fragrância para guardá-la aqui.</p>${seeAll}</div>`),
    focus,
  )
}
function search(query = '') {
  show(
    'search',
    `${heading('Buscar')}<label class="searchfield">${icon('Search')}
    <input type="search" id="query" placeholder="Fragrância ou nota olfativa" aria-label="Buscar por fragrância ou nota" autocomplete="off">
    </label>${plantIndex}<div class="results" aria-live="polite"></div>`,
    // No celular, o teclado só abre quando a pessoa escolhe digitar.
    mobile.matches || query ? '[data-close]' : '#query',
  )
  bindSearch(panel, result, query)
}

let pair = []
let comparisonSource
function compare() {
  const fromSaved = panel.open && panel.dataset.view === 'saved'
  const source = fromSaved
    ? 'saved:' + [...saved].join(',')
    : $('[data-filter][aria-pressed=true]').dataset.filter
  if (source !== comparisonSource) {
    const candidates = fromSaved
      ? [...saved].map(product)
      : $$('.product:not([hidden]) .portrait').map((link) => product(link.dataset.product))
    // Quando só há uma noturna, o outro seletor ainda precisa de uma opção distinta.
    pair = [...new Set([...candidates, ...PRODUCTS])].slice(0, 2)
    comparisonSource = source
  }
  showComparison()
}
function showComparison() {
  show('compare', heading('Comparar notas') + comparisonTable(icon('ChevronDown')))
  renderComparison(panel, pair)
  $$('.comparison select', panel).forEach((select, i) => {
    select.onchange = () => {
      pair[i] = product(select.value)
      renderComparison(panel, pair)
    }
  })
}
const backLabels = { compare: 'Comparação', search: 'Busca', saved: 'Favoritos' }
let modelSize

function productPanel(id) {
  modelSize?.disconnect()
  const p = product(id)
  const back = backLabels[productOrigin?.view]
  show(
    'product',
    `<div class="detail">
    ${closeButton}
    <div class="preview">
      ${p.id === 'noir-velvet' ? '<img src="./images/campanha-noir-velvet.webp" alt="Noir Velvet">' : img(p)}
      <div class="model" role="group" aria-label="Dossiê 360°" hidden style="--tint:${p.liquid}">
        <div class="model-header">
          <button class="flip" type="button">Ver verso</button>
          <small>Ilustração <output aria-live="off">0°</output></small>
        </div>
        <div class="model-notes" style="background-image:url('./images/notas-${p.id}.webp')"></div>
        <canvas aria-label="Ilustração giratória de ${p.name}"></canvas>
        <div class="label-copy" hidden>
          <p><strong>Modo de uso</strong> ${LABEL.use.join(' ')}</p>
          <p><strong>Cuidados</strong> ${LABEL.care.join(' ')}</p>
        </div>
        <div class="rotate">
          <button class="icon" data-rotate="-45" aria-label="Girar à esquerda">${icon('ArrowLeft')}</button>
          <input type="range" min="0" max="360" step="1" value="0" aria-label="Ângulo do frasco">
          <button class="icon" data-rotate="45" aria-label="Girar à direita">${icon('ArrowRight')}</button>
        </div>
      </div>
      <button class="view-toggle" aria-pressed="false">${icon('Rotate3d')} Ver em 360°</button>
    </div>
    <div class="detail-info">
      ${back ? `<button class="return-to" data-return>${icon('ArrowLeft')}${back}</button>` : `<p class="eyebrow">${p.family}</p>`}
      <div class="detail-title"><h2 id="panel-title">${p.name}</h2>${favorite(p)}</div>
      <p>${p.desc}</p>
      <dl>${Object.entries(phases)
        .map(([key, name]) => `<div><dt>${name}</dt><dd>${p.notes[key]}</dd></div>`)
        .join('')}</dl>
      <p class="size-label">Body splash · ${BOTTLE.label}</p>
      <button class="btn buy" data-buy="${p.id}">Adicionar à sacola <span>${price}</span></button>
      <details><summary>${p.ingredients ? 'Uso e composição' : 'Modo de uso'}</summary>
        <p>Borrife a 15 cm da pele. Uso externo. Evite olhos, mucosas e pele irritada. Em caso de irritação, suspenda o uso. Inflamável. Conserve longe de calor e do alcance de crianças.</p>
        ${p.ingredients ? `<p>${p.ingredients}</p>` : ''}
      </details>
    </div></div>`,
  )
  const model = $('.model')
  const canvas = $('canvas', panel)
  const range = $('.rotate input')
  const reading = $('.label-copy')
  const output = $('output', model)
  const flip = $('.flip')
  const toggle = $('.view-toggle')
  const texture = new Image()
  let angle = 0,
    rendered = 0,
    frame
  function switchView() {
    cancelAnimationFrame(frame)
    model.hidden = !model.hidden
    $('.preview img').hidden = !model.hidden
    toggle.setAttribute('aria-pressed', !model.hidden)
    toggle.innerHTML = icon('Rotate3d') + (model.hidden ? ' Ver em 360°' : ' Ver foto')
    if (model.hidden) modelSize.disconnect()
    else {
      modelSize.observe(canvas)
      rotate(angle)
      flip.focus({ preventScroll: true })
    }
  }
  toggle.onclick = () => {
    if (texture.naturalWidth) return switchView()
    if (texture.src) return
    toggle.textContent = 'Carregando…'
    texture.onload = () => {
      if (canvas.isConnected && panel.open) switchView()
    }
    texture.onerror = () => {
      toggle.disabled = true
      toggle.textContent = '360° indisponível'
    }
    texture.src = `./images/frasco-${p.id}.webp`
  }
  function draw(degrees) {
    if (!canvas.isConnected || !panel.open || model.hidden) return
    rendered = degrees
    drawBottle3D(canvas, texture, p, rendered)
    reading.hidden = !showsBack(rendered)
  }
  const showsBack = (degrees) => Math.abs(Math.abs(degrees % 360) - 180) <= 32
  modelSize = new ResizeObserver(() => draw(rendered))
  // O alcance do controle é contínuo. Só as setas e o atalho de face interpolam.
  function rotate(deg, animate = false) {
    cancelAnimationFrame(frame)
    angle = deg === 360 ? deg : ((deg % 360) + 360) % 360
    const back = showsBack(angle)
    range.value = angle
    range.setAttribute('aria-valuetext', angle + '°' + (back ? ', verso' : ''))
    output.value = angle + '°'
    const action = back ? 'Ver frente' : 'Ver verso'
    if (flip.textContent !== action) flip.textContent = action
    if (!animate || reduced.matches) return draw(angle)
    const from = rendered
    const distance = ((angle - from + 540) % 360) - 180
    const start = performance.now()
    const tick = (time) => {
      if (!canvas.isConnected || !panel.open) return
      const progress = reduced.matches ? 1 : Math.min(1, Math.max(0, (time - start) / 270))
      draw(progress < 1 ? from + distance * (1 - (1 - progress) ** 3) : angle)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  flip.onclick = () => rotate(showsBack(angle) ? 0 : 180, true)
  for (const button of $$('[data-rotate]', model))
    button.onclick = () => rotate(angle + Number(button.dataset.rotate), true)
  range.oninput = () => rotate(Number(range.value))
  let start = 0,
    initial = 0
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    start = e.clientX
    initial = Math.round(rendered)
    rotate(initial)
  }
  canvas.onpointermove = (e) => {
    if (!e.isPrimary || !canvas.hasPointerCapture(e.pointerId)) return
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => rotate(Math.round(initial + (start - e.clientX) * 1.5)))
  }
}

function quiz() {
  const step = answers.length
  if (step === questions.length) {
    const p = match(answers)
    show(
      'quiz',
      `${heading('Sua assinatura')}<div class="quiz-result">
      ${img(p)}<h3>${p.name}</h3><p>${p.desc}</p>
      ${p.layerWith ? `<p>Para combinar na pele, experimente com <em>${p.layerWith}</em>.</p>` : ''}
      <button class="btn" data-product="${p.id}">Ver fragrância ${icon('ArrowRight')}</button>
      <button class="text-link" data-open="quiz">Refazer quiz</button></div>`,
    )
    return
  }
  const question = questions[step]
  show(
    'quiz',
    `${closeButton}<div class="quiz-inner">
    <div>Pergunta ${step + 1} de ${questions.length}</div>
    <h2 id="panel-title">${question.title}</h2>
    ${question.options.map((text, i) => `<button data-answer="${i}">${text}${icon('ChevronRight')}</button>`).join('')}
    ${step ? `<button class="text-link" data-back>${icon('ArrowLeft')} Anterior</button>` : ''}
    </div>`,
  )
}

function add(id) {
  const row = cart.find((i) => i.id === id)
  if (row) row.qty++
  else cart.push({ id, vol: 200, qty: 1 })
}
function cartLine({ id, qty }) {
  const p = product(id)
  return `<article class="cart-item" data-item="${id}">${img(p)}
    <div><h3>${p.name}</h3><small>Body splash · ${BOTTLE.label}</small>
      <div class="qty">
        <button class="icon" data-adjust="-1" aria-label="Diminuir ${p.name}" ${qty === 1 ? 'disabled' : ''}>${icon('Minus')}</button>
        <span>${qty}</span>
        <button class="icon" data-adjust="1" aria-label="Aumentar ${p.name}">${icon('Plus')}</button>
      </div>
    </div>
    <div><button class="icon" data-adjust="0" aria-label="Remover ${p.name}">${icon('Trash2')}</button>
    <span>${money(BOTTLE.price * qty)}</span></div>
  </article>`
}
function bag(restoreFocus) {
  sync()
  const { count, total, remaining } = totals(cart)
  const scroll = restoreFocus ? $('.cart-lines')?.scrollTop : 0
  if (!cart.length)
    return show(
      'cart',
      `${heading('Sua sacola')}<div class="empty">${icon('ShoppingBag')}<p>Sua sacola está vazia.</p>${seeAll}</div>`,
    )
  show(
    'cart',
    `${heading('Sua sacola')}
    <div class="delivery">${icon('Truck')} ${remaining ? 'Faltam ' + money(remaining) + ' para o frete grátis' : 'Você ganhou frete grátis!'}
      <progress value="${Math.min(total, FREE_SHIPPING)}" max="${FREE_SHIPPING}" aria-label="Progresso para frete grátis"></progress>
    </div>
    <div class="cart-lines">${cart.map(cartLine).join('')}</div>
    <div class="cart-footer">
      <div class="totals" aria-live="polite">
        <p><span>${count} ${count === 1 ? 'frasco' : 'frascos'}</span><span>${remaining ? 'Frete a confirmar' : 'Frete grátis'}</span></p>
        <p><strong>Total dos produtos</strong><strong>${money(total)}</strong></p>
      </div>
      <a class="btn" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(orderText(cart))}" target="_blank" rel="noopener noreferrer">Abrir pedido no WhatsApp ${icon('ArrowUpRight')}</a>
      <div class="cart-actions">
        <button class="text-link" id="order">${icon('Copy')} Copiar pedido</button>
        <button class="text-link" data-close>Continuar comprando</button>
      </div>
      <p id="copied" role="status"></p>
    </div>`,
    restoreFocus,
  )
  $('.cart-lines').scrollTop = scroll
  $('#order').onclick = async () => {
    const output = $('#copied')
    const message = orderText(cart)
    try {
      await navigator.clipboard.writeText(message)
      output.innerHTML = icon('Check') + 'Pedido copiado! Cole na conversa com a Senciér no WhatsApp.'
    } catch {
      output.innerHTML =
        'Selecione e copie o pedido para o WhatsApp.<textarea readonly aria-label="Texto do pedido"></textarea>'
      const area = $('textarea', output)
      area.value = message
      area.select()
    }
  }
}

const views = {
  menu: navMenu,
  search,
  compare,
  saved: favorites,
  quiz: () => {
    answers = []
    quiz()
  },
  cart: bag,
}
window.addEventListener('storage', ({ key }) => {
  const updateCart = key === null || key === 'sencier.cart'
  const updateSaved = key === null || key === 'sencier.saved'
  if (!updateCart && !updateSaved) return
  if (updateCart) cart = readCart(cart)
  if (updateSaved) saved = readSaved([...saved])
  sync()
  if (!panel.open) return
  const active = document.activeElement
  const { adjust, product, save } = active.dataset
  const top = panel.scrollTop
  if (updateCart && panel.dataset.view === 'cart') {
    const item = active.closest('[data-item]')?.dataset.item
    const focus = item
      ? `[data-item="${item}"] [data-adjust="${adjust}"]:enabled`
      : ['#order', '.cart-footer a', '.cart-actions [data-close]', '[data-close]'].find((selector) =>
          active.matches(selector),
        )
    bag(focus)
  }
  if (updateSaved && panel.dataset.view === 'saved') {
    favorites(product ? `[data-product="${product}"]` : save ? `[data-save="${save}"]` : undefined)
  }
  panel.scrollTop = top
})
document.addEventListener('click', (event) => {
  if (!event.target.closest('.nav-drop')) dropdown(false)
  if (event.target === panel) {
    const { left, top, right, bottom } = panel.getBoundingClientRect()
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom)
      dismiss()
    return
  }
  const target = event.target.closest('button, a')
  if (!target) return
  const data = target.dataset
  if (target.matches('a[target="_blank"]')) return
  if (target === trigger) return dropdown(menu.hidden)
  if (target.closest('.nav-drop')) {
    dropdown(false)
    trigger.focus({ preventScroll: true })
  }
  if ('return' in data) return history.back()
  if (data.product) {
    if (target.matches('a') && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return
    event.preventDefault()
    productOrigin = {
      url: location.href,
      top: scrollY,
      control: document.activeElement,
      view: panel.open ? panel.dataset.view : null,
      id: data.product,
      query: $('#query', panel)?.value,
      scroll: panel.scrollTop,
    }
    const { control, ...origin } = productOrigin
    history.pushState({ fromShop: true, origin }, '', '#produto/' + data.product)
    return productPanel(data.product)
  }
  if (target.matches('[href="#colecao"]')) filter('all')
  if ('close' in data) return dismiss()
  if (target.matches('a')) {
    // Saltos longos não devem disparar uma sequência acelerada de fragrâncias.
    if (!event.defaultPrevented && target.hash && !event.ctrlKey && !event.metaKey) {
      const section = document.getElementById(target.hash.slice(1))
      if (
        section &&
        (panel.open || Math.abs(section.getBoundingClientRect().top) > window.innerHeight * 1.4)
      ) {
        event.preventDefault()
        if (panel.open) {
          panel.close()
          if (location.hash === target.hash) history.back()
          else history.replaceState(null, '', target.hash)
        } else if (location.hash !== target.hash) history.pushState(null, '', target.hash)
        section.scrollIntoView({ behavior: 'instant' })
        section.tabIndex = -1
        section.focus({ preventScroll: true })
      }
    }
    return
  }
  if (target.classList.contains('theme')) return theme(document.documentElement.dataset.theme !== 'dark')
  if (data.open) return views[data.open]()
  if (data.filter) return filter(data.filter)
  if (data.save) {
    saved = readSaved([...saved])
    if (saved.has(data.save)) saved.delete(data.save)
    else saved.add(data.save)
    storage.write('saved', [...saved])
    sync()
    if (panel.open && panel.dataset.view === 'saved') favorites()
  }
  if (data.add || data.buy || data.kit) {
    cart = readCart(cart)
    if (data.kit) KITS.find((k) => k.id === data.kit).items.forEach(add)
    else add(data.add || data.buy)
    storage.write('cart', cart)
    if (data.buy) return buyProduct()
    bag()
  }
  if (data.adjust) {
    cart = readCart(cart)
    const id = target.closest('[data-item]').dataset.item
    const i = cart.findIndex((row) => row.id === id)
    if (i < 0) return bag()
    if (data.adjust === '0') cart.splice(i, 1)
    else cart[i].qty = Math.max(1, cart[i].qty + Number(data.adjust))
    storage.write('cart', cart)
    const row = cart[Math.min(i, cart.length - 1)]
    const adjustment = data.adjust === '-1' && row?.qty === 1 ? '1' : data.adjust
    bag(`[data-item="${row?.id}"] [data-adjust="${adjustment}"]`)
  }
  if (data.answer) {
    answers.push(Number(data.answer))
    quiz()
    transitionIn($('.quiz-inner, .quiz-result', panel), { x: 12 })
  }
  if ('back' in data) {
    answers.pop()
    quiz()
    transitionIn($('.quiz-inner', panel), { x: -12 })
  }
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !menu.hidden) {
    dropdown(false)
    trigger.focus()
  }
})
document.addEventListener('focusin', (e) => {
  if (!e.target.closest('.nav-drop')) dropdown(false)
})
mobile.addEventListener('change', () => dropdown(false))

function endPreview() {
  modelSize?.disconnect()
  modelSize = undefined
}
function collection() {
  history.replaceState(null, '', '#colecao')
  $('#colecao').scrollIntoView({ behavior: 'instant' })
}
function dismiss() {
  // O X fecha toda a gaveta. Voltar na ficha retorna à busca ou à comparação.
  if (history.state?.fromShop) return history.go(productOrigin?.view ? -2 : -1)
  if (history.state?.panel) return history.back()
  endPreview()
  panel.close()
  collection()
}
panel.addEventListener('cancel', (event) => {
  event.preventDefault()
  dismiss()
})

let buying = false
function buyProduct() {
  endPreview()
  if (productOrigin?.view) {
    // Substitui a gaveta de origem pela sacola sem empilhar duas entradas iguais.
    buying = true
    return history.back()
  }
  if (productOrigin) history.replaceState({ panel: 'cart' }, '', productOrigin.url)
  else collection()
  productOrigin = null
  bag()
}
function restoreLocation() {
  const p = product(location.hash.match(/^#produto\/([a-z-]+)$/)?.[1])
  if (p) {
    productOrigin = history.state?.origin
    return productPanel(p.id)
  }
  endPreview()
  const view = history.state?.panel
  if (buying) {
    buying = false
    bag()
  } else if (view && views[view]) {
    if (view === 'compare' && pair.length) showComparison()
    else if (view === 'search') search(productOrigin?.query)
    else if (view === 'quiz') quiz()
    else views[view]()
  } else if (panel.open) panel.close()
  // Ao voltar para uma âncora, o navegador pode focar o início da seção.
  // Retome o cartão ou menu de origem sem tirar o foco de uma sacola aberta.
  if (productOrigin?.url === location.href) {
    const origin = productOrigin
    requestAnimationFrame(() => {
      if (location.href !== origin.url) return
      window.scrollTo({ top: origin.top, behavior: 'instant' })
      if (panel.open && panel.dataset.view === origin.view) {
        panel.scrollTop = origin.scroll
        $(`[data-product="${origin.id}"]`, panel)?.focus({ preventScroll: true })
      } else if (!panel.open && origin.control?.isConnected) {
        origin.control.focus({ preventScroll: true })
      }
    })
  }
  productOrigin = null
}
window.addEventListener('popstate', restoreLocation)
restoreLocation()
