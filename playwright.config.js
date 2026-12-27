import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

const executablePath =
  process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)
const baseURL = 'http://127.0.0.1:4173'
export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  workers: 3,
  use: {
    baseURL,
    launchOptions: { executablePath, args: ['--enable-gpu'] },
    screenshot: 'only-on-failure',
    reducedMotion: 'reduce',
    locale: 'pt-BR',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'celular', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command:
      'npm run build && npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',
    url: baseURL,
  },
})
