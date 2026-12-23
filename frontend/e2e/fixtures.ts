import { randomUUID } from 'node:crypto'
import { type APIRequestContext, expect, type Page, test as base } from '@playwright/test'

export { expect }

export interface Account {
  email: string
  password: string
  nickname: string
}

export const newAccount = (): Account => ({
  email: `e2e-${randomUUID()}@example.com`,
  password: 'password123',
  nickname: 'E2E',
})

/** 한국 시간 기준 YYYY-MM-DD. offset은 오늘로부터의 일수. */
export function seoulDate(offset = 0): string {
  return new Date(Date.now() + offset * 86_400_000).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })
}

/** 화면을 거치지 않고 사전 데이터를 만드는 API 클라이언트 */
export class Api {
  private readonly request: APIRequestContext
  private readonly headers: Record<string, string>

  constructor(request: APIRequestContext, accessToken: string) {
    this.request = request
    this.headers = { Authorization: `Bearer ${accessToken}` }
  }

  async createWorkout(performedAt: string, exerciseName: string, weightKg: number, reps: number) {
    const search = await this.request.get('/api/exercises', { headers: this.headers, params: { q: exerciseName } })
    const found = (await search.json()) as { id: number; name: string }[]
    const exerciseId = found.find((e) => e.name === exerciseName)!.id
    const response = await this.request.post('/api/workouts', {
      headers: this.headers,
      data: { performedAt, exercises: [{ exerciseId, sets: [{ weightKg, reps }] }] },
    })
    expect(response.status()).toBe(201)
  }
}

/** 테스트마다 새 계정으로 로그인된 상태에서 시작해 병렬 실행과 재실행에도 데이터가 섞이지 않는다. */
export const test = base.extend<{ api: Api }>({
  // page와 쿠키를 공유하는 요청으로 가입해 Refresh 쿠키가 브라우저에 저장된다
  api: async ({ page }, provide) => {
    const response = await page.request.post('/api/auth/signup', { data: newAccount() })
    expect(response.status()).toBe(201)
    const { accessToken } = (await response.json()) as { accessToken: string }
    await provide(new Api(page.request, accessToken))
  },
})

export async function addExercise(page: Page, name: string) {
  await page.getByRole('button', { name: '+ 종목 추가' }).click()
  const dialog = page.getByRole('dialog', { name: '종목 선택' })
  await dialog.getByLabel('종목 검색').fill(name)
  await dialog.getByRole('button', { name: new RegExp(`^${name}`) }).click()
}

export async function fillSet(page: Page, exercise: string, setNo: number, weight: number, reps: number) {
  await page.getByLabel(`${exercise} ${setNo}세트 무게`).fill(String(weight))
  await page.getByLabel(`${exercise} ${setNo}세트 횟수`).fill(String(reps))
}

/** 데스크톱 사이드바와 모바일 탭바 중 화면에 보이는 메뉴로 이동한다. */
export async function navigate(page: Page, label: string) {
  await page.getByRole('navigation').getByRole('link', { name: label, exact: true }).click()
}
