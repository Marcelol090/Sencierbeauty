import { SCENTS } from './catalog.js'
import { drawBottle3D } from './bottle.js'

const $ = (selector, root = document) => root.querySelector(selector)
const all = (selector, root = document) => [...root.querySelectorAll(selector)]
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(v, hi))
const count = SCENTS.length
const wrap = (n) => ((n % count) + count) % count
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const picture = (key) => `./images/${key}.webp`
const easing = 'cubic-bezier(.22,1,.36,1)'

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

function makeWheel(openChapter) {
  const root = $('.hero')
  const wheel = $('.wheel')
  const name = $('.wheel-name')
  $('.flacons').innerHTML = SCENTS.map(
    (p, i) =>
      `<button type="button" tabindex="-1" aria-label="Selecionar ${p.name}" data-id="${p.id}" class="flacon" data-index="${i}"><img alt="" draggable="false" fetchpriority="${i < 3 ? 'high' : 'low'}" src="${picture('frasco-' + p.id)}"></button>`,
  ).join('')
  $('.wheel-dots').innerHTML = '<span></span>'.repeat(count)
  const bottles = all('.flacon')
  const dots = all('.wheel-dots span')
  let chosen,
    position = 1,
    target = 1,
    frame,
    drag = 0,
    offset = 0,
    last,
    automatic = 1
  // A órbita é contínua. A distância angular determina posição, escala e profundidade.
  function paint(value) {
    const active = wrap(Math.round(value))
    if (chosen !== active) {
      chosen = active
      name.textContent = SCENTS[active].name
      name.setAttribute('aria-label', 'Composição de ' + SCENTS[active].name)
      dots.forEach((dot, i) => dot.classList.toggle('current', i === wrap(1 - active)))
    }
    bottles.forEach((bottle, i) => {
      const delta = wrap(value - i + count / 2) - count / 2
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
  function turn(direction) {
    drag = 0
    target = Math.round(target) - direction
    offset = target - automatic
    settle()
  }
  function open(event) {
    if (event.ctrlKey || event.metaKey) return
    event.preventDefault()
    openChapter(chosen)
  }
  name.onclick = open
  wheel.addEventListener('click', (event) => {
    const bottle = event.target.closest('.flacon')
    if (!bottle) return
    const distance = wrap(chosen - Number(bottle.dataset.index) + count / 2) - count / 2
    if (distance) turn(distance)
    else open(event)
  })
  all('[data-step]').forEach((button) => (button.onclick = () => turn(+button.dataset.step)))
  arrows(root, turn)
  const stepSize = () => Math.max(76, bottles[chosen].offsetWidth * 1.25)
  swipe(
    wheel,
    (dx) => turn(-Math.sign(dx) * clamp(Math.round(Math.abs(dx) / stepSize()), 1, 3)),
    (dx) => {
      drag = reduced.matches ? 0 : clamp(dx / stepSize(), -3, 3)
      settle()
    },
  )
  paint(position)
  return (scrolled) => {
    const t = reduced.matches ? 0 : clamp(scrolled)
    root.style.setProperty('--drift', `${t * 11}%`)
    automatic = t > 0.35 ? 0 : 1
    const next = automatic + offset
    if (!drag && next !== target) {
      target = next
      settle()
    }
  }
}

function makeDossier(icon) {
  const section = $('#dossie')
  const select = $('#file-scent')
  const canvas = $('.file-bottle')
  const slider = $('.file-turn input')
  const reading = $('.file-reading')
  const faces = all('[data-face]')
  let scent,
    angle,
    isBack,
    frame,
    visible = false
  select.innerHTML = SCENTS.map(
    (p) => `<option value="${p.id}">${p.name}${p.preview ? ' · Prévia' : ''}</option>`,
  ).join('')

  function draw() {
    if (visible) drawBottle3D(canvas, scent, angle, 200)
  }
  function turn(deg) {
    angle = deg === 360 ? 360 : ((deg % 360) + 360) % 360
    slider.value = angle
    slider.setAttribute('aria-valuetext', angle + ' graus')
    $('.angle').textContent = angle + '°'
    const back = angle > 90 && angle < 270
    if (isBack !== back) {
      isBack = back
      faces.forEach((el, i) => el.setAttribute('aria-pressed', Number(back) === i))
      canvas.setAttribute('aria-label', `Ilustração de ${scent.name}, ${back ? 'verso' : 'frente'}`)
      reading.innerHTML = back
        ? `<h3>Como usar</h3><p>Borrife a cerca de 15 cm da pele. Aplique nos pulsos e no pescoço, sem esfregar.</p><p>Uso externo. Evite os olhos e a pele irritada. Mantenha longe do calor.</p>`
        : `<p class="file-category">${scent.family}</p><h3>${scent.name}</h3><p>${scent.desc}</p>
        <p class="file-meta">${scent.preview ? 'Prévia olfativa · ' + scent.inspiration : 'Body splash · 200 mL · 7% de essência'}</p>`
    }
    draw()
  }
  function spin(delta) {
    cancelAnimationFrame(frame)
    if (reduced.matches) return turn(angle + delta)
    const start = angle
    const since = performance.now()
    function animate(now) {
      const time = clamp((now - since) / clamp(Math.abs(delta) * 3, 230, 600))
      turn(Math.round(start + delta * (1 - (1 - time) ** 3)))
      if (time < 1) frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
  }
  const choose = (p) => {
    if (scent === p) return
    cancelAnimationFrame(frame)
    scent = p
    select.value = p.id
    section.dataset.scent = p.id
    isBack = null
    turn(0)
    $('.file-action').innerHTML = p.preview
      ? `<a class="text-link" href="#colecao">Ver coleção disponível ${icon('ArrowRight')}</a>`
      : `<button class="btn" data-product="${p.id}">Ver opções e preços ${icon('ArrowRight')}</button>`
  }
  select.onchange = () => choose(SCENTS[select.selectedIndex])
  faces.forEach(
    (button) =>
      (button.onclick = () => {
        const diff = Number(button.dataset.face) - angle
        spin(diff > 180 ? diff - 360 : diff < -180 ? diff + 360 : diff)
      }),
  )
  all('[data-turn]').forEach((button) => (button.onclick = () => spin(Number(button.dataset.turn))))
  slider.oninput = () => {
    cancelAnimationFrame(frame)
    turn(+slider.value)
  }
  let start, initial
  canvas.onpointerdown = (event) => {
    if (!event.isPrimary) return
    cancelAnimationFrame(frame)
    start = event.clientX
    initial = angle
    canvas.setPointerCapture(event.pointerId)
  }
  canvas.onpointermove = (event) => {
    if (canvas.hasPointerCapture(event.pointerId))
      turn(Math.round(initial + (start - event.clientX) * 1.5))
  }
  choose(SCENTS[1])
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting
      draw()
    },
    { rootMargin: '250px' },
  ).observe(canvas)
  new ResizeObserver(draw).observe(canvas)
  document.fonts.ready.then(draw)
  all('.flacon img').forEach((image) => {
    if (!image.complete) image.addEventListener('load', draw, { once: true })
  })
  return choose
}

function makeStory() {
  const story = $('.story')
  const nav = $('.scent-list')
  const title = $('.scent-name')
  const notes = all('.pyramid dd')
  $('.story-bgs').innerHTML = SCENTS.map((p) => `<div data-scent="${p.id}"></div>`).join('')
  $('.botanicals').innerHTML = SCENTS.map(
    (p) => `<div class="arrangement" data-scent="${p.id}">
    <div class="spray"><img alt="" draggable="false" src="${picture('frasco-' + p.id)}"><span class="liquid"></span></div>
    <img class="ingredients" alt="" fetchpriority="low" draggable="false" src="${picture('notas-' + p.id)}">
  </div>`,
  ).join('')
  nav.innerHTML = SCENTS.map(
    (p, i) =>
      `<button type="button" data-index="${i}" aria-label="${p.name}" data-scent="${p.id}"><span>${p.name}</span></button>`,
  ).join('')
  const backgrounds = all('.story-bgs > div')
  const arrangements = all('.arrangement')
  const buttons = all('button', nav)
  let index
  function show(i) {
    if (i === index) return
    const p = SCENTS[i]
    const old = index
    index = i
    story.dataset.scent = p.id
    $('.chapter').textContent = String(i + 1).padStart(2, '0')
    $('.scale').style.setProperty('--progress', (i + 1) / count)
    $('.family').textContent = (p.preview ? 'Prévia · ' : '') + p.family
    const [head, tail] = p.name.split(' ')
    title.innerHTML = tail ? `${head} <em>${tail}</em>` : head
    $('.inspiration strong').textContent = p.inspiration
    $('.scent-description').textContent = p.desc
    notes.forEach((el, k) => (el.textContent = Object.values(p.notes)[k]))
    buttons.forEach((el, k) => {
      backgrounds[k].classList.toggle('showing', k === i)
      arrangements[k].classList.toggle('showing', k === i)
      el.setAttribute('aria-pressed', k === i)
    })
    if (old !== undefined && !reduced.matches) {
      const direction = Math.sign(index - old)
      for (const el of [$('.story-copy'), ...notes]) {
        el.getAnimations().forEach((anim) => anim.cancel())
        el.animate(
          [
            { opacity: 0.2, transform: `translateY(${direction * 9}px)` },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 360, easing },
        )
      }
    }
  }
  return {
    show,
    get current() {
      return index
    },
  }
}

// A página dita o índice. Não cancelamos wheel, touchmove ou a rolagem do teclado.
export function startExperience(icon) {
  const region = $('#composicoes')
  const stage = $('.story')
  const file = $('#dossie')
  const choose = makeDossier(icon)
  const story = makeStory()
  const wheel = makeWheel((i) => goTo(i, true))
  const hero = $('.hero')
  let start, step, top, heroHeight, requested, scrollFrame

  function update() {
    scrollFrame = undefined
    const y = window.scrollY
    const distance = y - start
    wheel((y - top) / heroHeight)
    if (step > 0) {
      const position = clamp(distance / step, 0, count - 1)
      story.show(Math.round(position))
      if (distance >= -heroHeight && distance <= (count - 1) * step + stage.offsetHeight) {
        // No centro de cada cena o frasco já está preenchido. O nível
        // acompanha a passagem de uma nota à outra nos dois sentidos.
        const phase = position - Math.round(position)
        stage.style.setProperty('--flow', Math.sin(phase * Math.PI * 2))
        const fill = distance < 0 ? clamp(1 + distance / heroHeight) : clamp(0.65 + phase * 1.3)
        stage.style.setProperty('--level', (1 - (distance < 0 ? fill * 0.65 : fill)) * 85 + '%')
        stage.style.setProperty('--entrance', clamp(-distance / heroHeight))
      }
    } else {
      stage.style.removeProperty('--level')
      stage.style.removeProperty('--entrance')
      stage.style.removeProperty('--flow')
      if (story.current === undefined) story.show(0)
    }
  }
  function measure() {
    const header = $('.masthead').offsetHeight
    top = hero.offsetTop - header
    heroHeight = hero.offsetHeight
    start = region.offsetTop - header
    step = (region.offsetHeight - stage.offsetHeight) / (count - 1)
    update()
  }
  function goTo(i, fromHero = false) {
    i = wrap(i)
    if (fromHero) {
      if (location.hash !== '#composicoes') history.pushState(null, '', '#composicoes')
      region.focus({ preventScroll: true })
    }
    story.show(i)
    if (step > 0 || fromHero) window.scrollTo({ top: start + step * i, behavior: 'instant' })
  }
  function advance(direction) {
    goTo(story.current + direction)
  }
  all('[data-next]').forEach((b) => (b.onclick = () => advance(+b.dataset.next)))
  all('.scent-list button').forEach((b) => (b.onclick = () => goTo(Number(b.dataset.index))))
  arrows(stage, advance)
  swipe($('.story-content'), (dx) => advance(dx > 0 ? -1 : 1))
  $('.open-file').onclick = () => {
    requested = true
    choose(SCENTS[story.current])
  }
  // Leva a última composição para o dossiê ao descer naturalmente pela página.
  let viewedIndex
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    if (!requested && viewedIndex !== story.current) choose(SCENTS[story.current])
    viewedIndex = story.current
    requested = false
  }).observe(file)
  document.addEventListener('click', (e) => {
    if (!e.target.closest('a[href="#dossie"]:not(.open-file)')) return
    requested = true
    if (scrollY < start - 1) choose(SCENTS.find((p) => p.name === $('.wheel-name').textContent))
    else if (scrollY < file.offsetTop) choose(SCENTS[story.current])
  })
  measure()
  new ResizeObserver(measure).observe(region)
  window.addEventListener('resize', measure)
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(update)
    },
    { passive: true },
  )
  reduced.addEventListener('change', measure)
}
