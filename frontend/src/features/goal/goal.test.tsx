import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import type { ExerciseGoalProgress, GoalOverview, User } from '@/lib/api/types'
import { exercises, loggedIn } from '@/test/fixtures'
import { renderRoute } from '@/test/render'
import { server } from '@/test/server'
import { achievementPercent } from './goalForm'

const benchGoal: ExerciseGoalProgress = {
  exerciseId: 1,
  exerciseName: '벤치프레스',
  targetWeightKg: 100,
  bestWeightKg: 85,
  achievedAt: null,
}

/** 요청에 따라 상태가 바뀌는 목표 API */
function setup(path: string, initial: Partial<GoalOverview> = {}, unit: User['unit'] = 'KG') {
  const state: GoalOverview = { weekly: null, exercises: [], ...initial }
  server.use(
    ...loggedIn(unit),
    http.get('/api/goals', () => HttpResponse.json(state)),
    http.put('/api/goals/weekly', async ({ request }) => {
      const { targetCount } = (await request.json()) as { targetCount: number }
      state.weekly = { targetCount, currentCount: 2, weekStart: '2026-12-21' }
      return new HttpResponse(null, { status: 204 })
    }),
    http.delete('/api/goals/weekly', () => {
      state.weekly = null
      return new HttpResponse(null, { status: 204 })
    }),
    http.put('/api/goals/exercises/:id', async ({ params, request }) => {
      const { targetWeightKg } = (await request.json()) as { targetWeightKg: number }
      const exerciseId = Number(params.id)
      const previous = state.exercises.find((goal) => goal.exerciseId === exerciseId)
      const exerciseName = exercises.find((e) => e.id === exerciseId)!.name
      state.exercises = [
        ...state.exercises.filter((goal) => goal.exerciseId !== exerciseId),
        { exerciseId, exerciseName, bestWeightKg: null, achievedAt: null, ...previous, targetWeightKg },
      ]
      return new HttpResponse(null, { status: 204 })
    }),
    http.delete('/api/goals/exercises/:id', ({ params }) => {
      state.exercises = state.exercises.filter((goal) => goal.exerciseId !== Number(params.id))
      return new HttpResponse(null, { status: 204 })
    }),
    http.get('/api/stats/*', () => HttpResponse.json(null, { status: 500 })),
  )
  renderRoute(path)
  return state
}

describe('달성률', () => {
  it('내림해서 계산하고 100%를 넘지 않는다', () => {
    expect(achievementPercent(99.9, 100)).toBe(99)
    expect(achievementPercent(5, 4)).toBe(100)
    expect(achievementPercent(0, 4)).toBe(0)
  })
})

describe('대시보드 목표 카드', () => {
  it('주간 횟수와 종목 목표의 달성률을 보여준다', async () => {
    setup('/', {
      weekly: { targetCount: 4, currentCount: 3, weekStart: '2026-12-21' },
      exercises: [
        benchGoal,
        { exerciseId: 10, exerciseName: '스쿼트', targetWeightKg: 120, bestWeightKg: 125, achievedAt: '2026-12-15' },
      ],
    })

    const card = await screen.findByRole('region', { name: '목표' })
    expect(await within(card).findByRole('progressbar', { name: '이번 주 운동 달성률' })).toHaveAttribute('aria-valuenow', '75')
    expect(within(card).getByText('1회 남음')).toBeInTheDocument()
    expect(within(card).getByRole('progressbar', { name: '벤치프레스 달성률' })).toHaveAttribute('aria-valuenow', '85')
    expect(within(card).getByText('15kg 남음')).toBeInTheDocument()
    expect(within(card).getByText('12/15 (화) 처음 달성')).toBeInTheDocument()
    expect(within(card).getByText('✓ 달성')).toBeInTheDocument()
  })

  it('목표가 없으면 설정 화면으로 안내한다', async () => {
    setup('/')
    expect(await screen.findByText(/목표 중량을 정하면/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '목표 설정' })).toHaveAttribute('href', '/goals')
  })
})

describe('목표 설정', () => {
  it('주간 목표를 정하고 해제한다', async () => {
    const state = setup('/goals')

    await userEvent.selectOptions(await screen.findByLabelText('주간 목표 횟수'), '5')
    await userEvent.click(screen.getByRole('button', { name: '설정' }))
    expect(await screen.findByText('2 / 5회')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: '목표 해제' }))
    await waitFor(() => expect(screen.queryByText('2 / 5회')).not.toBeInTheDocument())
    expect(state.weekly).toBeNull()
  })

  it('종목을 골라 입력한 목표를 kg으로 저장한다', async () => {
    const state = setup('/goals', {}, 'LB')

    await userEvent.click(await screen.findByRole('button', { name: '+ 종목 목표' }))
    await userEvent.click(await screen.findByRole('button', { name: /스쿼트/ }))
    const dialog = screen.getByRole('dialog', { name: '스쿼트 목표' })
    await userEvent.click(within(dialog).getByRole('button', { name: '저장' }))
    expect(await within(dialog).findByText('목표 무게를 입력해 주세요.')).toBeInTheDocument()

    await userEvent.type(within(dialog).getByLabelText('목표 무게 (lb)'), '220')
    await userEvent.click(within(dialog).getByRole('button', { name: '저장' }))

    expect(await screen.findByText('0lb / 220lb')).toBeInTheDocument()
    expect(state.exercises[0].targetWeightKg).toBe(99.79)
  })

  it('종목 목표를 수정하고 삭제한다', async () => {
    setup('/goals', { exercises: [benchGoal] })

    await userEvent.click(await screen.findByRole('button', { name: '벤치프레스 목표 수정' }))
    const input = screen.getByLabelText('목표 무게 (kg)')
    expect(input).toHaveValue(100)
    await userEvent.clear(input)
    await userEvent.type(input, '90')
    await userEvent.click(screen.getByRole('button', { name: '저장' }))
    expect(await screen.findByText('85kg / 90kg')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: '벤치프레스 목표 삭제' }))
    expect(await screen.findByText('아직 정한 종목 목표가 없습니다.')).toBeInTheDocument()
  })
})
