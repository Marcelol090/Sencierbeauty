import {
  createElement,
  Heart,
  Menu,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  Search,
  ShoppingBag,
  Sparkles,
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
import wordmark from './wordmark.svg?raw'
import {
  PRODUCTS,
  FREE_SHIPPING,
  VOLUMES,
  KITS,
  product,
  money,
  totals,
  orderText,
  questions,
  match,
} from './catalog.js'
import { drawBottle3D } from './bottle.js'

const icons = {
  Heart,
  Menu,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  Search,
  ShoppingBag,
  Sparkles,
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
const price = (vol) => money(VOLUMES[vol].price)
const img = (p, lazy = false) =>
  `<img src="./images/${p.id}.webp" alt="${p.name}" ${lazy ? 'loading="lazy"' : ''}>`
const storage = {
  read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem('sencier.' + key)) ?? fallback
    } catch {
      return fallback
    }
  },
  write(key, value) {
    try {
      localStorage.setItem('sencier.' + key, JSON.stringify(value))
    } catch {
      /* A loja continua em memória quando o navegador bloqueia o armazenamento. */
    }
  },
}
const restoreArray = (key) => {
  const value = storage.read(key, [])
  return Array.isArray(value) ? value : []
}
const cart = restoreArray('cart').filter(
  (item) =>
    item &&
    product(item.id) &&
    [15, 30, 200].includes(item.vol) &&
    Number.isSafeInteger(item.qty) &&
    item.qty > 0,
)
const saved = new Set(restoreArray('saved').filter((id) => product(id)))
const panel = $('#panel')
const menu = $('#collection-menu')
const trigger = $('#open-collection')
const mobile = window.matchMedia('(max-width:700px)')
const reduced = window.matchMedia('(prefers-reduced-motion:reduce)')
let volume = 200,
  selected,
  angle = 0,
  answers = [],
  current = 0
const hero = $('.hero')
$$('[data-icon]').forEach((el) => {
  el.outerHTML = icon(el.dataset.icon)
})
const first = $('.copy').innerHTML
const slides = [
  first,
  `<p class="eyebrow">Floral gourmand</p>
   <h1>Belle <em>Âme</em></h1>
   <p class="intro">Íris e pera se encontram com a doçura da baunilha e do pralinê.</p>
   <button class="btn" data-product="belle-ame">Descobrir Belle Âme ${icon('ArrowRight')}</button>`,
  `<p class="eyebrow">Gourmand cremoso</p>
   <h1>Doux <br><em>Pistacchio</em></h1>
   <p class="intro">Pistache tostado, peônia branca e um toque de chantilly de baunilha.</p>
   <button class="btn" data-product="doux-pistacchio">Conhecer a fragrância ${icon('ArrowRight')}</button>`,
]
function changeSlide(step) {
  current = (current + step + slides.length) % slides.length
  hero.dataset.slide = current
  $$('.scene').forEach((scene, i) => {
    scene.classList.toggle('showing', i === current)
    scene.setAttribute('aria-hidden', i !== current)
  })
  $('.copy').innerHTML = slides[current]
  if (!reduced.matches)
    $('.copy').animate(
      [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 320, easing: 'ease-out' },
    )
  $('#current').textContent = '0' + (current + 1)
  $('.line').style.setProperty('--slide', current)
}
let startTouch
hero.addEventListener(
  'touchstart',
  (e) => {
    startTouch = e.touches[0]
  },
  { passive: true },
)
hero.addEventListener('touchend', (e) => {
  if (!startTouch) return
  const dx = e.changedTouches[0].clientX - startTouch.clientX
  const dy = e.changedTouches[0].clientY - startTouch.clientY
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) changeSlide(dx < 0 ? 1 : -1)
  startTouch = null
})
hero.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') changeSlide(e.key === 'ArrowRight' ? 1 : -1)
})

function favorite(p) {
  return `<button class="icon save" data-save="${p.id}" aria-pressed="${saved.has(p.id)}" aria-label="Favoritar ${p.name}">${icon('Heart')}</button>`
}
function sync() {
  const { count } = totals(cart)
  $('.count').textContent = count
  $('[data-open="cart"]').setAttribute(
    'aria-label',
    `Sacola, ${count} ${count === 1 ? 'item' : 'itens'}`,
  )
  $$('[data-open="saved"]').forEach((el) => el.classList.toggle('filled', saved.size > 0))
  $$('[data-save]').forEach((el) => el.setAttribute('aria-pressed', saved.has(el.dataset.save)))
  storage.write('cart', cart)
  storage.write('saved', [...saved])
}

