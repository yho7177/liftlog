import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { WorkoutRequest } from '@/lib/api/types'
import { loggedIn } from '@/test/fixtures'
import { renderRoute } from '@/test/render'
import { server } from '@/test/server'
import { useWorkoutDraft } from './draftStore'

async function addExercise(user: ReturnType<typeof userEvent.setup>, name: string) {
  await user.click(screen.getByRole('button', { name: '+ 종목 추가' }))
  const dialog = await screen.findByRole('dialog', { name: '종목 선택' })
  await user.click(await within(dialog).findByRole('button', { name: new RegExp(name) }))
}

describe('운동 기록 폼', () => {
  it('종목과 세트를 입력해 저장하면 kg 단위로 요청하고 목록으로 이동한다', async () => {
    const user = userEvent.setup()
    let body: WorkoutRequest | undefined
    server.use(
      ...loggedIn(),
      http.post('/api/workouts', async ({ request }) => {
        body = (await request.json()) as WorkoutRequest
        return HttpResponse.json({ id: 1, newRecords: [] }, { status: 201 })
      }),
      http.get('/api/workouts', () => HttpResponse.json({ items: [], nextCursor: null })),
    )
    const { router } = renderRoute('/workouts/new')
    await screen.findByRole('heading', { name: '운동 기록' })

    await addExercise(user, '벤치프레스')
    await user.type(screen.getByLabelText('벤치프레스 1세트 무게'), '60')
    await user.type(screen.getByLabelText('벤치프레스 1세트 횟수'), '10')
    await user.click(screen.getByRole('button', { name: '+ 세트 추가' }))

    // 직전 세트 값 복사
    expect(screen.getByLabelText('벤치프레스 2세트 무게')).toHaveValue(60)
    await user.clear(screen.getByLabelText('벤치프레스 2세트 횟수'))
    await user.type(screen.getByLabelText('벤치프레스 2세트 횟수'), '8')

    await user.click(screen.getByRole('button', { name: '기록 저장' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/workouts'))
    expect(body?.exercises).toEqual([{ exerciseId: 1, sets: [{ weightKg: 60, reps: 10 }, { weightKg: 60, reps: 8 }] }])
    expect(useWorkoutDraft.getState().draft).toBeNull()
  })

  it('lb 사용자의 입력은 kg으로 변환해 저장한다', async () => {
    const user = userEvent.setup()
    let body: WorkoutRequest | undefined
    server.use(
      ...loggedIn('LB'),
      http.post('/api/workouts', async ({ request }) => {
        body = (await request.json()) as WorkoutRequest
        return HttpResponse.json({ id: 1, newRecords: [] }, { status: 201 })
      }),
      http.get('/api/workouts', () => HttpResponse.json({ items: [], nextCursor: null })),
    )
    renderRoute('/workouts/new')
    await screen.findByRole('heading', { name: '운동 기록' })

    await addExercise(user, '스쿼트')
    expect(await screen.findByText('무게(lb)')).toBeInTheDocument()
    await user.type(screen.getByLabelText('스쿼트 1세트 무게'), '225')
    await user.type(screen.getByLabelText('스쿼트 1세트 횟수'), '5')
    await user.click(screen.getByRole('button', { name: '기록 저장' }))

    await waitFor(() => expect(body?.exercises[0].sets[0]).toEqual({ weightKg: 102.06, reps: 5 }))
  })

  it('종목이 없거나 세트 값이 비어 있으면 저장하지 않고 에러를 보여준다', async () => {
    const user = userEvent.setup()
    server.use(...loggedIn())
    renderRoute('/workouts/new')
    await screen.findByRole('heading', { name: '운동 기록' })

    await user.click(screen.getByRole('button', { name: '기록 저장' }))
    expect(await screen.findByText('종목을 1개 이상 추가해 주세요.')).toBeInTheDocument()

    await addExercise(user, '데드리프트')
    await user.click(screen.getByRole('button', { name: '기록 저장' }))
    expect(await screen.findByText('무게를 입력해 주세요.')).toBeInTheDocument()
    expect(screen.getByText('횟수를 입력해 주세요.')).toBeInTheDocument()
  })

  it('작성 중인 기록은 화면을 다시 열어도 유지된다', async () => {
    const user = userEvent.setup()
    server.use(...loggedIn())
    const first = renderRoute('/workouts/new')
    await screen.findByRole('heading', { name: '운동 기록' })
    await addExercise(user, '벤치프레스')
    await user.type(screen.getByLabelText('벤치프레스 1세트 무게'), '70')
    first.unmount()

    renderRoute('/workouts/new')

    expect(await screen.findByLabelText('벤치프레스 1세트 무게')).toHaveValue(70)
  })
})

describe('저장 알림', () => {
  it('개인 최고기록을 갱신하면 종목과 증가량을 알린다', async () => {
    const user = userEvent.setup()
    server.use(
      ...loggedIn('LB'),
      http.post('/api/workouts', () =>
        HttpResponse.json(
          {
            id: 1,
            newRecords: [{ exerciseId: 1, exerciseName: '벤치프레스', weightKg: 100, previousBestKg: 95 }],
          },
          { status: 201 },
        ),
      ),
      http.get('/api/workouts', () => HttpResponse.json({ items: [], nextCursor: null })),
    )
    renderRoute('/workouts/new')

    await screen.findByRole('heading', { name: '운동 기록' })
    await addExercise(user, '벤치프레스')
    await screen.findByText('무게(lb)')
    await user.type(screen.getByLabelText('벤치프레스 1세트 무게'), '220')
    await user.type(screen.getByLabelText('벤치프레스 1세트 횟수'), '5')
    await user.click(screen.getByRole('button', { name: '기록 저장' }))

    const toast = await screen.findByText('개인 최고기록 갱신 · 벤치프레스')
    expect(toast.parentElement).toHaveTextContent('220.5lb (이전 대비 +11.1lb)')
  })

  it('신기록이 없으면 저장 완료만 알린다', async () => {
    const user = userEvent.setup()
    server.use(
      ...loggedIn(),
      http.post('/api/workouts', () => HttpResponse.json({ id: 1, newRecords: [] }, { status: 201 })),
      http.get('/api/workouts', () => HttpResponse.json({ items: [], nextCursor: null })),
    )
    renderRoute('/workouts/new')

    await screen.findByRole('heading', { name: '운동 기록' })
    await addExercise(user, '스쿼트')
    await user.type(screen.getByLabelText('스쿼트 1세트 무게'), '100')
    await user.type(screen.getByLabelText('스쿼트 1세트 횟수'), '5')
    await user.click(screen.getByRole('button', { name: '기록 저장' }))

    await waitFor(() => expect(screen.getByRole('heading', { name: '기록 목록' })).toBeInTheDocument())
    expect(await screen.findByText('기록을 저장했습니다.')).toBeInTheDocument()
  })
})

describe('세트 완료', () => {
  it('세트 완료를 체크하면 휴식 타이머가 시작되고 저장 요청에는 포함되지 않는다', async () => {
    const user = userEvent.setup()
    let body: WorkoutRequest | undefined
    server.use(
      ...loggedIn(),
      http.post('/api/workouts', async ({ request }) => {
        body = (await request.json()) as WorkoutRequest
        return HttpResponse.json({ id: 1, newRecords: [] }, { status: 201 })
      }),
      http.get('/api/workouts', () => HttpResponse.json({ items: [], nextCursor: null })),
    )
    renderRoute('/workouts/new')

    await screen.findByRole('heading', { name: '운동 기록' })
    await addExercise(user, '스쿼트')
    await user.type(screen.getByLabelText('스쿼트 1세트 무게'), '100')
    await user.type(screen.getByLabelText('스쿼트 1세트 횟수'), '5')
    await user.click(screen.getByLabelText('스쿼트 1세트 완료'))

    expect(await screen.findByRole('timer')).toHaveTextContent('1:30')

    await user.click(screen.getByRole('button', { name: '+ 세트 추가' }))
    expect(screen.getByLabelText('스쿼트 2세트 완료')).not.toBeChecked()

    await user.click(screen.getByRole('button', { name: '기록 저장' }))
    await waitFor(() => expect(body).toBeDefined())
    expect(body?.exercises[0].sets[0]).toEqual({ weightKg: 100, reps: 5 })
  })
})
