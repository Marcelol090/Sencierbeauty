import { reduced, onMotionChange } from './motion.js'
import './portraits.css'

export function preparePortraits(links) {
  if (
    !CSS.supports(
      '(animation-timeline: view()) and (animation-range: cover 6% cover 94%) and (view-timeline-inset: 1px)',
    ) &&
    window.ResizeObserver
  )
    followScroll(links)
  const precise = matchMedia('(hover: hover) and (pointer: fine)')
  for (const link of links) {
    const bottle = link.querySelector('img')
    const fallback = () => {
      link.classList.add('still')
      link.replaceChildren(bottle)
      bottle.src = `./images/${link.dataset.product}.webp`
    }
    if (bottle.complete && !bottle.naturalWidth) fallback()
    else bottle.addEventListener('error', fallback, { once: true })

    // O próprio link fica imóvel. O ponteiro nunca desloca a área clicável.
    const reset = () => {
      link.style.removeProperty('--mx')
      link.style.removeProperty('--my')
    }
    link.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || reduced.matches || !precise.matches) return
      const bounds = link.getBoundingClientRect()
      link.style.setProperty('--mx', (2 * (event.clientX - bounds.left)) / bounds.width - 1)
      link.style.setProperty('--my', (2 * (event.clientY - bounds.top)) / bounds.height - 1)
    })
    link.addEventListener('pointerleave', reset)
    link.addEventListener('pointercancel', reset)
    onMotionChange(reset)
  }
}

// Em versões de Safari e Firefox sem linha do tempo de rolagem, aplique
// o progresso aos mesmos keyframes. A página preserva a rolagem nativa.
function followScroll(links) {
  const header = document.querySelector('.masthead')
  const dock = document.querySelector('.dock')
  let nearby = false
  let frame
  function update() {
    frame = null
    const bottom = innerHeight - dock.offsetHeight
    const height = bottom - header.offsetHeight
    const rects = links.map((link) => link.getBoundingClientRect())
    rects.forEach(({ top, height: size }, i) => {
      if (!size || top > bottom || top + size < 0) return
      const visible = (bottom - top) / (height + size)
      const time = Math.min(1, Math.max(0, (visible - 0.06) / 0.88))
      links[i].style.setProperty('--time', `-${time}s`)
    })
  }
  function schedule() {
    frame ??= requestAnimationFrame(update)
  }
  const layout = new ResizeObserver(schedule)
  function sync() {
    if (!nearby || reduced.matches) {
      layout.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
      frame = null
      return
    }
    for (const link of links) layout.observe(link)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()
  }
  for (const link of links) link.classList.add('manual')
  // Prepare a primeira posição antes da entrada e suspenda as leituras fora da grade.
  const visibility = new IntersectionObserver(
    (entries) => {
      nearby = entries.at(-1).isIntersecting
      sync()
    },
    { rootMargin: '200px 0px' },
  )
  visibility.observe(document.querySelector('.products'))
  onMotionChange(sync)
}
