import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { useWorkoutDraft } from '@/features/workout/draftStore'
import type { Routine, RoutineRequest } from '@/lib/api/types'
import { exercises, loggedIn } from '@/test/fixtures'
import { renderRoute } from '@/test/render'
import { server } from '@/test/server'

const [bench, squat] = exercises

const upper: Routine = {
  id: 1,
  name: '상체 A',
  exercises: [
    {
      exercise: bench,
      sets: [
        { setNo: 1, weightKg: 60, reps: 10 },
        { setNo: 2, weightKg: null, reps: 8 },
      ],
    },
  ],
}

const lower: Routine = {
  id: 2,
  name: '하체',
  exercises: [{ exercise: squat, sets: [{ setNo: 1, weightKg: 100, reps: 5 }] }],
}

const routineList = http.get('/api/routines', () => HttpResponse.json([upper, lower]))

describe('루틴으로 기록 시작', () => {
  it('목록에서 시작하면 종목과 세트가 채워지고, 미지정 무게는 빈칸이다', async () => {
    const user = userEvent.setup()
    server.use(...loggedIn('LB'), routineList)
    const { router } = renderRoute('/routines')

    const start = await screen.findByRole('button', { name: '상체 A 루틴으로 기록 시작' })
    await waitFor(() => expect(start).toBeEnabled())
    await user.click(start)

    expect(router.state.location.pathname).toBe('/workouts/new')
    expect(await screen.findByLabelText('벤치프레스 1세트 무게')).toHaveValue(132.3)
    expect(screen.getByLabelText('벤치프레스 1세트 횟수')).toHaveValue(10)
    expect(screen.getByLabelText('벤치프레스 2세트 무게')).toHaveValue(null)
    expect(screen.getByLabelText('벤치프레스 2세트 횟수')).toHaveValue(8)
  })

  it('작성 중인 기록이 있으면 덮어쓰지 않고 뒤에 추가한다', async () => {
    const user = userEvent.setup()
    server.use(...loggedIn(), routineList)
    useWorkoutDraft.setState({
      draft: {
        performedAt: '2026-12-20',
        memo: '작성 중',
        durationMin: '',
        exercises: [{ exercise: bench, sets: [{ weight: 70, reps: 5 }] }],
      },
    })
    renderRoute('/routines')

    const start = await screen.findByRole('button', { name: '하체 루틴으로 기록 시작' })
    await waitFor(() => expect(start).toBeEnabled())
    await user.click(start)

    expect(await screen.findByLabelText('벤치프레스 1세트 무게')).toHaveValue(70)
    expect(screen.getByLabelText('스쿼트 1세트 무게')).toHaveValue(100)
    expect(screen.getByLabelText('메모')).toHaveValue('작성 중')
    expect(screen.getByText('작성 중인 기록에 추가했습니다.')).toBeInTheDocument()
  })

  it('기록 화면에서 루틴을 불러와 추가한다', async () => {
    const user = userEvent.setup()
    server.use(...loggedIn(), routineList)
    renderRoute('/workouts/new')

    const open = await screen.findByRole('button', { name: '루틴 불러오기' })
    await waitFor(() => expect(open).toBeEnabled())
    await user.click(open)
    const dialog = await screen.findByRole('dialog', { name: '루틴 불러오기' })
    await user.click(await within(dialog).findByRole('button', { name: /하체/ }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByLabelText('스쿼트 1세트 무게')).toHaveValue(100)
  })
})

describe('루틴 저장', () => {
  it('작성 중인 기록을 루틴으로 저장하고, 이름이 겹치면 필드 에러를 보여준다', async () => {
    const user = userEvent.setup()
    const bodies: RoutineRequest[] = []
    server.use(
      ...loggedIn(),
      http.post('/api/routines', async ({ request }) => {
        const body = (await request.json()) as RoutineRequest
        bodies.push(body)
        return body.name === '하체'
          ? HttpResponse.json({ code: 'DUPLICATE_ROUTINE', message: '같은 이름의 루틴이 이미 있습니다.' }, { status: 409 })
          : HttpResponse.json({ ...upper, name: body.name }, { status: 201 })
      }),
    )
    useWorkoutDraft.setState({
      draft: {
        performedAt: '2026-12-20',
        memo: '',
        durationMin: '',
        exercises: [{ exercise: bench, sets: [{ weight: 60, reps: 10, done: true }] }],
      },
    })
    renderRoute('/workouts/new')

    await user.click(await screen.findByRole('button', { name: '루틴으로 저장' }))
    const dialog = await screen.findByRole('dialog', { name: '루틴으로 저장' })
    await user.type(within(dialog).getByLabelText('루틴 이름'), '하체')
    await user.click(within(dialog).getByRole('button', { name: '저장' }))
    expect(await within(dialog).findByText('같은 이름의 루틴이 이미 있습니다.')).toBeInTheDocument()

    await user.clear(within(dialog).getByLabelText('루틴 이름'))
    await user.type(within(dialog).getByLabelText('루틴 이름'), '가슴')
    await user.click(within(dialog).getByRole('button', { name: '저장' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(bodies.at(-1)).toEqual({ name: '가슴', exercises: [{ exerciseId: 1, sets: [{ weightKg: 60, reps: 10 }] }] })
    // 작성 중이던 기록은 그대로
    expect(screen.getByLabelText('벤치프레스 1세트 무게')).toHaveValue(60)
  })

  it('새 루틴은 무게 없이 저장할 수 있고 완료 체크는 표시하지 않는다', async () => {
    const user = userEvent.setup()
    let body: RoutineRequest | undefined
    server.use(
      ...loggedIn(),
      routineList,
      http.post('/api/routines', async ({ request }) => {
        body = (await request.json()) as RoutineRequest
        return HttpResponse.json(upper, { status: 201 })
      }),
    )
    const { router } = renderRoute('/routines/new')

    await user.type(await screen.findByLabelText('루틴 이름'), '스쿼트 데이')
    await user.click(screen.getByRole('button', { name: '+ 종목 추가' }))
    const dialog = await screen.findByRole('dialog', { name: '종목 선택' })
    await user.click(await within(dialog).findByRole('button', { name: /스쿼트/ }))
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    await user.type(screen.getByLabelText('스쿼트 1세트 횟수'), '5')
    await user.click(screen.getByRole('button', { name: '루틴 저장' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/routines'))
    expect(body).toEqual({ name: '스쿼트 데이', exercises: [{ exerciseId: 10, sets: [{ reps: 5 }] }] })
  })

  it('기존 루틴을 불러와 수정한다', async () => {
    const user = userEvent.setup()
    let body: RoutineRequest | undefined
    server.use(
      ...loggedIn(),
      routineList,
      http.get('/api/routines/1', () => HttpResponse.json(upper)),
      http.put('/api/routines/1', async ({ request }) => {
        body = (await request.json()) as RoutineRequest
        return HttpResponse.json(upper)
      }),
    )
    renderRoute('/routines/1')

    expect(await screen.findByLabelText('루틴 이름')).toHaveValue('상체 A')
    await user.type(screen.getByLabelText('벤치프레스 2세트 무게'), '62.5')
    await user.click(screen.getByRole('button', { name: '루틴 저장' }))

    await waitFor(() => expect(body?.exercises[0].sets[1]).toEqual({ weightKg: 62.5, reps: 8 }))
  })
})

it('루틴을 확인 후 삭제한다', async () => {
  const user = userEvent.setup()
  let routines = [upper, lower]
  server.use(
    ...loggedIn(),
    http.get('/api/routines', () => HttpResponse.json(routines)),
    http.delete('/api/routines/1', () => {
      routines = [lower]
      return new HttpResponse(null, { status: 204 })
    }),
  )
  renderRoute('/routines')

  await user.click(await screen.findByRole('button', { name: '상체 A 루틴 삭제' }))
  await user.click(screen.getByRole('button', { name: '삭제' }))

  await waitFor(() => expect(screen.queryByText('상체 A')).not.toBeInTheDocument())
  expect(screen.getByText('하체')).toBeInTheDocument()
})
