import { expect, test } from '@playwright/test'

test('shows every section without errors or sideways scrolling', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    const isDriverNotice = message.text().includes('GL Driver Message')
    if (['error', 'warning'].includes(message.type()) && !isDriverNotice) problems.push(message.text())
  })
  await page.goto('')
  for (const heading of [
    '把生意蓋起來',
    '從被看見，到願意買單',
    '廣告與社群，一個團隊顧到',
    '每一步，你都知道在做什麼',
    '成效看這四件事',
    '網站，從地基開始蓋',
    '餐飲系統，章魚小二',
    '合作前常見的問題',
    '聊聊你的下一步',
  ])
    await expect(page.getByRole('heading', { name: heading })).toBeAttached()
  await page.waitForTimeout(3000)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  expect(overflow).toBe(0)
  expect(problems).toEqual([])
})

test('explains the service the visitor picks', async ({ page }) => {
  await page.goto('#ads')
  await page.getByRole('button', { name: 'YouTube' }).click()
  await expect(page.getByRole('button', { name: 'YouTube' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('heading', { name: 'YouTube' })).toBeVisible()
})

test('follows the visitor through the navigation', async ({ page }) => {
  await page.goto('')
  const menu = page.getByRole('button', { name: '選單' })
  const link = page.getByRole('navigation', { name: '主選單' }).getByRole('link', { name: '合作流程' })
  if (await menu.isVisible()) await menu.click()
  await link.click()
  await expect(page.getByRole('heading', { name: '每一步，你都知道在做什麼' })).toBeInViewport()
  if (await menu.isVisible()) await menu.click()
  await expect(link).toHaveAttribute('aria-current', 'location')
})

test('places a block on the island and takes it back', async ({ page, isMobile }) => {
  test.skip(isMobile, 'uses a fixed desktop viewport to aim at the ground')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('')
  const ground = { x: 900, y: 330 }
  await expect(async () => {
    await page.mouse.click(ground.x, ground.y)
    await expect(page.getByText('已經放了 1 塊')).toBeVisible({ timeout: 500 })
  }).toPass()
  await page.waitForTimeout(500)
  await page.mouse.click(ground.x, ground.y)
  await expect(page.getByText('點一下島上的地面')).toBeVisible()
})

test('keeps still for visitors who prefer reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('')
  await expect(page.getByRole('button', { name: '播放動畫' })).toBeVisible()
})

test('shows the company tax ID in the footer', async ({ page }) => {
  await page.goto('')
  await expect(page.getByRole('contentinfo')).toContainText('62257899')
})

test('links to the restaurant system by its current name', async ({ page }) => {
  await page.goto('#pos')
  const link = page.getByRole('link', { name: '認識章魚小二' })
  await expect(link).toHaveAttribute('href', 'https://alanwei0502.github.io/takotable/')
  await expect(page.locator('body')).not.toContainText('Point Pro')
})

test('serves the browser tab and home screen icons', async ({ page, request }) => {
  await page.goto('')
  for (const rel of ['icon', 'apple-touch-icon']) {
    const href = await page.locator(`link[rel="${rel}"]`).getAttribute('href')
    const response = await request.get(new URL(href!, page.url()).href)
    expect(response.ok(), rel).toBe(true)
  }
})

test('admits that the form is not connected yet', async ({ page }) => {
  await page.goto('#contact')
  await expect(page.getByText('目前還不能送出資料')).toBeVisible()
  await page.getByLabel('怎麼稱呼').fill('測試')
  await page.getByLabel('電話或信箱').fill('test@example.com')
  await page.getByRole('button', { name: '送出' }).click()
  await expect(page.getByText('資料沒有送出')).toBeVisible()
})
