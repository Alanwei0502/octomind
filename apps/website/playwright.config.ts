import { defineConfig, devices } from '@playwright/test'

const PORT = 3100
const SITE_URL = `http://localhost:${PORT}${process.env.BASE_PATH ?? ''}/`

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  forbidOnly: Boolean(process.env.CI),
  workers: 1,
  use: {
    baseURL: SITE_URL,
    launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1000, height: 620 } } },
    { name: 'phone', use: { ...devices['Pixel 7'], deviceScaleFactor: 1 } },
  ],
  webServer: {
    command: 'npm run start',
    env: { PORT: String(PORT) },
    url: SITE_URL,
    reuseExistingServer: !process.env.CI,
  },
})
