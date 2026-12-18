import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import type { Workout } from '@/lib/api/types'
import { loggedIn } from '@/test/fixtures'
import { renderRoute } from '@/test/render'
import { server } from '@/test/server'

const workout = (id: number, performedAt: string): Workout => ({
  id,
  performedAt,
  memo: null,
  durationMin: 60,
  totalVolumeKg: 1600,
  exercises: [
    { exercise: { id: 1, name: '벤치프레스', bodyPart: 'CHEST', custom: false }, sets: [{ setNo: 1, weightKg: 60, reps: 10 }] },
    { exercise: { id: 10, name: '스쿼트', bodyPart: 'LEGS', custom: false }, sets: [{ setNo: 1, weightKg: 100, reps: 5 }] },
    { exercise: { id: 4, name: '데드리프트', bodyPart: 'BACK', custom: false }, sets: [{ setNo: 1, weightKg: 100, reps: 5 }] },
  ],
})

describe('기록 목록', () => {
  it('커서로 다음 페이지를 이어서 불러온다', async () => {
    const user = userEvent.setup()
    server.use(
      ...loggedIn(),
      http.get('/api/workouts', ({ request }) => {
        const cursor = new URL(request.url).searchParams.get('cursor')
        return cursor === '2'
          ? HttpResponse.json({ items: [workout(1, '2026-12-16')], nextCursor: null })
          : HttpResponse.json({ items: [workout(3, '2026-12-18'), workout(2, '2026-12-17')], nextCursor: 2 })
      }),
    )
    renderRoute('/workouts')

    expect(await screen.findByText('12/18 (금)')).toBeInTheDocument()
    expect(screen.getAllByText('벤치프레스, 스쿼트 외 1')).toHaveLength(2)
    expect(screen.getAllByText('3세트 · 1,600kg · 60분')).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: '더 보기' }))

    expect(await screen.findByText('12/16 (수)')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '더 보기' })).not.toBeInTheDocument()
  })

  it('삭제하면 응답 전에 목록에서 바로 사라지고, 실패하면 되돌린다', async () => {
    const user = userEvent.setup()
    server.use(
      ...loggedIn(),
      http.get('/api/workouts', () => HttpResponse.json({ items: [workout(3, '2026-12-18')], nextCursor: null })),
      http.delete('/api/workouts/3', async () => {
        await delay(100)
        return HttpResponse.json({ code: 'INTERNAL_ERROR', message: '오류' }, { status: 500 })
      }),
    )
    renderRoute('/workouts')
    await screen.findByText('12/18 (금)')

    await user.click(screen.getByRole('button', { name: '2026-12-18 기록 삭제' }))
    const item = screen.getByRole('link', { name: '2026-12-18 기록' }).closest('li')!
    await user.click(within(item).getByRole('button', { name: '삭제' }))

    expect(screen.queryByText('12/18 (금)')).not.toBeInTheDocument()
    expect(await screen.findByRole('alert')).toHaveTextContent('삭제하지 못했습니다.')
    await waitFor(() => expect(screen.getByText('12/18 (금)')).toBeInTheDocument())
  })

  it('기록이 없으면 안내 문구를 보여준다', async () => {
    server.use(...loggedIn(), http.get('/api/workouts', () => HttpResponse.json({ items: [], nextCursor: null })))
    renderRoute('/workouts')

    expect(await screen.findByText('아직 기록이 없습니다. 첫 운동을 기록해 보세요.')).toBeInTheDocument()
  })
})
