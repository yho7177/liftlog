import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import type { BodyPartShare, HeatmapDay, StatsSummary, VolumePoint } from '@/lib/api/types'
import { loggedIn } from '@/test/fixtures'
import { renderRoute } from '@/test/render'
import { server } from '@/test/server'

const summary: StatsSummary = {
  workoutCount: 12,
  totalVolumeKg: 48250,
  streakDays: 3,
  latestPr: { exerciseId: 1, exerciseName: '벤치프레스', weightKg: 100, achievedAt: '2026-12-15' },
}

const bodyParts: BodyPartShare[] = [
  { bodyPart: 'CHEST', volumeKg: 6000, ratio: 0.6 },
  { bodyPart: 'LEGS', volumeKg: 4000, ratio: 0.4 },
]

function statsHandlers(volumeRequests: URLSearchParams[] = []) {
  const year = new Date().getFullYear()
  const heatmap: HeatmapDay[] = [
    { date: `${year}-01-05`, volumeKg: 1000 },
    { date: `${year}-01-06`, volumeKg: 200 },
  ]
  return [
    http.get('/api/stats/summary', () => HttpResponse.json(summary)),
    http.get('/api/stats/volume', ({ request }) => {
      const params = new URL(request.url).searchParams
      volumeRequests.push(params)
      const points: VolumePoint[] = [
        { periodStart: params.get('from')!, volumeKg: 0 },
        { periodStart: '2026-12-14', volumeKg: 5000 },
      ]
      return HttpResponse.json(points)
    }),
    http.get('/api/stats/body-parts', () => HttpResponse.json(bodyParts)),
    http.get('/api/stats/heatmap', () => HttpResponse.json(heatmap)),
  ]
}

describe('대시보드', () => {
  it('요약 지표를 사용자 단위로 표시한다', async () => {
    server.use(...loggedIn('LB'), ...statsHandlers())
    renderRoute('/')

    expect(await screen.findByText('12회')).toBeInTheDocument()
    expect(await screen.findByText('106,372.9lb')).toBeInTheDocument()
    expect(screen.getByText('3일')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /벤치프레스/ })).toHaveAttribute('href', '/exercises/1')
  })

  it('부위별 비중을 범례와 표로 제공한다', async () => {
    server.use(...loggedIn(), ...statsHandlers())
    renderRoute('/')

    const legend = await screen.findByRole('list', { name: '부위별 비중 범례' })
    expect(within(legend).getByText('가슴')).toBeInTheDocument()
    expect(within(legend).getByText('60%')).toBeInTheDocument()
    expect(screen.getByRole('table', { name: '부위별 비중' })).toHaveTextContent('4,000kg')
  })

  it('집계 단위를 바꾸면 월간 볼륨을 조회한다', async () => {
    const requests: URLSearchParams[] = []
    server.use(...loggedIn(), ...statsHandlers(requests))
    renderRoute('/')

    await screen.findByRole('table', { name: '볼륨 추이' })
    expect(requests.at(-1)?.get('period')).toBe('week')

    await userEvent.click(screen.getByRole('radio', { name: '월간' }))
    await waitFor(() => expect(requests.at(-1)?.get('period')).toBe('month'))
    expect(requests.at(-1)?.get('from')).toMatch(/-01$/)
  })

  it('히트맵은 볼륨 비율에 따라 단계를 칠한다', async () => {
    server.use(...loggedIn(), ...statsHandlers())
    const { container } = renderRoute('/')

    expect(await screen.findByRole('img', { name: /2일 운동/ })).toBeInTheDocument()
    const year = new Date().getFullYear()
    expect(container.querySelector(`rect[data-date="${year}-01-05"]`)).toHaveAttribute('data-level', '4')
    expect(container.querySelector(`rect[data-date="${year}-01-06"]`)).toHaveAttribute('data-level', '1')
  })
})
