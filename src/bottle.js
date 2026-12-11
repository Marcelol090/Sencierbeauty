// Visualização ilustrativa adaptada do protótipo da Senciér Beauty.
import { VOLUMES } from './catalog.js'

const LABEL_CACHE = new Map()

function drawBotanicalCluster(ctx, id, cx, cy, scale = 1, flip = 1) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(scale * flip, scale)

  if (id === 'belle-ame') {
    // Haste verde-oliva graciosa + íris pálida em pétalas translúcidas
    ctx.strokeStyle = '#7B8E76'
    ctx.lineWidth = 3.2
    ctx.beginPath()
    ctx.moveTo(4, 150)
    ctx.bezierCurveTo(-18, 80, 20, -10, 6, -120)
    ctx.stroke()

    // Folhas lanceoladas
    ctx.fillStyle = 'rgba(128, 148, 122, 0.72)'
    ;[
      [-8, 95, -0.55, 42, 9],
      [10, 40, 0.45, 36, 8],
    ].forEach(([x, y, a, rx, ry]) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(a)
      ctx.beginPath()
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    })

    // Duas flores de Íris (topo e base)
    const drawIris = (ix, iy, sc) => {
      ctx.save()
      ctx.translate(ix, iy)
      ctx.scale(sc, sc)
      // Pétalas externas pendentes
      const petals = [
        [-26, 18, -0.65, 28, 14, '#F2D5DC'],
        [26, 18, 0.65, 28, 14, '#F2D5DC'],
        [0, 26, 0, 17, 28, '#F8E3E8'],
        [-14, -18, -0.35, 18, 28, '#E8BDC9'],
        [14, -18, 0.35, 18, 28, '#E8BDC9'],
        [0, -24, 0, 16, 26, '#F6DCE2'],
      ]
      petals.forEach(([x, y, rot, rx, ry, col]) => {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(rot)
        const g = ctx.createRadialGradient(0, -4, 2, 0, 0, Math.max(rx, ry))
        g.addColorStop(0, '#FFF9FA')
        g.addColorStop(0.65, col)
        g.addColorStop(1, 'rgba(182, 134, 149, 0.85)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      })
      // Barba dourada central da íris
      ctx.fillStyle = '#E4C08A'
      ctx.beginPath()
      ctx.ellipse(0, 4, 5, 10, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    drawIris(6, -90, 0.92)
    drawIris(-4, 55, 1.0)
  } else if (id === 'libera') {
    // Espigas de lavanda roxa + flores brancas de laranjeira
    ctx.strokeStyle = '#6F8968'
    ctx.lineWidth = 2.6
    ;[
      [-8, 140, 14, -125],
      [6, 140, -10, -105],
    ].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.quadraticCurveTo(x1 + 12, 10, x2, y2)
      ctx.stroke()
    })
    // Botões de lavanda
    for (let i = 0; i < 9; i++) {
      const ly = -124 + i * 11
      const lx = 12 - i * 1.4
      ctx.fillStyle = i % 2 === 0 ? '#8B78B8' : '#A794CF'
      ctx.beginPath()
      ctx.ellipse(lx - 4, ly, 4.5, 6.5, -0.35, 0, Math.PI * 2)
      ctx.ellipse(lx + 4, ly + 2, 4.5, 6.5, 0.35, 0, Math.PI * 2)
      ctx.fill()
    }
    // Folhas cítricas
    ctx.fillStyle = 'rgba(104, 134, 88, 0.78)'
    ;[
      [-26, 20, -0.6, 28, 11],
      [26, 52, 0.55, 26, 10],
      [-20, 92, -0.45, 25, 10],
    ].forEach(([x, y, a, rx, ry]) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(a)
      ctx.beginPath()
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    })
    // Flores de laranjeira 5 pétalas
    const drawBlossom = (bx, by, sc) => {
      ctx.save()
      ctx.translate(bx, by)
      ctx.scale(sc, sc)
      for (let p = 0; p < 5; p++) {
        ctx.save()
        ctx.rotate((p * Math.PI * 2) / 5)
        const g = ctx.createRadialGradient(0, -14, 2, 0, -18, 22)
        g.addColorStop(0, '#FFFFFF')
        g.addColorStop(1, '#EFECE3')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.ellipse(0, -20, 9.5, 20, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = 'rgba(144, 129, 137, 0.25)'
        ctx.lineWidth = 0.8
        ctx.stroke()
        ctx.restore()
      }
      ctx.fillStyle = '#E1B252'
      for (let s = 0; s < 7; s++) {
        const ang = (s * Math.PI * 2) / 7
        ctx.beginPath()
        ctx.arc(Math.cos(ang) * 6, Math.sin(ang) * 6, 2.2, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }
    drawBlossom(-4, 22, 0.95)
    drawBlossom(12, 92, 0.84)
  } else if (id === 'noir-velvet') {
    // Folhagens espresso + magnólias bordô profundo + flores creme
    ctx.fillStyle = 'rgba(68, 49, 44, 0.82)'
    ;[
      [-22, -70, -0.7, 32, 11],
      [24, 12, 0.6, 34, 11],
      [-22, 86, -0.5, 30, 10],
    ].forEach(([x, y, a, rx, ry]) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(a)
      ctx.beginPath()
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    })
    // Magnólia bordô aveludada
    const drawBurgundy = (mx, my, sc) => {
      ctx.save()
      ctx.translate(mx, my)
      ctx.scale(sc, sc)
      ;[
        [-16, 4, -0.45],
        [16, 4, 0.45],
        [-8, -10, -0.18],
        [8, -10, 0.18],
        [0, -14, 0],
      ].forEach(([x, y, r]) => {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(r)
        const g = ctx.createRadialGradient(0, -6, 2, 0, 0, 26)
        g.addColorStop(0, '#75253E')
        g.addColorStop(0.65, '#4A1424')
        g.addColorStop(1, '#2B0A13')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.ellipse(0, 0, 12, 24, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      })
      ctx.restore()
    }
    drawBurgundy(12, -88, 0.96)
    drawBurgundy(-14, 70, 0.86)

    // Flor creme de jasmim/tuberosa
    const drawJasmine = (jx, jy, sc) => {
      ctx.save()
      ctx.translate(jx, jy)
      ctx.scale(sc, sc)
      for (let p = 0; p < 5; p++) {
        ctx.save()
        ctx.rotate((p * Math.PI * 2) / 5 + 0.3)
        ctx.fillStyle = '#F7F0E4'
        ctx.beginPath()
        ctx.ellipse(0, -19, 10, 19, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = 'rgba(92, 70, 62, 0.25)'
        ctx.lineWidth = 0.9
        ctx.stroke()
        ctx.restore()
      }
      ctx.fillStyle = '#C99A58'
      ctx.beginPath()
      ctx.arc(0, 0, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    drawJasmine(-4, 6, 1.0)
    drawJasmine(14, 104, 0.72)
  } else {
    // Doux Pistacchio: Folhas sálvia + peônia branca + pistaches abertos
    ctx.strokeStyle = '#7D8E70'
    ctx.lineWidth = 2.6
    ctx.beginPath()
    ctx.moveTo(0, 142)
    ctx.bezierCurveTo(-12, 60, 16, -20, 4, -120)
    ctx.stroke()

    ctx.fillStyle = 'rgba(130, 152, 114, 0.76)'
    ;[
      [-22, -74, -0.65, 28, 10],
      [22, -40, 0.55, 26, 9],
      [-18, 10, -0.4, 24, 9],
    ].forEach(([x, y, a, rx, ry]) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(a)
      ctx.beginPath()
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    })

    // Peônia creme em camadas
    ctx.save()
    ctx.translate(-2, 46)
    for (let ring = 0; ring < 3; ring++) {
      const count = 8 - ring * 2
      const dist = 20 - ring * 6
      for (let i = 0; i < count; i++) {
        const ang = (i * Math.PI * 2) / count + ring * 0.4
        ctx.fillStyle = ring === 0 ? '#F4F1E8' : ring === 1 ? '#FAF7F0' : '#FFFFFF'
        ctx.strokeStyle = 'rgba(125, 142, 112, 0.35)'
        ctx.lineWidth = 0.8
        ctx.beginPath()
        ctx.arc(Math.cos(ang) * dist, Math.sin(ang) * dist, 14 - ring * 2.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
    }
    ctx.restore()

    // Dois pistaches com casca bege e miolo verde
    const drawPistachio = (px, py, rot) => {
      ctx.save()
      ctx.translate(px, py)
      ctx.rotate(rot)
      ctx.fillStyle = '#D7BEA0'
      ctx.beginPath()
      ctx.ellipse(-4, 0, 17, 10, -0.15, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#A3BF7B'
      ctx.beginPath()
      ctx.ellipse(4, 0, 11, 6.5, 0.1, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#8C7458'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.ellipse(-4, 0, 17, 10, -0.15, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
    }
    drawPistachio(8, -88, 0.35)
    drawPistachio(14, 106, -0.45)
  }

  ctx.restore()
}

function getLabelTexture(prod, vol) {
  const key = `${prod.id}_${vol}`
  if (LABEL_CACHE.has(key)) return LABEL_CACHE.get(key)

  const TW = 960
  const TH = 440
  const c = document.createElement('canvas')
  c.width = TW
  c.height = TH
  const ctx = c.getContext('2d')

  // Papel BOPP translúcido suave (adaptado ao tom do frasco)
  const isDarkBottle = prod.id === 'noir-velvet'
  ctx.fillStyle = isDarkBottle ? 'rgba(255, 249, 245, 0.90)' : 'rgba(255, 251, 248, 0.88)'
  ctx.fillRect(0, 0, TW, TH)

  // Moldura hairline superior e inferior no rótulo
  ctx.fillStyle = 'rgba(43, 20, 26, 0.14)'
  ctx.fillRect(0, 14, TW, 1.5)
  ctx.fillRect(0, TH - 16, TW, 1.5)

  // Flores laterais avançam até a frente do frasco.
  drawBotanicalCluster(ctx, prod.id, 153, TH * 0.52, 1.32, 1)
  drawBotanicalCluster(ctx, prod.id, 807, TH * 0.47, 1.32, -1)

  // === PAINEL FRONTAL (centro em x = 0 / 960 — envolve 0°) ===
  const drawFrontPanel = (x) => {
    ctx.save()
    ctx.translate(x, 0)
    ctx.scale(1.27, 0.87)
    const fx = 0
    ctx.fillStyle = '#1E0F14'
    ctx.textAlign = 'center'

    ctx.font = '500 36px "Playfair Display", Georgia, serif'
    ctx.fillText('SENCIÉR', fx, 94)

    ctx.fillStyle = '#634D55'
    ctx.font = '600 13px "Archivo", sans-serif'
    ctx.fillText('B  E  A  U  T  Y', fx, 118)

    // Filete editorial sutil
    ctx.fillStyle = 'rgba(122, 62, 78, 0.45)'
    ctx.fillRect(fx - 26, 138, 52, 1.5)

    // Nome da fragrância
    ctx.fillStyle = '#2B141A'
    ctx.font = '500 40px "Playfair Display", Georgia, serif'
    const parts = prod.name.toUpperCase().split(' ')
    if (parts.length > 1) {
      ctx.fillText(parts[0], fx, 236, 192)
      ctx.fillText(parts.slice(1).join(' '), fx, 282, 192)
    } else {
      ctx.fillText(parts[0], fx, 256, 192)
    }

    // Subtítulo & Volumetria
    ctx.fillStyle = '#5C464E'
    ctx.font = '600 14px "Archivo", sans-serif'
    ctx.fillText('BODY SPLASH', fx, 336)
    ctx.fillStyle = '#2B141A'
    ctx.font = '700 16px "Archivo", sans-serif'
    ctx.fillText(`${vol} mL`, fx, 450)
    ctx.restore()
  }

  drawFrontPanel(0)
  drawFrontPanel(TW)

  // === PAINEL VERSO (centro em x = 480 — 180°) ===
  const vx = TW / 2
  ctx.save()
  ctx.fillStyle = '#2B141A'
  ctx.textAlign = 'left'
  const left = vx - 122

  ctx.font = '700 12px "Archivo", sans-serif'
  ctx.fillText('MODO DE USO:', left, 72)
  ctx.fillStyle = '#5C464E'
  ctx.font = '400 12px "Archivo", sans-serif'
  ctx.fillText('Borrife sobre a pele a uma', left, 90)
  ctx.fillText('distância de 15 cm.', left, 106)

  ctx.fillStyle = '#2B141A'
  ctx.font = '700 12px "Archivo", sans-serif'
  ctx.fillText('COMPOSIÇÃO:', left, 140)
  ctx.fillStyle = '#5C464E'
  ctx.font = '400 11.5px "Archivo", sans-serif'
  ctx.fillText('Alcohol, Deionized Water, Galaxolide,', left, 158)
  ctx.fillText('Propylene Glycol, Parfum, Preservatives.', left, 174)

  ctx.fillStyle = '#2B141A'
  ctx.font = '700 11px "Archivo", sans-serif'
  ctx.fillText('PRECAUÇÕES:', left, 208)
  ctx.fillStyle = '#5C464E'
  ctx.font = '400 10.5px "Archivo", sans-serif'
  ;[
    'Uso externo. Evite contato com os olhos e',
    'mucosas. Não aplicar sobre pele irritada.',
    'Manter fora do alcance de crianças, em',
    'local fresco e ao abrigo de luz e calor.',
    'Produto inflamável.',
  ].forEach((line, idx) => ctx.fillText(line, left, 224 + idx * 14))

  // Código de barras vetorial nítido na base do verso
  const bx = left,
    by = 324,
    bwBar = 148,
    bhBar = 46
  ctx.fillStyle = '#2B141A'
  let curX = bx
  const pattern = [
    2, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 2, 1, 3, 1, 2, 1, 2, 2, 1, 3, 1, 2, 1, 2, 1, 1, 2, 3, 1, 2, 1, 2,
  ]
  pattern.forEach((wBar, idx) => {
    if (idx % 2 === 0 && curX + wBar * 2 <= bx + bwBar) {
      ctx.fillRect(curX, by, wBar * 1.9, bhBar)
    }
    curX += wBar * 2.2
  })
  ctx.font = '600 10px "Archivo", sans-serif'
  ctx.fillText(prod.ean, bx, by + bhBar + 13)

  // Selo lateral direito de volume
  ctx.textAlign = 'right'
  ctx.fillStyle = '#2B141A'
  ctx.font = '700 16px "Archivo", sans-serif'
  ctx.fillText(`${vol} mL`, vx + 122, 360)
  ctx.fillStyle = '#7A3E4E'
  ctx.font = '600 10px "Archivo", sans-serif'
  ctx.fillText('FEITO NO BRASIL', vx + 122, 376)
  ctx.restore()

  LABEL_CACHE.set(key, c)
  return c
}

/* ==========================================================================
   3. RENDERIZADOR 3D CILÍNDRICO DE ESTÚDIO (COM CURVATURA REAL COS(THETA))
   ========================================================================== */
export function drawBottle3D(canvas, prod, angleDeg = 0, vol = 200, hoverLift = 0) {
  if (!canvas) return
  const dpr = 3 // Suramostragem para suavizar as letras no cilindro.
  const w = canvas.clientWidth || 220
  const h = canvas.clientHeight || 256
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }

  const ctx = canvas.getContext('2d')
  ctx.save()
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)

  const scale = VOLUMES[vol]?.scale || 1
  const norm = ((angleDeg % 360) + 360) % 360

  const bh = Math.min(h * 0.66, w * 1.65) * scale
  const bw = bh * 0.39
  const cx = w / 2
  const bottomY = h - Math.max(16, h * 0.08) - hoverLift * 5
  const topY = bottomY - bh
  const bx = cx - bw / 2
  const cornerR = Math.max(9, bw * 0.145)

  // 1) Sombra de contato elíptica tingida em #2B141A
  const shRx = bw * (0.78 + hoverLift * 0.16)
  const shRy = Math.max(6, bw * (0.115 + hoverLift * 0.02))
  const shAlpha = 0.34 - hoverLift * 0.09
  const shY = h - Math.max(13, h * 0.068)

  const shGrad = ctx.createRadialGradient(cx, shY, 2, cx, shY, shRx)
  shGrad.addColorStop(0, `rgba(43, 20, 26, ${shAlpha.toFixed(2)})`)
  shGrad.addColorStop(0.48, `rgba(43, 20, 26, ${(shAlpha * 0.42).toFixed(2)})`)
  shGrad.addColorStop(1, 'rgba(43, 20, 26, 0)')
  ctx.fillStyle = shGrad
  ctx.beginPath()
  ctx.ellipse(cx, shY, shRx, shRy, 0, 0, Math.PI * 2)
  ctx.fill()

  // 2) Atuador Fine-Mist em rosé-gold escovado (3 estágios metálicos)
  const capW = bw * 0.54,
    capH = bh * 0.125
  const ringW = bw * 0.34,
    ringH = bh * 0.036
  const nozW = bw * 0.32,
    nozH = bh * 0.11

  const metalGrad = (x0, x1) => {
    const g = ctx.createLinearGradient(x0, 0, x1, 0)
    g.addColorStop(0, '#6E4342')
    g.addColorStop(0.18, '#B4807A')
    g.addColorStop(0.36, '#F3CFC7')
    g.addColorStop(0.5, '#FFF7F2')
    g.addColorStop(0.68, '#D4A39B')
    g.addColorStop(0.88, '#8F5E5B')
    g.addColorStop(1, '#553232')
    return g
  }

  // Bocal superior
  ctx.fillStyle = metalGrad(cx - nozW / 2, cx + nozW / 2)
  ctx.beginPath()
  ctx.roundRect(cx - nozW / 2, topY - capH - ringH - nozH + 3, nozW, nozH, [3, 3, 0, 0])
  ctx.fill()

  // Orifício do borrifador
  const orifY = topY - capH - ringH - nozH * 0.52 + 3
  ctx.save()
  const radians = (norm * Math.PI) / 180
  ctx.translate(cx - Math.sin(radians) * nozW * 0.46, 0)
  ctx.scale(Math.max(0, Math.cos(radians)), 1)
  ctx.translate(-cx, 0)
  ctx.fillStyle = '#F9EFEA'
  ctx.beginPath()
  ctx.arc(cx, orifY, Math.max(2.2, bw * 0.034), 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#5E3939'
  ctx.beginPath()
  ctx.arc(cx, orifY, Math.max(1.1, bw * 0.017), 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()

  // Anel intermediário
  ctx.fillStyle = metalGrad(cx - ringW / 2, cx + ringW / 2)
  ctx.fillRect(cx - ringW / 2, topY - capH - ringH + 2, ringW, ringH)

  // Colarinho principal escovado
  ctx.fillStyle = metalGrad(cx - capW / 2, cx + capW / 2)
  ctx.beginPath()
  ctx.roundRect(cx - capW / 2, topY - capH + 1, capW, capH, [3, 3, 0, 0])
  ctx.fill()

  // Sombra nítida sob o colarinho no ombro do frasco
  ctx.fillStyle = 'rgba(43, 20, 26, 0.28)'
  ctx.fillRect(cx - capW / 2, topY - 1, capW, 2.5)

  // 3) Corpo cilíndrico PET fosco com vidro e líquido interno
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(bx, topY, bw, bh, cornerR)
  ctx.clip()

  // Base do líquido com profundidade lateral
  const liqGrad = ctx.createLinearGradient(bx, 0, bx + bw, 0)
  liqGrad.addColorStop(0, prod.liquidDeep)
  liqGrad.addColorStop(0.18, prod.liquid)
  liqGrad.addColorStop(0.46, prod.liquidLight)
  liqGrad.addColorStop(0.76, prod.liquid)
  liqGrad.addColorStop(1, prod.liquidDeep)
  ctx.fillStyle = liqGrad
  ctx.fillRect(bx, topY, bw, bh)

  // Espaço de ar translúcido no topo + menisco curvo do líquido
  const airH = bh * 0.085
  ctx.fillStyle = 'rgba(255, 250, 247, 0.44)'
  ctx.fillRect(bx, topY, bw, airH)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.ellipse(cx, topY + airH, bw * 0.49, Math.max(2.5, bw * 0.036), 0, 0, Math.PI * 2)
  ctx.stroke()

  // Tubo pescador refratado internamente
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)'
  ctx.lineWidth = Math.max(1.5, bw * 0.028)
  ctx.beginPath()
  ctx.moveTo(cx, topY)
  ctx.quadraticCurveTo(cx + bw * 0.03, topY + bh * 0.6, cx + bw * 0.16, bottomY - bh * 0.04)
  ctx.stroke()

  // 4) Mapeamento cilíndrico real do rótulo panorâmico BOPP (perspectiva cos(theta))
  const labelTex = getLabelTexture(prod, vol)
  const ly = topY + bh * 0.055
  const lh = bh * 0.88
  const tw = labelTex.width
  const th = labelTex.height
  const slices = Math.round(bw * dpr)
  const sliceW = bw / slices

  for (let i = 0; i < slices; i++) {
    // Posição horizontal normalizada u ∈ [-1, 1]
    const u = ((i + 0.5) / slices) * 2 - 1
    // Ângulo sobre a face visível do cilindro (-82° a +82°)
    const theta = Math.asin(Math.max(-0.985, Math.min(0.985, u)))
    const texAngle = ((((norm * Math.PI) / 180 + theta) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
    const sx = (texAngle / (Math.PI * 2)) * tw
    const sw = Math.max(0.4, (tw / (Math.PI * 2)) * (2 / slices / Math.cos(theta)))

    ctx.drawImage(
      labelTex,
      Math.max(0, Math.min(tw - sw, sx - sw / 2)),
      0,
      sw,
      th,
      bx + i * sliceW,
      ly,
      sliceW + 0.18,
      lh,
    )
  }

  // 5) Base espessa de vidro (punt refraction)
  const baseH = bh * 0.075
  const baseGrad = ctx.createLinearGradient(0, bottomY - baseH, 0, bottomY)
  baseGrad.addColorStop(0, 'rgba(255, 255, 255, 0.06)')
  baseGrad.addColorStop(0.45, 'rgba(255, 250, 246, 0.36)')
  baseGrad.addColorStop(1, 'rgba(43, 20, 26, 0.28)')
  ctx.fillStyle = baseGrad
  ctx.fillRect(bx, bottomY - baseH, bw, baseH)

  // 6) Iluminação especular cilíndrica + brilho Fresnel nas bordas
  const specShift = Math.sin((norm * Math.PI) / 180) * 0.025
  const cylGrad = ctx.createLinearGradient(bx, 0, bx + bw, 0)
  cylGrad.addColorStop(0, 'rgba(43, 20, 26, 0.38)')
  cylGrad.addColorStop(0.08, 'rgba(255, 255, 255, 0.34)')
  cylGrad.addColorStop(0.18 + specShift, 'rgba(255, 255, 255, 0.42)')
  cylGrad.addColorStop(0.3 + specShift, 'rgba(255, 255, 255, 0.04)')
  cylGrad.addColorStop(0.76, 'rgba(43, 20, 26, 0.06)')
  cylGrad.addColorStop(0.9, 'rgba(255, 255, 255, 0.22)')
  cylGrad.addColorStop(1, 'rgba(43, 20, 26, 0.42)')
  ctx.fillStyle = cylGrad
  ctx.fillRect(bx, topY, bw, bh)

  // Reflexo superior no ombro arredondado
  const topRim = ctx.createLinearGradient(0, topY, 0, topY + bh * 0.06)
  topRim.addColorStop(0, 'rgba(255, 255, 255, 0.52)')
  topRim.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = topRim
  ctx.fillRect(bx, topY, bw, bh * 0.06)

  ctx.restore()

  // Contorno óptico fino do frasco
  ctx.strokeStyle = 'rgba(43, 20, 26, 0.16)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.roundRect(bx, topY, bw, bh, cornerR)
  ctx.stroke()

  ctx.restore()
}
