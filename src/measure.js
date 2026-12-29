// Diagnóstico local solicitado por ?fps=1. A loja comum não carrega este módulo.
const stage = document.querySelector('.story')
const button = document.createElement('button')
button.className = 'brand'
button.style.cssText =
  'font-size:13px;line-height:1.35;white-space:pre-line;font-variant-numeric:tabular-nums'
button.textContent = 'Medir FPS\n8 segundos'
document.querySelector('.bar .brand').replaceWith(button)

let stop
button.onclick = () => {
  if (stop) return stop()
  const distance = stage.parentElement.offsetHeight - stage.offsetHeight
  if (distance <= 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    button.textContent = 'Modo manual\nSem rolagem'
    return
  }
  let frame,
    start,
    last,
    count = 0,
    worst = 0
  const controller = new AbortController()
  function finish(message) {
    controller.abort()
    cancelAnimationFrame(frame)
    stop = undefined
    button.textContent = message
  }
  stop = () => finish('Medir FPS\n8 segundos')
  for (const type of ['visibilitychange', 'wheel', 'touchstart', 'keydown', 'pointerdown']) {
    document.addEventListener(
      type,
      (event) => {
        if (!button.contains(event.target) || event.key === 'Escape') stop()
      },
      { passive: true, signal: controller.signal },
    )
  }
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', stop, {
    signal: controller.signal,
  })
  matchMedia('(orientation: portrait)').addEventListener('change', stop, { signal: controller.signal })
  button.textContent = 'Medindo…\nParar'
  function tick(now) {
    start ??= now
    if (last !== undefined) {
      count++
      worst = Math.max(worst, now - last)
    }
    last = now
    const elapsed = now - start
    const progress = Math.min(1, elapsed / 8000)
    scrollTo({ top: (distance * (1 - Math.cos(progress * 2 * Math.PI))) / 2, behavior: 'instant' })
    if (progress < 1) frame = requestAnimationFrame(tick)
    else {
      const fps = ((1000 * count) / elapsed).toFixed(1).replace('.', ',')
      finish(`${fps} fps\nPior ${Math.round(worst)} ms`)
    }
  }
  frame = requestAnimationFrame(tick)
}
