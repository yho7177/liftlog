import { addExercise, expect, fillSet, navigate, test } from './fixtures.ts'

test('작성한 기록을 루틴으로 저장하고, 그 루틴으로 새 기록을 남긴다', async ({ page, api: _api }) => {
  await page.goto('/workouts/new')
  await addExercise(page, '스쿼트')
  await fillSet(page, '스쿼트', 1, 100, 5)
  await addExercise(page, '레그 프레스')
  await fillSet(page, '레그 프레스', 1, 150, 10)

  await page.getByRole('button', { name: '루틴으로 저장' }).click()
  const dialog = page.getByRole('dialog', { name: '루틴으로 저장' })
  await dialog.getByLabel('루틴 이름').fill('하체')
  await dialog.getByRole('button', { name: '저장' }).click()
  await expect(dialog).toHaveCount(0)
  await page.getByRole('button', { name: '새로 작성' }).click()
  await expect(page.getByLabel('스쿼트 1세트 무게')).toHaveCount(0)

  await navigate(page, '루틴')
  await expect(page.getByText('스쿼트 1세트, 레그 프레스 1세트')).toBeVisible()
  await page.getByRole('button', { name: '하체 루틴으로 기록 시작' }).click()

  await expect(page.getByLabel('레그 프레스 1세트 무게')).toHaveValue('150')
  await page.getByRole('button', { name: '기록 저장' }).click()
  await expect(page.getByRole('listitem').filter({ hasText: '스쿼트, 레그 프레스' })).toContainText('2세트 · 2,000kg')
})
