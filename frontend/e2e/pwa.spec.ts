import { expect, test } from './fixtures.ts'

test('설치에 필요한 매니페스트와 아이콘을 제공한다', async ({ page }) => {
  await page.goto('/login')
  const href = await page.locator('link[rel="manifest"]').getAttribute('href')
  const manifest = (await (await page.request.get(href!)).json()) as {
    display: string
    icons: { src: string }[]
  }
  expect(manifest.display).toBe('standalone')
  for (const icon of manifest.icons) {
    const response = await page.request.get(icon.src)
    expect(response.headers()['content-type']).toBe('image/png')
  }
})

test('오프라인에서도 앱이 열리고, 연결되면 보던 화면으로 돌아온다', async ({ page, context, api: _api }) => {
  await page.goto('/workouts')
  await expect(page.getByRole('heading', { name: '기록 목록' })).toBeVisible()
  await page.evaluate(() => navigator.serviceWorker.ready)

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { name: '서버에 연결할 수 없습니다' })).toBeVisible()

  await context.setOffline(false)
  await expect(page.getByRole('heading', { name: '기록 목록' })).toBeVisible()
})
