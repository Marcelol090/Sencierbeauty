import { SCENTS, VOLUMES, money } from './catalog.js'
import { reduced, transitionIn } from './motion.js'

const $ = (selector, root = document) => root.querySelector(selector)
const all = (selector, root = document) => [...root.querySelectorAll(selector)]
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(v, hi))
const count = SCENTS.length
const wrap = (n) => ((n % count) + count) % count
const picture = (key) => `./images/${key}.webp`

function arrows(root, change) {
  root.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    change(event.key === 'ArrowRight' ? 1 : -1)
  })
}

// Os gestos verticais continuam com o navegador, inclusive sobre os frascos.
function swipe(root, done, move = () => {}) {
  let start, dragged
  // Alguns navegadores geram um clique no fim do arraste. Um novo toque
  // ou uma ativação pelo teclado precisa ser tratado de forma independente.
  root.addEventListener(
    'click',
    (click) => {
      if (dragged && click.detail > 0) {
        click.preventDefault()
        click.stopPropagation()
      }
      dragged = false
    },
    true,
  )
  root.addEventListener('pointerdown', (event) => {
    dragged = false
    if (!event.isPrimary || event.button !== 0) return
    start = event
    event.target.setPointerCapture(event.pointerId)
  })
  root.addEventListener('pointermove', (event) => {
    if (event.pointerId !== start?.pointerId) return
    const dx = event.clientX - start.clientX
    if (Math.abs(dx) > Math.abs(event.clientY - start.clientY)) move(dx)
  })
  const finish = (event) => {
    if (event.pointerId !== start?.pointerId) return
    const dx = event.clientX - start.clientX
    const dy = event.clientY - start.clientY
    start = null
    if (event.type === 'pointerup' && Math.abs(dx) > Math.max(32, Math.abs(dy) * 1.25)) {
      dragged = true
      done(dx)
    } else move(0)
  }
  root.addEventListener('pointerup', finish)
  root.addEventListener('pointercancel', finish)
}

function makeWheel(select) {
  const wheel = $('.wheel')
  $('.flacons').innerHTML = SCENTS.map(
    (p, i) =>
      `<button type="button" tabindex="-1" aria-label="Selecionar ${p.name}" class="flacon" data-index="${i}"><img alt="" draggable="false" src="${picture('frasco-' + p.id)}"></button>`,
  ).join('')
  const bottles = all('.flacon')
  let position = 0,
    target = 0,
    frame,
    drag = 0,
    last
  // A órbita é contínua. A distância angular determina posição, escala e profundidade.
  function paint(value) {
    bottles.forEach((bottle, i) => {
      const delta = wrap(i - value + count / 2) - count / 2
      const distance = Math.abs(delta)
      const opacity = clamp((1.72 - distance) / 0.64)
      bottle.style.opacity = opacity
      bottle.style.visibility = opacity ? 'visible' : 'hidden'
      if (!opacity) return
      const angle = delta * 0.53
      const x = 226 * Math.sin(angle)
      const y = 31 * (1 - Math.cos(angle))
      const size = 1 - Math.min(1.6, distance) ** 1.5 * 0.18
      bottle.style.transform = `translate3d(${x}%,${y}%,0) rotate(${delta * 13}deg) scale(${size})`
      bottle.style.zIndex = 10 - Math.round(distance * 5)
    })
  }
  function tick(time) {
    const dt = Math.min(50, time - (last || time - 16))
    last = time
    const difference = target + drag - position
    position += difference * (1 - Math.exp(-dt / (drag ? 42 : 102)))
    if (Math.abs(difference) < 0.001 || reduced.matches) {
      position = target + drag
      frame = last = undefined
    } else frame = requestAnimationFrame(tick)
    paint(position)
  }
  function settle() {
    if (reduced.matches) {
      position = target
      paint(position)
    } else if (!frame) frame = requestAnimationFrame(tick)
  }

  wheel.addEventListener('click', (event) => {
    const bottle = event.target.closest('.flacon')
    if (bottle) select(Number(bottle.dataset.index))
  })
  const stepSize = () => Math.max(76, bottles[0].offsetWidth * 1.25)
  swipe(
    wheel,
    (dx) => select(wrap(target - Math.sign(dx) * clamp(Math.round(Math.abs(dx) / stepSize()), 1, 3))),
    (dx) => {
      drag = reduced.matches ? 0 : clamp(-dx / stepSize(), -3, 3)
      settle()
    },
  )
  paint(position)
  return (i) => {
    drag = 0
    target += wrap(i - target + count / 2) - count / 2
    settle()
  }
}

