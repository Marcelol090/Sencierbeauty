// Frasco de revolução em projeção ortográfica. A face anterior usa a mesma
// arte da vitrine e o verso é uma ficha ilustrativa para leitura em 360°.
import { BOTTLE } from './catalog.js'

const textures = new Map()
const fullTurn = Math.PI * 2
const center = 123
// Limites impressos e posição do bico nas duas séries de fotos de 246 × 832.
const open = { top: 228, height: 548, width: 222, nozzle: 32, radius: 14, pump: 43 }
const capped = { top: 298, height: 458, width: 230, nozzle: 64, radius: 12, pump: 38 }
const withCap = new Set(['enigme', 'rose-petillant', 'praline'])

export const LABEL = {
  use: ['Borrife sobre a pele', 'a cerca de 15 cm.'],
  care: [
    'Uso externo. Evite os olhos',
    'e a pele irritada. Mantenha',
    'longe do calor e fora do',
    'alcance de crianças.',
  ],
}

function backLabel(stock, p) {
  const ctx = stock.getContext('2d')
  const w = stock.width
  ctx.fillStyle = '#fff6eb'
  ctx.fillRect(0, 0, w, stock.height)
  const glass = ctx.createLinearGradient(0, 0, w, 0)
  glass.addColorStop(0, p.liquid)
  glass.addColorStop(0.5, '#fff9f0')
  glass.addColorStop(1, p.liquid)
  ctx.globalAlpha = 0.35
  ctx.fillStyle = glass
  ctx.fillRect(0, 0, w, stock.height)
  ctx.globalAlpha = 1
  ctx.fillStyle = '#381c26'
  ctx.textAlign = 'center'
  ctx.font = '500 35px "Bodoni Moda", Georgia, serif'
  ctx.fillText('SENCIÉR', w / 2, 64)
  ctx.font = '600 12px Archivo, sans-serif'
  ctx.fillText('B  E  A  U  T  Y', w / 2, 86)
  ctx.fillRect(w / 2 - 22, 113, 44, 1)
  ctx.font = '500 24px "Bodoni Moda", Georgia, serif'
  ctx.fillText(p.name, w / 2, 157, 222)
  ctx.font = '600 17px Archivo, sans-serif'
  ctx.fillText('MODO DE USO', w / 2, 210)
  ctx.fillText('CUIDADOS', w / 2, 305)
  ctx.font = '400 16px Archivo, sans-serif'
  ;[...LABEL.use, '', '', ...LABEL.care].forEach((line, i) => {
    ctx.fillText(line, w / 2, 239 + i * 24, 224)
  })
  ctx.fillRect(w / 2 - 22, 456, 44, 1)
  ctx.font = '600 18px Archivo,sans-serif'
  ctx.fillText(BOTTLE.label, w / 2, 504)
}

function textureFor(image, p, body) {
  if (textures.has(p.id)) return textures.get(p.id)
  const panoramic = document.createElement('canvas')
  panoramic.width = 1024
  panoramic.height = 548
  const ctx = panoramic.getContext('2d', { willReadFrequently: true })
  const width = panoramic.width
  backLabel(panoramic, p)
  // A foto frontal já contém a curvatura. Desfazemos a projeção uma vez.
  // Os motivos florais continuam até as laterais da ficha no verso.
  for (let x = 0; x < width; x++) {
    const radians = (Math.min(x, width - x) / width) * fullTurn
    if (radians > 2.37) continue
    const a = radians <= 1.34 ? radians : 1.34 - (radians - 1.34) * 0.24
    const sample = center + (x >= width / 2 ? -1 : 1) * Math.sin(a) * (body.width / 2 - 1)
    ctx.globalAlpha = Math.min(1, (2.37 - radians) * 4)
    ctx.drawImage(image, sample - 0.5, body.top, 1, body.height, x, 0, 1, panoramic.height)
  }
  textures.set(p.id, panoramic)
  return panoramic
}

