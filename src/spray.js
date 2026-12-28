import { play, reduced } from './motion.js'

// Cada linha encadeia aparecimento, pico e dissipação de um dos quatro
// quadros da névoa. As camadas vizinhas se sobrepõem durante a expansão.
const sequence = [
  [0, 0.09, 0.26],
  [0.05, 0.23, 0.48],
  [0.15, 0.39, 0.73],
  [0.32, 0.58, 1],
]

export function makeSpray(root) {
  const frames = sequence.map(() => root.appendChild(document.createElement('span')))
  return (enabled = true) => {
    if (!enabled || reduced.matches) {
      root.getAnimations({ subtree: true }).forEach((animation) => animation.cancel())
      return
    }
    play(
      root,
      [
        { transform: 'scale(0.015)' },
        { transform: 'translateY(6%) scale(.86)', offset: 0.32 },
        { transform: 'translateY(20%) scale(1.48)' },
      ],
      880,
      'cubic-bezier(.25,.4,.45,1)',
    )
    sequence.forEach(([start, peak, end], i) => {
      play(
        frames[i],
        [
          { opacity: 0, offset: 0 },
          { opacity: 0, offset: start },
          { opacity: i < 2 ? 1 : 0.79, offset: peak },
          { opacity: 0, offset: end },
          { opacity: 0, offset: 1 },
        ],
        880,
        'linear',
      )
    })
  }
}