// A rolagem da página só acompanha os frascos depois da abertura explícita.
// Telas baixas e movimento reduzido usam somente os controles manuais.
export function startExperience(icon) {
  const region = $('#composicoes')
  const stage = $('.story')
  const toggle = $('#toggle-wheel')
  const close = $('.close-wheel')
  const action = $('.story-action')
  const menu = $('.scent-list')
  let rotate,
    current = 0,
    step = 0,
    frame
  menu.innerHTML = SCENTS.map(
    (p, i) =>
      `<button type="button" aria-label="${p.name}" data-index="${i}" data-scent="${p.id}"><span>${p.name}</span></button>`,
  ).join('')
  const options = all('button', menu)
  function show(i) {
    const p = SCENTS[i]
    const direction = Math.sign(wrap(i - current + count / 2) - count / 2)
    current = i
    rotate(i)
    if (stage.dataset.scent === p.id) return
    stage.dataset.scent = p.id
    $('.chapter').textContent = String(i + 1).padStart(2, '0')
    $('.family').textContent = (p.preview ? 'Prévia · ' : '') + p.family
    $('.scent-name').textContent = p.name
    $('.inspiration strong').textContent = p.inspiration
    $('.scent-description').textContent = p.desc
    all('.pyramid dd').forEach((node, j) => (node.textContent = Object.values(p.notes)[j]))
    if (direction) {
      transitionIn($('.story-copy'), { x: 9 * direction })
      transitionIn($('.pyramid'), { y: 8 * direction, duration: 240 })
    }
    options.forEach((node, j) => node.setAttribute('aria-pressed', j === i))
    action.innerHTML = p.preview
      ? `<a href="#colecao" class="text-link">Voltar à vitrine ${icon('ArrowUp')}</a>`
      : `<a href="#produto/${p.id}" class="btn" data-product="${p.id}">Ver produto <span>${money(VOLUMES[200].price)}</span></a>`
  }
  const header = $('.masthead')
  function measure() {
    step = (region.offsetHeight - stage.offsetHeight) / (count - 1)
  }
  function follow() {
    frame = undefined
    if (region.hidden || step <= 0) return
    const distance = header.offsetHeight - region.getBoundingClientRect().top
    const i = clamp(Math.round(distance / step), 0, count - 1)
    if (current !== i) show(i)
  }
  function schedule() {
    if (!frame && step > 0) frame = requestAnimationFrame(follow)
  }
  function select(index) {
    const i = wrap(index)
    show(i)
    if (step > 0)
      window.scrollTo({ top: region.offsetTop - header.offsetHeight + i * step, behavior: 'instant' })
  }
  function change(direction) {
    select(current + direction)
  }
  function expand(open) {
    toggle.setAttribute('aria-expanded', open)
    $('span', toggle).textContent = open ? 'Fechar a meia-lua' : 'Explorar a meia-lua'
    region.hidden = !open
    if (open) {
      rotate ??= makeWheel(select)
      show(0)
      measure()
      region.scrollIntoView({ block: 'start', behavior: 'instant' })
      close.focus({ preventScroll: true })
      window.addEventListener('scroll', schedule, { passive: true })
    } else {
      window.removeEventListener('scroll', schedule)
      toggle.scrollIntoView({ block: 'center', behavior: 'instant' })
      toggle.focus({ preventScroll: true })
    }
  }
  toggle.onclick = () => expand(region.hidden)
  close.onclick = () => expand(false)
  region.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') expand(false)
  })
  all('[data-step]').forEach((button) => (button.onclick = () => change(Number(button.dataset.step))))
  options.forEach((button, i) => (button.onclick = () => select(i)))
  arrows(region, change)
  new ResizeObserver(() => {
    if (!region.hidden) measure()
  }).observe(region)
  reduced.addEventListener('change', () => {
    if (region.hidden) return
    const inView =
      stage.getBoundingClientRect().top < innerHeight && stage.getBoundingClientRect().bottom > 0
    measure()
    if (inView) {
      region.scrollIntoView({ behavior: 'instant' })
      select(current)
    }
  })
}
