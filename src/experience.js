import { SCENTS, BOTTLE, money } from './catalog.js'
import { createSilk } from './silk.js'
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

function buildScene(p, i) {
  const holder = i ? document.createElement('span') : $('.flacon')
  const img = i ? new Image() : $('img', holder)
  if (i) {
    holder.className = 'flacon'
    img.alt = ''
    img.draggable = false
    img.src = picture('frasco-' + p.id)
    holder.append(img)
    $('.flacons').append(holder)
  }
  function fallback() {
    img.onerror = null
    holder.classList.add('catalog-photo')
    img.src = picture(p.id)
  }
  img.onerror = fallback
  if (img.complete && !img.naturalWidth) fallback()

  const notes = new Image()
  notes.alt = ''
  notes.onerror = () => (notes.hidden = true)
  notes.src = picture('notas-' + p.id)
  $('.ingredients').append(notes)
  const accord = document.createElement('div')
  accord.className = 'accord'
  accord.dataset.scent = p.id
  accord.innerHTML =
    '<span class="accent"></span><span class="heart"></span><span class="base-note"></span>'
  $('.accords').append(accord)
  return { holder, notes, accord }
}

export function startExperience() {
  const region = $('#composicoes')
  region.style.setProperty('--scenes', count)
  const stage = $('.story')
  const wheel = $('.wheel')
  const water = $('.crescent')
  const ingredients = $('.ingredients')
  const bottles = $('.flacons')
  const garden = $('.garden')
  const action = $('.story-action a')
  const title = $('.scent-name')
  const rows = all('.pyramid dd')
  const spray = makeSpray($('.mist'))
  const light = createSilk($('.hero-silk'))
  const scenes = SCENTS.map(buildScene)
  const list = $('.scent-list')
  const options = SCENTS.map((p, i) => {
    const button = document.createElement('button')
    button.textContent = p.name
    button.dataset.scent = p.id
    button.style.setProperty(
      '--swatch',
      'url("' + new URL(picture('notas-' + p.id), document.baseURI).href + '")',
    )
    button.setAttribute('aria-label', p.name)
    button.onclick = () => select(i)
    list.append(button)
    return button
  })
  $('span', action).textContent = money(BOTTLE.price)
  let current = -1,
    step = 0,
    frame,
    drag = 0,
    exit,
    entrance,
    releaseAt = 0
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0,
    lastFrame = 0
  const opening = []
  let centers = []
  const delta = (value) => wrap(value + count / 2) - count / 2

  // Centralize somente a faixa de nomes. scrollIntoView também moveria a página.
  function centerOption(animate) {
    if (!centers.length) return
    list.scrollTo({
      left: centers[current],
      behavior: animate && !reduced.matches ? 'smooth' : 'instant',
    })
  }

  // Se a pessoa inverter o gesto, continue do ponto visível do movimento.
  function snapshot(animation, holder) {
    if (animation?.playState !== 'running' || animation.effect.target !== holder) return
    const { transform, opacity } = getComputedStyle(holder)
    return { transform, opacity }
  }

  // As posições do frasco e dos ingredientes vêm sempre da mesma cena.
  function show(i, animate = true) {
    if (i === current) return
    for (const animation of opening) animation?.cancel()
    opening.length = 0
    const p = SCENTS[i]
    const previous = scenes[current]
    const sign = Math.sign(delta(i - current))
    const scene = scenes[i]
    const from = snapshot(entrance, previous?.holder)
    const returning = snapshot(exit, scene.holder)
    const interrupted = Boolean(from)
    exit?.cancel()
    entrance?.cancel()
    if (previous) {
      previous.notes.classList.remove('current')
      previous.accord.classList.remove('current')
      previous.holder.classList.remove('current')
    }
    current = i
    stage.dataset.scent = p.id
    scene.holder.classList.add('current')
    scene.notes.classList.add('current')
    scene.accord.classList.add('current')
    const [first, ...rest] = p.name.split(' ')
    title.textContent = first
    if (rest.length) {
      const emphasis = document.createElement('em')
      emphasis.textContent = rest.join(' ')
      title.append(' ', emphasis)
    }
    $('.family').textContent = 'Body splash ' + p.family.toLowerCase() + ' · ' + BOTTLE.label
    rows.forEach((row, j) => {
      row.textContent = Object.values(p.notes)[j]
      if (animate) transitionIn(row, { y: sign * (10 + j * 4), duration: 360 + j * 95 })
    })
    action.dataset.product = p.id
    action.href = '#produto/' + p.id
    options.forEach((node, j) => node.setAttribute('aria-pressed', j === i))
    centerOption(animate)
    if (!animate || !previous || reduced.matches) return spray(false)
    transitionIn($('.story-copy'), { x: sign * 14, duration: 330 })
    exit = play(
      previous.holder,
      [
        { visibility: 'visible', transform: 'none', opacity: 1, ...from },
        {
          visibility: 'visible',
          transform: `translate3d(${-56 * sign}%,-5%,0) rotate(${-10 * sign}deg) scale(.85)`,
          opacity: 0,
        },
      ],
      interrupted ? 130 : 240,
    )
    entrance = play(
      scene.holder,
      [
        returning ?? {
          transform: `translate3d(${70 * sign}%,-7%,0) rotate(${11 * sign}deg) scale(.84)`,
          opacity: 0.05,
        },
        { transform: 'none', opacity: 1 },
      ],
      interrupted ? 265 : 465,
    )
    play(
      water,
      [
        { transform: 'none' },
        { transform: `rotate(${-7 * sign}deg) scale(.94)`, offset: 0.24 },
        { transform: 'none' },
      ],
      600,
    )
    spray(!interrupted)
  }

  // A página continua rolando nativamente. Sair pela vitrine não reproduz
  // as trocas intermediárias, nem aciona borrifadas fora da tela.
  function draw(now) {
    frame = undefined
    const position = step ? clamp(scrollY / step, 0, count - 1) : current
    if (step && !drag && scrollY < releaseAt) {
      // Uma pequena margem impede trocas repetidas no limite de duas cenas.
      const distance = Math.abs(position - current)
      if (distance > 0.54) show(Math.round(position), distance < 1.1)
    }
    const wave = reduced.matches ? 0 : Math.sin(position * Math.PI)
    const phase = reduced.matches ? 0 : Math.sin(position * Math.PI * 2)
    const shift = reduced.matches ? 0 : drag
    // Amortecimento independente da frequência da tela, só enquanto o ponteiro se move.
    const elapsed = lastFrame ? Math.min(50, now - lastFrame) : 16
    const follow = 1 - Math.exp(-elapsed / 85)
    x += (targetX - x) * follow
    y += (targetY - y) * follow
    if (Math.abs(x - targetX) + Math.abs(y - targetY) > 0.1) {
      lastFrame = now
      schedule()
    } else {
      lastFrame = 0
      x = targetX
      y = targetY
    }

    const { accord, holder } = scenes[current]
    accord.style.setProperty('--drift', wave.toFixed(4))
    accord.style.setProperty('--depth-x', x + 'px')
    accord.style.setProperty('--depth-y', y + 'px')
    accord.style.setProperty('--pull', shift)
    water.style.translate = `calc(${x}px - ${shift * 5}%) calc(${y}px + ${wave * 4}%)`
    ingredients.style.translate = `calc(${-0.8 * x}px + ${shift * 11}%) calc(${-0.6 * y}px - ${wave * 3}%)`
    holder.style.setProperty('--shine', (phase * 16 + shift * 22 + x * 0.65).toFixed(1) + '%')
    bottles.style.transform = `translate3d(${shift * 20 - phase * 2.5}%,${-Math.abs(wave) * 4}%,0) rotate(${shift * 11 - phase * 3.8}deg) scale(${1 + 0.055 * Math.abs(wave)})`
    garden.style.transform = `translate3d(${-x * 0.75}px,${wave * 2}%,0) scale(1.06)`
    light(position / (count - 1), x / 26 + shift + 0.35 * wave)
  }
  function schedule() {
    frame ??= requestAnimationFrame(draw)
  }
  function select(i) {
    drag = 0
    show(wrap(i))
    if (step) window.scrollTo({ top: current * step, behavior: 'instant' })
    schedule()
  }
  const change = (direction) => select(current + direction)
  all('[data-step]').forEach((button) => (button.onclick = () => change(Number(button.dataset.step))))
  arrows(region, change)
  swipe(
    wheel,
    (dx) => change(-Math.sign(dx)),
    (dx) => {
      if (reduced.matches) return
      drag = clamp(dx / Math.max(92, wheel.clientWidth * 0.35), -1, 1)
      schedule()
    },
  )
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || reduced.matches) return
    targetX = 52 * (e.clientX / innerWidth - 0.5)
    targetY = 38 * (e.clientY / innerHeight - 0.5)
    schedule()
  })
  stage.addEventListener('pointerleave', () => {
    targetX = targetY = 0
    schedule()
  })
  // Conserve a escolha na capa ou o ponto de leitura abaixo dela,
  // mesmo quando a preferência de movimento muda durante a visita.
  const manual = matchMedia(
    '(prefers-reduced-motion: reduce), (max-height: 559px), (min-width: 701px) and (max-height: 619px)',
  )
  function measure() {
    const old = step
    releaseAt = region.offsetHeight
    step = (releaseAt - stage.offsetHeight) / (count - 1)
    const width = list.clientWidth
    centers =
      list.scrollWidth > width
        ? options.map((option) => option.offsetLeft + (option.offsetWidth - width) / 2)
        : []
    centerOption(false)
    if (old !== step && scrollY <= old * (count - 1) + 1) {
      window.scrollTo({ top: current * step, behavior: 'instant' })
    }
    schedule()
  }
  function setMode({ matches }) {
    targetX = targetY = x = y = drag = 0
    const below = scrollY > step * (count - 1) + 1
    const offset = region.getBoundingClientRect().bottom
    region.classList.toggle('manual', matches)
    measure()
    if (below)
      window.scrollBy({ top: region.getBoundingClientRect().bottom - offset, behavior: 'instant' })
  }
  manual.addEventListener('change', setMode)
  const layout = new ResizeObserver(measure)
  layout.observe(region)
  layout.observe(list)
  document.fonts.ready.then(measure)
  new IntersectionObserver(([entry]) => {
    stage.classList.toggle('in-view', entry.isIntersecting)
    if (entry.isIntersecting) {
      window.addEventListener('scroll', schedule, { passive: true })
      schedule()
    } else window.removeEventListener('scroll', schedule)
  }).observe(stage)
  $('a[href="#entregas"]').addEventListener('click', () => {
    $('#entregas').open = true
  })
  if (location.hash === '#entregas') $('#entregas').open = true
  show(0, false)
  // Introduza os mesmos planos que serão compostos na primeira troca.
  // O produto e a ação de compra já estão legíveis no primeiro quadro.
  if (
    !reduced.matches &&
    !scrollY &&
    ['', '#inicio', '#composicoes', '#meia-lua'].includes(location.hash)
  ) {
    const { holder, accord, notes } = scenes[0]
    for (const layer of [holder, accord, notes, $('.story-copy'), ...rows]) {
      opening.push(
        play(
          layer,
          [
            { opacity: 0.83, transform: 'translateY(2px) scale(.98)' },
            { opacity: 1, transform: 'none' },
          ],
          600,
        ),
      )
    }
  }
  region.classList.toggle('manual', manual.matches)
  measure()
  if (location.hash === '#meia-lua') window.scrollTo({ top: 0, behavior: 'instant' })
}
