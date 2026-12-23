import { expect, navigate, newAccount, test } from './fixtures.ts'

test('가입, 새로고침 후 세션 유지, 로그아웃, 재로그인', async ({ page }) => {
  const account = newAccount()
  await page.goto('/')
  await expect(page).toHaveURL('/login')

  await page.getByRole('link', { name: '회원가입' }).click()
  await page.getByLabel('이메일').fill(account.email)
  await page.getByLabel('비밀번호').fill(account.password)
  await page.getByLabel('닉네임').fill(account.nickname)
  await page.getByRole('button', { name: '가입하기' }).click()
  await expect(page.getByRole('heading', { name: '대시보드' })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { name: '대시보드' })).toBeVisible()

  await navigate(page, '설정')
  await page.getByRole('button', { name: '로그아웃' }).click()
  await expect(page).toHaveURL('/login')

  // 로그아웃 후에는 보호된 화면에 접근할 수 없고, 로그인하면 원래 화면으로 돌아간다
  await page.goto('/workouts')
  await expect(page).toHaveURL('/login')
  await page.getByLabel('이메일').fill(account.email)
  await page.getByLabel('비밀번호').fill('wrong-password')
  await page.getByRole('button', { name: '로그인', exact: true }).click()
  await expect(page.getByRole('alert')).toHaveText('이메일 또는 비밀번호가 올바르지 않습니다.')

  await page.getByLabel('비밀번호').fill(account.password)
  await page.getByRole('button', { name: '로그인', exact: true }).click()
  await expect(page.getByRole('heading', { name: '기록 목록' })).toBeVisible()
})

test('데모 계정 버튼으로 바로 로그인한다', async ({ page, request }) => {
  // 새 DB에는 데모 계정이 없으므로 먼저 만든다 (이미 있으면 409)
  const response = await request.post('/api/auth/signup', {
    data: { email: 'demo@healthlog.dev', password: 'healthlog-demo', nickname: '데모' },
  })
  expect([201, 409]).toContain(response.status())

  await page.goto('/login')
  await page.getByRole('button', { name: '데모 계정으로 둘러보기' }).click()
  await expect(page.getByRole('heading', { name: '대시보드' })).toBeVisible()
})
