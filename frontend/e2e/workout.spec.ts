import { addExercise, expect, fillSet, navigate, seoulDate, test } from './fixtures.ts'

test('기록 추가, 수정, 삭제가 목록에 반영된다', async ({ page, api: _api }) => {
  await page.goto('/workouts/new')
  await addExercise(page, '벤치프레스')
  await fillSet(page, '벤치프레스', 1, 60, 10)
  await page.getByRole('button', { name: '+ 세트 추가' }).click()
  await page.getByRole('button', { name: '기록 저장' }).click()

  const item = page.getByRole('listitem').filter({ hasText: '벤치프레스' })
  await expect(item).toContainText('2세트 · 1,200kg')

  await item.getByRole('link').click()
  await expect(page.getByLabel('벤치프레스 2세트 무게')).toHaveValue('60')
  await fillSet(page, '벤치프레스', 2, 70, 5)
  await page.getByRole('button', { name: '수정 저장' }).click()
  await expect(item).toContainText('2세트 · 950kg')

  await item.getByRole('button', { name: /기록 삭제/ }).click()
  await item.getByRole('button', { name: '삭제', exact: true }).click()
  await expect(item).toHaveCount(0)
  await page.reload()
  await expect(page.getByText('아직 기록이 없습니다.')).toBeVisible()
})

test('기록을 저장하면 대시보드 요약과 차트가 바뀐다', async ({ page, api: _api }) => {
  await page.goto('/')
  await expect(page.getByText('0회')).toBeVisible()

  await navigate(page, '기록하기')
  await addExercise(page, '스쿼트')
  await fillSet(page, '스쿼트', 1, 100, 5)
  await page.getByRole('button', { name: '기록 저장' }).click()
  await expect(page.getByRole('heading', { name: '기록 목록' })).toBeVisible()

  await navigate(page, '대시보드')
  await expect(page.getByText('1회', { exact: true })).toBeVisible()
  await expect(page.getByText('500kg', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('1일', { exact: true })).toBeVisible()
  await expect(page.getByRole('main')).toContainText('하체')
})

test('이전 최고 무게를 넘으면 개인 최고기록 알림을 보여준다', async ({ page, api }) => {
  await api.createWorkout(seoulDate(-3), '벤치프레스', 60, 5)

  await page.goto('/workouts/new')
  await addExercise(page, '벤치프레스')
  await fillSet(page, '벤치프레스', 1, 65, 5)
  await page.getByRole('button', { name: '기록 저장' }).click()

  const toast = page.getByRole('status').filter({ hasText: '개인 최고기록 갱신 · 벤치프레스' })
  await expect(toast).toContainText('65kg (이전 대비 +5kg)')
})
