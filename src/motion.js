// Nenhuma informação espera a animação terminar para ficar disponível.
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
// Separe a notificação de mudança das leituras de matches feitas a
// cada quadro. Assim os controles e o parallax retomam juntos.
const changes = matchMedia(reduced.media)
export const onMotionChange = (listener) => changes.addEventListener('change', listener)
const running = new Map()
onMotionChange(() => {
  if (reduced.matches) for (const animation of running.values()) animation.cancel()
})

export function play(node, frames, duration, easing = 'cubic-bezier(0.22,1,0.36,1)') {
  if (!node || !node.animate || reduced.matches) return
  running.get(node)?.cancel()
  const animation = node.animate(frames, { duration, easing })
  running.set(node, animation)
  animation.onfinish = animation.oncancel = () => {
    if (running.get(node) === animation) running.delete(node)
  }
  return animation
}

export function transitionIn(node, { x = 0, y = 0, duration = 200, opacity = 0.56 } = {}) {
  play(
    node,
    [
      { transform: `translate(${x}px, ${y}px)`, opacity },
      { transform: 'none', opacity: 1 },
    ],
    duration,
  )
}

// A posição final é calculada pela grade. Sinalize a direção do deslocamento
// sem fazer o produto atravessar a tela nem mover os cards que continuam no lugar.
export function reflow(nodes, update) {
  if (reduced.matches) return update()
  const measure = (node) => (node.hidden ? null : node.getBoundingClientRect())
  const before = nodes.map(measure)
  update()
  const after = nodes.map(measure)
  const offset = (d) => Math.sign(d) * Math.min(Math.abs(d), 18)
  after.forEach((box, i) => {
    if (!box || box.top > innerHeight || box.bottom < 0) return
    const start = before[i]
    if (!start) return transitionIn(nodes[i], { y: 10 })
    const x = offset(start.left - box.left)
    const y = offset(start.top - box.top)
    if (x || y) transitionIn(nodes[i], { x, y })
  })
}