function card(p) {
  return `<article class="product" data-family="${p.filter}">
    <div class="photo">
      <button data-product="${p.id}" aria-label="Ver ${p.name}">${img(p)}</button>${favorite(p)}
    </div>
    <div class="product-meta">
      <div><h3><button data-product="${p.id}">${p.name}</button></h3><p>${p.family}</p></div>
      <button class="round icon" data-add="${p.id}" aria-label="Adicionar ${p.name} de 200 mL à sacola">${icon('Plus')}</button>
    </div>
    <div class="price">${price(200)} <span>· 200 mL</span></div>
  </article>`
}
function kitCard(kit) {
  const { total, subtotal, discount } = totals(kit.items.map((id) => ({ id, vol: 200, qty: 1 })))
  const names = kit.items.map((id) => product(id).name)
  const last = names.pop()
  return `<article class="kit">
    ${img(kit, true)}
    <div class="kit-caption"><h3>${kit.name}</h3><span>${kit.items.length} × 200 mL</span></div>
    <p>${names.join(', ')} e ${last}</p>
    <div class="kit-price"><div><s>${money(subtotal)}</s> ${money(total)}<small>Economize ${money(discount)}</small></div>
    <button class="btn" data-kit="${kit.id}">Adicionar ${kit.id} ${icon('Plus')}</button></div>
  </article>`
}
function filter(family) {
  $$('[data-filter]').forEach((el) => el.setAttribute('aria-pressed', el.dataset.filter === family))
  $$('.product').forEach((el) => {
    el.hidden = family !== 'all' && el.dataset.family !== family
  })
  const count = $$('.product:not([hidden])').length
  $('#filtered').textContent = count === 1 ? '1 fragrância' : count + ' fragrâncias'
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
menu.innerHTML =
  `<a href="#colecao">Ver toda a coleção ${icon('ArrowRight')}</a>` +
  PRODUCTS.map(
    (p) => `<button data-product="${p.id}">${p.name}<small>${p.family}</small></button>`,
  ).join('')
$('#products').innerHTML = PRODUCTS.map(card).join('')
$('#sets').innerHTML = KITS.map(kitCard).join('')
theme(storage.read('dark', false))
sync()

const closeButton = `<button class="icon close" data-close aria-label="Fechar">${icon('X')}</button>`
const seeAll = `<a class="btn" href="#colecao">Explorar coleção ${icon('ArrowRight')}</a>`
function show(type, content, focus = '[data-close]') {
  panel.dataset.view = type
  panel.innerHTML = content
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
  $(focus, panel)?.focus({ preventScroll: true })
}
function heading(text) {
  return `<div class="panel-top"><h2 id="panel-title">${text}</h2>${closeButton}</div>`
}
function navMenu() {
  show(
    'menu',
    `${heading('Menu')}<nav class="drawer-links">
    <a href="#colecao">Coleção ${icon('ArrowRight')}</a>
    <a href="#kits">Kits ${icon('ArrowRight')}</a>
    <a href="#essencia">A Senciér ${icon('ArrowRight')}</a>
    <button data-open="quiz">Quiz olfativo ${icon('Sparkles')}</button>
    <button data-open="search">Buscar ${icon('Search')}</button>
    <button data-open="saved">Favoritos ${icon('Heart')}</button>
  </nav><button class="theme"></button>`,
  )
  theme(document.documentElement.dataset.theme === 'dark')
}

function result(p) {
  return `<div class="result"><button data-product="${p.id}">
    ${img(p)}<span>${p.name}<small>${p.family}</small><small>${price(200)} · 200 mL</small></span>
  </button>${favorite(p)}</div>`
}
function favorites() {
  show(
    'saved',
    heading('Favoritos') +
      (saved.size
        ? `<div class="results">${PRODUCTS.filter((p) => saved.has(p.id))
            .map(result)
            .join('')}</div>`
        : `<div class="empty">${icon('Heart')}<p>Toque no coração de uma fragrância para guardá-la aqui.</p>${seeAll}</div>`),
  )
}
function search() {
  show(
    'search',
    `${heading('Buscar')}<label class="searchfield">${icon('Search')}
    <input type="search" id="query" placeholder="Fragrância ou nota olfativa" aria-label="Buscar por fragrância ou nota" autocomplete="off">
    </label><div class="results" aria-live="polite"></div>`,
    '#query',
  )
  const normalize = (s) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
  const update = () => {
    const query = normalize($('#query').value)
    const list = PRODUCTS.filter((p) =>
      normalize([p.name, p.family, p.desc, ...Object.values(p.notes), 'body splash'].join(' ')).includes(
        query,
      ),
    )
    $('.results', panel).innerHTML =
      list.map(result).join('') ||
      '<p>Nenhuma fragrância encontrada. Experimente “lavanda” ou “baunilha”.</p>'
  }
  $('#query').addEventListener('input', update)
  update()
}

function productPanel(id, view360 = false) {
  selected = product(id)
  const p = selected
  volume = 200
  angle = 0
  show(
    'product',
    `${closeButton}<div class="detail">
    <div class="preview">
      ${img(p)}
      <small class="photo-caption" hidden>Foto de 200 mL</small>
      <div class="model" hidden>
        <canvas aria-label="Ilustração giratória de ${p.name}"></canvas>
        <div class="rotate">
          <button class="icon" data-rotate="-45" aria-label="Girar à esquerda">${icon('ArrowLeft')}</button>
          <input type="range" min="0" max="360" step="1" value="0" aria-label="Ângulo do frasco">
          <button class="icon" data-rotate="45" aria-label="Girar à direita">${icon('ArrowRight')}</button>
        </div>
        <small>Ilustração · <output>0°</output></small>
      </div>
      <button class="view-toggle" aria-pressed="false">${icon('Rotate3d')} Ver em 360°</button>
    </div>
    <div class="detail-info">
      <p class="eyebrow">${p.family}</p>
      <div class="detail-title"><h2 id="panel-title">${p.name}</h2>${favorite(p)}</div>
      <p>${p.desc}</p>
      <dl>${['Saída', 'Coração', 'Fundo'].map((name, i) => `<div><dt>${name}</dt><dd>${Object.values(p.notes)[i]}</dd></div>`).join('')}</dl>
      <div class="sizes" role="group" aria-label="Volume">
        ${[200, 30, 15].map((v) => `<button data-volume="${v}" aria-pressed="${v === volume}">${VOLUMES[v].label}</button>`).join('')}
      </div>
      <button class="btn buy" data-buy="${p.id}">Adicionar à sacola <span>${price(volume)}</span></button>
      <details><summary>Uso e composição</summary>
        <p>Borrife a 15 cm da pele. Uso externo. Evite olhos, mucosas e pele irritada. Em caso de irritação, suspenda o uso. Inflamável. Conserve longe de calor e do alcance de crianças.</p>
        <p>Alcohol, Deionized Water, Galaxolide, Propylene Glycol, Parfum, Preservatives.</p>
      </details>
    </div></div>`,
  )
  const canvas = $('canvas', panel)
  const range = $('.rotate input')
  const toggle = $('.view-toggle')
  toggle.onclick = () => {
    const model = $('.model')
    model.hidden = !model.hidden
    $('.preview img').hidden = !model.hidden
    toggle.setAttribute('aria-pressed', !model.hidden)
    toggle.innerHTML = icon('Rotate3d') + (model.hidden ? ' Ver em 360°' : ' Ver foto')
    rotate(angle)
  }
  range.oninput = () => rotate(Number(range.value))
  let start = 0,
    initial = 0
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    start = e.clientX
    initial = angle
  }
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) rotate(Math.round(initial + (start - e.clientX) * 1.5))
  }
  if (view360) toggle.click()
}
function rotate(deg) {
  if (!$('.model:not([hidden])', panel)) return
  angle = deg === 360 ? deg : ((deg % 360) + 360) % 360
  $('.rotate input').value = angle
  $('output', panel).value = angle + '°'
  drawBottle3D($('canvas', panel), selected, angle, volume)
}
window.addEventListener('resize', () => rotate(angle))

