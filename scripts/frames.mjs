// Execute com a prévia do build em http://127.0.0.1:4173.
import { chromium } from 'playwright'

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: [process.env.SOFTWARE ? '--disable-gpu' : '--enable-gpu'],
})
try {
  const session = await browser.newBrowserCDPSession()
  const { gpu } = await session.send('SystemInfo.getInfo')
  console.log(browser.version(), gpu.devices[0].deviceString, gpu.featureStatus.gpu_compositing)
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 700,
      hasTouch: width < 700,
    })
    await page.addInitScript(() => {
      window.silkFrames = 0
      const draw = WebGL2RenderingContext.prototype.drawArrays
      WebGL2RenderingContext.prototype.drawArrays = function (...args) {
        if (this.canvas.matches('.hero-silk')) window.silkFrames++
        return draw.apply(this, args)
      }
    })
    await page.goto(process.argv[2] || 'http://127.0.0.1:4173')
    await page.evaluate(() => document.fonts.ready)
    for (const section of ['Capa', 'Meia-lua', '360°']) {
      if (section === 'Meia-lua') {
        await page.click('#toggle-wheel')
        await page.locator('.flacon img').evaluateAll((imgs) => Promise.all(imgs.map((i) => i.decode())))
      }
      if (section === '360°') {
        await page.click('.story-action [data-product]')
        await page.click('.view-toggle')
        await page.waitForSelector('dialog canvas')
      }
      await page.waitForTimeout(800)
      const stats = await page.evaluate(async (name) => {
        const section = document.querySelector('#composicoes')
        const range = document.querySelector('.rotate input')
        const top =
          name === 'Meia-lua' ? section.offsetTop - document.querySelector('.masthead').offsetHeight : 0
        const distance =
          name === 'Meia-lua'
            ? section.offsetHeight - document.querySelector('.story').offsetHeight
            : document.querySelector('.hero').offsetHeight * 0.82
        const times = []
        const initial = window.silkFrames
        const duration = name === 'Meia-lua' ? 8000 : 4000
        await new Promise((resolve) => {
          function tick(time) {
            times.push(time)
            const progress = Math.min(1, (time - times[0]) / duration)
            const t = 0.5 - 0.5 * Math.cos(progress * 2 * Math.PI)
            if (range) {
              range.value = Math.round(t * 360)
              range.dispatchEvent(new Event('input'))
            } else scrollTo({ top: top + t * distance, behavior: 'instant' })
            if (progress < 1) requestAnimationFrame(tick)
            else resolve()
          }
          requestAnimationFrame(tick)
        })
        const gaps = times
          .slice(1)
          .map((v, i) => v - times[i])
          .sort((a, b) => a - b)
        return {
          fps: ((1000 * gaps.length) / (times.at(-1) - times[0])).toFixed(1),
          p95_ms: gaps[Math.floor(gaps.length * 0.95)].toFixed(1),
          worst_ms: gaps.at(-1).toFixed(1),
          above25ms: gaps.filter((dt) => dt > 25).length,
          frames: gaps.length,
          ...(name === 'Capa' && { shaderFrames: window.silkFrames - initial }),
          ...(name === 'Meia-lua' && { lightweight: section.classList.contains('lightweight') }),
        }
      }, section)
      console.log(width, section, stats)
    }
    await page.close()
  }
} finally {
  await browser.close()
}
