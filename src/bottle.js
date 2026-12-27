// Frasco de revolução em projeção ortográfica. A face anterior usa a mesma
// arte da vitrine e o verso é uma ficha ilustrativa para leitura em 360°.
import { VOLUMES } from './catalog.js'

const textures = new Map()
const fullTurn = Math.PI * 2
const bodyTop = 228,
  bodyHeight = 548,
  bodyWidth = 224,
  center = 123
const fromLeft = center - bodyWidth / 2

export const LABEL = {
  use: ['Borrife sobre a pele', 'a cerca de 15 cm.'],
  care: [
    'Uso externo. Evite os olhos',
    'e a pele irritada. Mantenha',
    'longe do calor e fora do',
    'alcance de crianças.',
  ],
}

function backLabel(stock, p, volume) {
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
  ctx.fillText(p.preview ? 'PRÉVIA' : VOLUMES[volume].label, w / 2, 504)
}

function textureFor(image, p, volume) {
  const key = p.id + '-' + volume
  if (textures.has(key)) return textures.get(key)
  const panoramic = document.createElement('canvas')
  panoramic.width = 1024
  panoramic.height = bodyHeight
  const ctx = panoramic.getContext('2d', { willReadFrequently: true })
  const width = panoramic.width
  backLabel(panoramic, p, volume)
  // A foto frontal já contém a curvatura. Desfazemos a projeção uma vez.
  // Os motivos florais continuam até as laterais da ficha no verso.
  for (let x = 0; x < width; x++) {
    const radians = (Math.min(x, width - x) / width) * fullTurn
    if (radians > 2.37) continue
    const a = radians > Math.PI / 2 ? Math.PI / 2 - (radians - Math.PI / 2) * 1.13 : radians
    const sample = center + (x >= width / 2 ? -1 : 1) * Math.sin(a) * (bodyWidth / 2 - 1)
    ctx.globalAlpha = Math.min(1, (2.37 - radians) * 4)
    ctx.drawImage(image, sample - 0.5, bodyTop, 1, bodyHeight, x, 0, 1, bodyHeight)
  }
  ctx.globalAlpha = 1
  if (volume !== 200) {
    for (const x of [0, width]) {
      ctx.fillStyle = '#faeadd'
      ctx.fillRect(x - 67, 482, 134, 48)
      ctx.textAlign = 'center'
      ctx.fillStyle = '#30191f'
      ctx.font = '600 22px Archivo, sans-serif'
      ctx.fillText(VOLUMES[volume].label, x, 514)
    }
  }
  textures.set(key, panoramic)
  return panoramic
}

function atomizer(ctx, image, angle) {
  // A luz no metal é fixa, o bico acompanha a rotação do cilindro menor.
  ctx.drawImage(image, 103, 54, 40, 4, 103, 16, 40, 33)
  if (Math.cos(angle) <= 0) return
  ctx.save()
  ctx.translate(center - 43 * Math.sin(angle), 32)
  ctx.scale(Math.cos(angle), 1)
  ctx.beginPath()
  ctx.arc(0, 0, 14, 0, fullTurn)
  ctx.clip()
  ctx.drawImage(image, 109, 18, 29, 29, -14, -14, 29, 29)
  ctx.restore()
}

export function drawBottle3D(canvas, image, p, degrees = 0, volume = 200) {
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
  const scale =
    Math.min((height * 0.93) / 832, (width * (0.74 - 0.38 * offset)) / 246) * VOLUMES[volume].scale
  ctx.setTransform(
    scale * dpr,
    0,
    0,
    scale * dpr,
    (width * (0.42 - 0.2 * offset) - center * scale) * dpr,
    (height - 832 * scale) * 0.5 * dpr,
  )
  ctx.save()
  ctx.translate(center, 820)
  ctx.scale(1, 0.12)
  const shade = ctx.createRadialGradient(0, 0, 24, 0, 0, 192)
  shade.addColorStop(0, '#491d2975')
  shade.addColorStop(1, '#491d2900')
  ctx.fillStyle = shade
  ctx.fillRect(-192, -192, 384, 384)
  ctx.restore()
  ctx.drawImage(image, 0, 0)
  if (degrees % 360 === 0 && volume === 200) return
  atomizer(ctx, image, angle)
  const label = textureFor(image, p, volume)
  const columns = Math.round(bodyWidth * scale * dpr)
  const step = bodyWidth / columns
  for (let i = 0; i < columns; i++) {
    const u = ((i + 0.5) / columns) * 2 - 1
    const fraction = ((angle + Math.asin(u)) / fullTurn + 1) % 1
    const sourceWidth = Math.min(12, label.width / Math.PI / columns / Math.sqrt(1 - u * u))
    const sx = Math.max(0, Math.min(label.width - sourceWidth, fraction * label.width - sourceWidth / 2))
    ctx.drawImage(
      label,
      sx,
      0,
      sourceWidth,
      bodyHeight,
      fromLeft + i * step,
      bodyTop,
      step + 0.35,
      bodyHeight,
    )
  }
  const glint = ctx.createLinearGradient(fromLeft, 0, fromLeft + bodyWidth, 0)
  glint.addColorStop(0, '#60261364')
  glint.addColorStop(0.1, '#fffded60')
  glint.addColorStop(0.3, '#fff3ed00')
  glint.addColorStop(0.65, '#ffffff00')
  glint.addColorStop(0.88, '#fffbee52')
  glint.addColorStop(1, '#51150972')
  ctx.globalAlpha = Math.min(1, Math.abs(Math.sin(angle / 2)) * 2)
  ctx.fillStyle = glint
  ctx.fillRect(fromLeft, bodyTop, bodyWidth, bodyHeight)
  ctx.globalAlpha = 1
}
