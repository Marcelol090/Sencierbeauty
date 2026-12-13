import { SCENTS, VOLUMES, money } from './catalog.js'
import { play, reduced, transitionIn } from './motion.js'
import { makeSpray } from './spray.js'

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

function makeWheel(select, options) {
  const wheel = $('.wheel')
  const spray = makeSpray($('.mist'))
  const crescent = $('.crescent')
  const composition = $('.composition')
  const accords = $('.accords')
  const stage = $('.story')
  const background = $('.backdrop')
  const foregrounds = SCENTS.map(({ id }) => {
    const el = document.createElement('span')
    el.className = 'botanical'
    el.dataset.scent = id
    background.prepend(el)
    return el
  })
  // O mesmo arquivo do centro também identifica a opção correspondente no seletor.
  const bottles = SCENTS.map(({ id }, i) => {
    const bottle = new Image()
    bottle.src = picture('frasco-' + id)
    bottle.draggable = false
    bottle.alt = ''
    options[i].prepend(bottle.cloneNode())
    const holder = document.createElement('span')
    holder.className = 'flacon'
    holder.append(bottle)
    $('.flacons').append(holder)
    const notes = new Image()
    notes.src = picture('notas-' + id)
    notes.alt = ''
    $('.ingredients').append(notes)
    const accord = document.createElement('div')
    accord.className = 'accord'
    accord.dataset.scent = id
    accord.innerHTML =
      '<span class="accent"></span><span class="heart"></span><span class="base-note"></span>'
    accords.append(accord)
    return holder
  })
  const notes = all('.ingredients img')
  let active, outgoing
  let drag = 0
  // Ao arrastar, o dedo comanda a órbita em tempo real.
  function paint(value) {
    bottles.forEach((bottle, i) => {
      const delta = wrap(i - value + count / 2) - count / 2
      const distance = Math.abs(delta)
      const opacity = clamp(1 - distance / 0.88)
      bottle.style.opacity = opacity
      bottle.style.visibility = opacity ? 'visible' : 'hidden'
      if (!opacity) return
      const angle = delta * 0.88
      const x = 232 * Math.sin(angle)
      const y = -52 * (1 - Math.cos(angle))
      const size = 1 - distance * 0.27
      bottle.style.transform = `translate3d(${x}%,${y}%,0) rotate(${delta * 17}deg) scale(${size})`
      bottle.style.zIndex = 10 - Math.round(distance * 5)
    })
  }
  function release(i) {
    const bottle = bottles[i]
    const transform = bottle.style.transform
    const opacity = bottle.style.opacity
    paint(i)
    if (drag) {
      drag = 0
      composition.style.removeProperty('--pull')
      play(
        bottle,
        [
          { transform, opacity },
          { transform: 'none', opacity: 1 },
        ],
        310,
      )
    }
  }

  // Cada plano interpreta esses deslocamentos em relação ao próprio tamanho.
  // O frasco e a névoa mantêm o mesmo eixo.
  function depth(x = 0, y = 0) {
    stage.style.setProperty('--depth-x', x + 'px')
    stage.style.setProperty('--depth-y', y + 'px')
  }
  stage.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || reduced.matches) return
    depth(20 * (event.clientX / innerWidth - 0.5), 12 * (event.clientY / innerHeight - 0.5))
  })
  stage.addEventListener('pointerleave', () => depth())
  reduced.addEventListener('change', () => {
    depth()
    if (drag) release(active)
  })
  const stepSize = () => Math.max(76, bottles[0].offsetWidth * 1.25)
  swipe(
    wheel,
    (dx) => select(wrap(active - Math.sign(dx) * clamp(Math.round(Math.abs(dx) / stepSize()), 1, 3))),
    (dx) => {
      if (reduced.matches) return
      if (!dx) return release(active)
      outgoing?.cancel()
      drag = clamp(-dx / stepSize(), -3, 3)
      composition.style.setProperty('--pull', clamp(dx / stepSize(), -1, 1))
      paint(active + drag)
    },
  )
  return (i) => {
    if (active === i) return release(i)
    const delta = active === undefined ? 0 : wrap(i - active + count / 2) - count / 2
    const dragged = drag !== 0
    outgoing?.cancel()
    release(i)
    if (active !== undefined) {
      // O eixo do borrifador permanece imóvel em trocas por scroll,
      // botões e teclado. A névoa cobre a passagem de um rótulo ao outro.
      notes[active].classList.remove('current')
      accords.children[active].classList.remove('current')
      foregrounds[active].classList.remove('current')
      if (!dragged) {
        outgoing = play(
          bottles[active],
          [
            { visibility: 'visible', transform: 'none', zIndex: 12, opacity: 1, offset: 0 },
            { visibility: 'visible', transform: 'none', zIndex: 12, opacity: 1, offset: 0.33 },
            { visibility: 'visible', transform: 'none', zIndex: 12, opacity: 0 },
          ],
          415,
          'ease-in-out',
        )
      }
      spray()
    }
    active = i
    background.dataset.scent = SCENTS[i].id
    notes[i].classList.add('current')
    accords.children[i].classList.add('current')
    foregrounds[i].classList.add('current')
    play(
      crescent,
      [
        { opacity: 0.24, transform: 'rotate(' + -8 * Math.sign(delta) + 'deg) scale(.87)' },
        { opacity: 1, transform: 'none' },
      ],
      790,
    )
  }
}

