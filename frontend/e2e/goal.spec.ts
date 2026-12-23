import { expect, seoulDate, test } from './fixtures.ts'

test('목표를 정하면 대시보드에 달성률이 표시된다', async ({ page, api }) => {
  await api.createWorkout(seoulDate(), '벤치프레스', 80, 5)

  await page.goto('/')
  await page.getByRole('link', { name: '목표 설정' }).click()
  await page.getByLabel('주간 목표 횟수').selectOption('4')
  await page.getByRole('button', { name: '설정', exact: true }).click()
  await expect(page.getByText('1 / 4회')).toBeVisible()

  await page.getByRole('button', { name: '+ 종목 목표' }).click()
  await page.getByLabel('종목 검색').fill('벤치프레스')
  await page.getByRole('button', { name: /^벤치프레스/ }).click()
  await page.getByLabel('목표 무게 (kg)').fill('100')
  await page.getByRole('button', { name: '저장', exact: true }).click()
  await expect(page.getByText('80kg / 100kg')).toBeVisible()

  await page.getByRole('main').getByRole('link', { name: '대시보드' }).click()
  await expect(page.getByRole('progressbar', { name: '이번 주 운동 달성률' })).toHaveAttribute('aria-valuenow', '25')
  await expect(page.getByRole('progressbar', { name: '벤치프레스 달성률' })).toHaveAttribute('aria-valuenow', '80')
})
