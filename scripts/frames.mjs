// Execute com a prévia do build em http://127.0.0.1:4173.
// Para repetir só a abertura: node scripts/frames.mjs --hero --runs 3 [URL]
// Com --cold, abra um Chromium novo por tamanho e comece na primeira interação possível.
import { parseArgs } from 'node:util'
import { chromium } from 'playwright'

const { values, positionals } = parseArgs({
  options: {
    hero: { type: 'boolean' },
    cold: { type: 'boolean' },
    runs: { type: 'string', default: '1' },
  },
  allowPositionals: true,
})
const runs = Number(values.runs)
if (!Number.isSafeInteger(runs) || runs < 1 || positionals.length > 1) {
  throw new Error('Uso: node scripts/frames.mjs [URL] [--hero] [--cold] [--runs N inteiro positivo]')
}
const sections = values.hero ? ['Meia-lua'] : ['Meia-lua', 'Vitrine', '360°']
const launchOptions = {
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: [process.env.SOFTWARE ? '--disable-gpu' : '--enable-gpu'],
}
let browser
try {
  for (let run = 1; run <= runs; run++) {
    if (runs > 1) console.log(`Rodada ${run}/${runs}`)
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
    ]) {
      if (!browser) {
        browser = await chromium.launch(launchOptions)
        const session = await browser.newBrowserCDPSession()
        const { gpu } = await session.send('SystemInfo.getInfo')
        console.log(browser.version(), gpu.devices[0].deviceString, gpu.featureStatus.gpu_compositing)
      }
      await measure(width, height)
      if (values.cold) {
        await browser.close()
        browser = undefined
      }
    }
  }
} finally {
  await browser?.close()
}

async function measure(width, height) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 700,
    hasTouch: width < 700,
  })
  await page.addInitScript((cold) => {
    if (cold) {
      window.startupFrames = []
      requestAnimationFrame(function sample(time) {
        if (!window.startupFrames) return
        window.startupFrames.push(time)
        requestAnimationFrame(sample)
      })
    }
    window.silkFrames = 0
    const draw = WebGL2RenderingContext.prototype.drawArrays
    WebGL2RenderingContext.prototype.drawArrays = function (...args) {
      if (this.canvas.matches('.hero-silk')) window.silkFrames++
      return draw.apply(this, args)
    }
  }, values.cold)
  await page.goto(positionals[0] || 'http://127.0.0.1:4173', {
    waitUntil: values.cold ? 'domcontentloaded' : 'load',
  })
  if (!values.cold) await page.evaluate(() => document.fonts.ready)
  for (const section of sections) {
    if (!values.cold && section === 'Meia-lua') {
      await page.locator('.flacon img').evaluateAll((imgs) => Promise.all(imgs.map((i) => i.decode())))
    }
    if (section === 'Vitrine') await page.click('.skip-wheel')
    if (section === '360°') {
      await page.click('.portrait[data-product="belle-ame"]')
      await page.click('.view-toggle')
      await page.waitForSelector('dialog canvas')
    }
    if (!values.cold) await page.waitForTimeout(800)
    const stats = await page.evaluate(async (name) => {
      const section = document.querySelector('#composicoes')
      const stage = section.querySelector('.story')
      const range = document.querySelector('.rotate input')
      const top = name === 'Vitrine' ? window.scrollY : 0
      const distance =
        name === 'Meia-lua' ? section.offsetHeight - stage.offsetHeight : innerHeight * 0.73
      if (distance <= 0) throw new Error('Abertura sem rolagem. Verifique a redução de movimento.')
      const times = []
      const stalls = []
      const startup = window.startupFrames
      let target = top
      const initial = window.silkFrames
      const duration = name === 'Meia-lua' ? 8000 : 4000
      await new Promise((resolve) => {
        function tick(time) {
          if (startup && times.length === 0) {
            window.startupFrames = null
            if (startup.at(-1) !== time) startup.push(time)
          }
          // Registre a última posição solicitada, sem forçar layout a cada quadro.
          const gap = time - times.at(-1)
          if (gap > 25) {
            stalls.push({
              gap_ms: +gap.toFixed(1),
              at_ms: Math.round(times.at(-1) - times[0]),
              ...(range ? { degrees: target } : { scroll_px: Math.round(target) }),
              ...(name === 'Meia-lua' && { scent: stage.dataset.scent }),
            })
          }
          times.push(time)
          const progress = Math.min(1, (time - times[0]) / duration)
          const t = 0.5 - 0.5 * Math.cos(progress * 2 * Math.PI)
          target = range ? Math.round(t * 360) : top + t * distance
          if (range) {
            range.value = target
            range.dispatchEvent(new Event('input'))
          } else scrollTo({ top: target, behavior: 'instant' })
          if (progress < 1) requestAnimationFrame(tick)
          else resolve()
        }
        requestAnimationFrame(tick)
      })
      const gaps = times
        .slice(1)
        .map((v, i) => v - times[i])
        .sort((a, b) => a - b)
      // O primeiro RAF mede a espera desde a navegação. Não o conte como intervalo entre quadros.
      const startupGaps = startup?.slice(1).map((time, i) => time - startup[i])
      return {
        ...(startup && {
          startup: {
            fcp_ms: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
            firstFrame_ms: +startup[0].toFixed(1),
            firstGesture_ms: +times[0].toFixed(1),
            worst_ms: startupGaps.length ? +Math.max(...startupGaps).toFixed(1) : null,
            above25ms: startupGaps.filter((dt) => dt > 25).length,
            frames: startup.length,
          },
        }),
        fps: ((1000 * gaps.length) / (times.at(-1) - times[0])).toFixed(1),
        p95_ms: gaps[Math.floor(gaps.length * 0.95)].toFixed(1),
        p99_ms: gaps[Math.floor(gaps.length * 0.99)].toFixed(1),
        worst_ms: gaps.at(-1).toFixed(1),
        above25ms: stalls.length,
        above50ms: gaps.filter((dt) => dt > 50).length,
        worstStalls: stalls.sort((a, b) => b.gap_ms - a.gap_ms).slice(0, 8),
        frames: gaps.length,
        ...(name === 'Meia-lua' && { shaderFrames: window.silkFrames - initial }),
      }
    }, section)
    console.log(width, section, stats)
  }
  await page.close()
}