// A rolagem da página só acompanha os frascos depois da abertura explícita.
// Telas baixas e movimento reduzido usam somente os controles manuais.
export function startExperience(icon) {
  const region = $('#composicoes')
  region.toggleAttribute('data-scroll', !reduced.matches)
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
  const pyramid = all('.pyramid div')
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
    const layers = Object.values(p.notes)
    pyramid.forEach((row, j) => {
      $('dd', row).textContent = layers[j]
      if (direction)
        transitionIn(row, { y: (4 + 3 * j) * direction, duration: 260 + 70 * j, opacity: 0.9 })
    })
    if (direction) transitionIn($('.story-copy'), { x: 12 * direction, duration: 360, opacity: 0.9 })
    options.forEach((node, j) => node.setAttribute('aria-pressed', j === i))
    action.innerHTML = p.preview
      ? `<a href="#colecao" class="text-link">Voltar à vitrine ${icon('ArrowUp')}</a>`
      : `<a href="#produto/${p.id}" class="btn" data-product="${p.id}">Ver produto <span>${money(VOLUMES[200].price)}</span></a>`
  }
  const header = $('.masthead')
  function measure() {
    step = (region.offsetHeight - stage.offsetHeight) / (count - 1)
  }
  // O seno passa pelo repouso em cada seleção. A direção se inverte
  // suavemente na troca de frascos, inclusive quando se rola para trás.
  function drift(position) {
    const value = Math.sin(Math.PI * position)
    stage.style.setProperty('--drift', value.toFixed(4))
  }
  function follow() {
    frame = undefined
    if (region.hidden || reduced.matches) return
    const distance = header.offsetHeight - region.getBoundingClientRect().top
    if (step <= 0) {
      // Em telas baixas as notas acompanham a passagem livre da seção.
      drift(clamp(distance / stage.offsetHeight, -0.5, 0.5))
      return
    }
    const position = clamp(distance / step, 0, count - 1)
    drift(position)
    const i = Math.round(position)
    if (current !== i) show(i)
  }
  function schedule() {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(follow)
  }
  function select(index) {
    const i = wrap(index)
    if (step > 0) drift(i)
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
      rotate ??= makeWheel(select, options)
      drift(0)
      show(0)
      measure()
      region.scrollIntoView({ block: 'start', behavior: 'instant' })
      close.focus({ preventScroll: true })
      window.addEventListener('scroll', schedule, { passive: true })
    } else {
      window.removeEventListener('scroll', schedule)
      if (location.hash === '#composicoes') history.replaceState(null, '', '#meia-lua')
      toggle.scrollIntoView({ block: 'center', behavior: 'instant' })
      toggle.focus({ preventScroll: true })
    }
  }
  // Link direto para quem escolheu abrir a experiência.
  function openLink() {
    if (location.hash === '#composicoes' && region.hidden) expand(true)
  }
  window.addEventListener('hashchange', openLink)
  openLink()
  // Só a ilustração muda de plano. O primeiro gesto já alcança o carrossel.
  function switchPanel(open) {
    expand(open)
    play(
      $(open ? '.composition' : '.herbarium'),
      [
        { transform: 'translateY(3%) scale(0.91)', opacity: 0.72 },
        { transform: 'none', opacity: 1 },
      ],
      open ? 480 : 320,
    )
  }
  toggle.onclick = () => switchPanel(region.hidden)
  close.onclick = () => switchPanel(false)
  region.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') switchPanel(false)
  })
  all('[data-step]').forEach((button) => (button.onclick = () => change(Number(button.dataset.step))))
  options.forEach((button, i) => (button.onclick = () => select(i)))
  arrows(region, change)
  new ResizeObserver(() => {
    if (!region.hidden) measure()
  }).observe(region)
  reduced.addEventListener('change', () => {
    // Meça antes de remover o espaço de rolagem. Assim a troca de preferência
    // preserva o frasco visível mesmo no fim do percurso.
    const { top, bottom } = stage.getBoundingClientRect()
    const inView = top < innerHeight && bottom > 0
    region.toggleAttribute('data-scroll', !reduced.matches)
    drift(0)
    if (region.hidden) return
    measure()
    if (inView) {
      region.scrollIntoView({ behavior: 'instant' })
      select(current)
    }
  })
}
