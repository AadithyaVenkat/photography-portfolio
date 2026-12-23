import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4177'

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    channel: 'chrome',
    reducedMotion: 'reduce',
  },
  webServer: {
    command: `npm run dev -- --host 127.0.0.1 --port ${new URL(baseURL).port} --strictPort`,
    url: baseURL,
  },
})