function quiz() {
  const step = answers.length
  if (step === questions.length) {
    const p = match(answers)
    show(
      'quiz',
      `${heading('Sua assinatura')}<div class="quiz-result">
      ${img(p)}<h3>${p.name}</h3><p>${p.desc}</p>
      <p>Para combinar na pele, experimente com <em>${p.layerWith}</em>.</p>
      <button class="btn" data-product="${p.id}">Ver fragrância ${icon('ArrowRight')}</button>
      <button class="text-link" data-open="quiz">Refazer quiz</button></div>`,
    )
    return
  }
  const question = questions[step]
  show(
    'quiz',
    `${closeButton}<div class="quiz-inner">
    <div class="eyebrow">Quiz olfativo · 0${step + 1} / 03</div>
    <h2 id="panel-title">${question.title}</h2>
    ${question.options.map((text, i) => `<button data-answer="${i}">${text}${icon('ChevronRight')}</button>`).join('')}
    ${step ? `<button class="text-link" data-back>${icon('ArrowLeft')} Anterior</button>` : ''}
    </div>`,
  )
}

function add(id, vol) {
  const row = cart.find((i) => i.id === id && i.vol === vol)
  if (row) row.qty++
  else cart.push({ id, vol, qty: 1 })
}
function cartLine({ id, qty, vol }, i) {
  const p = product(id)
  return `<article class="cart-item">${img(p)}
    <div><h3>${p.name}</h3><small>Body splash · ${vol} mL</small>
      <div class="qty">
        <button class="icon" data-adjust="-1" data-row="${i}" aria-label="Diminuir ${p.name}" ${qty === 1 ? 'disabled' : ''}>${icon('Minus')}</button>
        <span>${qty}</span>
        <button class="icon" data-adjust="1" data-row="${i}" aria-label="Aumentar ${p.name}">${icon('Plus')}</button>
      </div>
    </div>
    <div><button class="icon" data-adjust="0" data-row="${i}" aria-label="Remover ${p.name}">${icon('Trash2')}</button>
    <span>${money(VOLUMES[vol].price * qty)}</span></div>
  </article>`
}
function bag(restoreFocus) {
  sync()
  const { discount, subtotal, total, remaining } = totals(cart)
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
        ${discount ? `<p>Subtotal <span>${money(subtotal)}</span></p><p>Desconto do kit <span>− ${money(discount)}</span></p>` : ''}
        <p><strong>Total dos produtos</strong><strong>${money(total)}</strong></p>
      </div>
      <button class="btn" id="order">${icon('Copy')} Copiar pedido para WhatsApp</button>
      <p id="copied" role="status"></p>
      <button class="text-link" data-close>Continuar comprando</button>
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
  saved: favorites,
  quiz: () => {
    answers = []
    quiz()
  },
  cart: bag,
}
document.addEventListener('click', (event) => {
  if (!event.target.closest('.nav-drop')) dropdown(false)
  if (event.target === panel) {
    const { left, top, right, bottom } = panel.getBoundingClientRect()
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom)
      panel.close()
    return
  }
  const target = event.target.closest('button, a')
  if (!target) return
  const data = target.dataset
  if (target === trigger) return dropdown(menu.hidden)
  if (target.closest('.nav-drop')) {
    dropdown(false)
    trigger.focus({ preventScroll: true })
  }
  if (target.matches('[href="#colecao"]')) filter('all')
  if (target.matches('a') || 'close' in data) return panel.close()
  if (target.classList.contains('theme')) return theme(document.documentElement.dataset.theme !== 'dark')
  if (data.open) return views[data.open]()
  if (data.step) return changeSlide(Number(data.step))
  if (data.filter) return filter(data.filter)
  if (data.product) return productPanel(data.product, target.closest('#essencia') !== null)
  if (data.save) {
    if (saved.has(data.save)) saved.delete(data.save)
    else saved.add(data.save)
    sync()
    if (panel.open && panel.dataset.view === 'saved') favorites()
  }
  if (data.volume) {
    volume = Number(data.volume)
    $$('[data-volume]').forEach((el) => el.setAttribute('aria-pressed', target === el))
    $('.buy span').textContent = price(volume)
    $('.photo-caption').hidden = volume === 200
    rotate(angle)
  }
  if (data.rotate) rotate(angle + Number(data.rotate))
  if (data.add || data.buy) {
    add(data.add || data.buy, data.add ? 200 : volume)
    bag()
  }
  if (data.kit) {
    KITS.find((k) => k.id === data.kit).items.forEach((id) => add(id, 200))
    bag()
  }
  if (data.adjust) {
    const i = Number(data.row)
    if (data.adjust === '0') cart.splice(i, 1)
    else cart[i].qty = Math.max(1, cart[i].qty + Number(data.adjust))
    const row = Math.min(i, cart.length - 1)
    const adjustment = data.adjust === '-1' && cart[row]?.qty === 1 ? '1' : data.adjust
    bag(`[data-row="${row}"][data-adjust="${adjustment}"]`)
  }
  if (data.answer) {
    answers.push(Number(data.answer))
    quiz()
  }
  if ('back' in data) {
    answers.pop()
    quiz()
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