function atomizer(ctx, image, angle, { nozzle, radius, pump }) {
  // A luz no metal é fixa, o bico acompanha a rotação do cilindro menor.
  ctx.drawImage(image, 103, nozzle + 20, 40, 4, 103, nozzle - radius - 1, 40, 2 * radius + 2)
  if (Math.cos(angle) < 0.01) return
  ctx.save()
  ctx.translate(center - pump * Math.sin(angle), nozzle)
  ctx.scale(Math.cos(angle), 1)
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, fullTurn)
  ctx.clip()
  ctx.drawImage(image, -center, -nozzle)
  ctx.restore()
}

export function drawBottle3D(canvas, image, p, degrees = 0) {
  if (!image?.naturalWidth || !canvas.clientHeight) return
  const width = canvas.clientWidth,
    height = canvas.clientHeight
  // A projeção por colunas precisa de duas amostras inclusive em telas 1x.
  const dpr = 2
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
  }
  // A projeção lê centenas de faixas estreitas por quadro. Manter os dois
  // canvases em memória evita uma pausa de transferência no primeiro giro.
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.resetTransform()
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  // Ao revelar o verso, abra espaço para a transcrição sem tirar o giro do ponteiro.
  const angle = (degrees / 360) * fullTurn
  const back = Math.min(1, Math.max(0, -Math.cos(angle) * 1.2))
  const offset = back * back * (3 - 2 * back)
  const scale = Math.min((height * 0.93) / 832, (width * (0.74 - 0.42 * offset)) / 246)
  ctx.setTransform(
    scale * dpr,
    0,
    0,
    scale * dpr,
    (width * (0.42 - 0.22 * offset) - center * scale) * dpr,
    (height - 832 * scale) * 0.5 * dpr,
  )
  ctx.save()
  ctx.translate(center, 820)
  ctx.scale(1, 0.12)
  const shade = ctx.createRadialGradient(0, 0, 48, 0, 0, 192)
  shade.addColorStop(0, p.liquidDeep + 'b0')
  shade.addColorStop(1, p.liquidDeep + '00')
  ctx.fillStyle = shade
  ctx.fillRect(-192, -192, 384, 384)
  ctx.restore()
  ctx.drawImage(image, 0, 0)
  if (degrees % 360 === 0) return
  const body = withCap.has(p.id) ? capped : open
  const fromLeft = center - body.width / 2
  atomizer(ctx, image, angle, body)
  const label = textureFor(image, p, body)
  // Uma faixa por pixel físico. Em WebKit, limites fracionários misturam
  // o texto frontal com o verso durante o giro.
  const columns = Math.round(body.width * scale * dpr)
  const matrix = ctx.getTransform()
  const left = Math.round(matrix.e + fromLeft * matrix.a)
  ctx.save()
  ctx.setTransform(1, 0, 0, matrix.d, left, matrix.f)
  for (let i = 0; i < columns; i++) {
    const u = ((i + 0.5) / columns) * 2 - 1
    const fraction = ((angle + Math.asin(u)) / fullTurn + 1) % 1
    const sourceWidth = Math.min(12, label.width / Math.PI / columns / Math.sqrt(1 - u * u))
    const sx = Math.max(0, Math.min(label.width - sourceWidth, fraction * label.width - sourceWidth / 2))
    ctx.drawImage(label, sx, 0, sourceWidth, label.height, i, body.top, 1, body.height)
  }
  ctx.restore()
  const glint = ctx.createLinearGradient(fromLeft, 0, fromLeft + body.width, 0)
  const light = 0.15 + Math.sin(angle) * 0.055
  glint.addColorStop(0, p.liquidDeep + 'ac')
  glint.addColorStop(0.045, p.liquidDeep + '42')
  glint.addColorStop(light, '#fffded94')
  glint.addColorStop(light + 0.045, '#fffded32')
  glint.addColorStop(0.32, '#fff3ed00')
  glint.addColorStop(0.65, '#ffffff00')
  glint.addColorStop(0.86, '#fffbee52')
  glint.addColorStop(0.97, p.liquidDeep + '5c')
  glint.addColorStop(1, p.liquidDeep + 'bc')
  ctx.globalAlpha = Math.min(1, Math.abs(Math.sin(angle / 2)) * 2)
  ctx.fillStyle = glint
  ctx.fillRect(fromLeft, body.top, body.width, body.height)
  ctx.globalAlpha = 1
}
