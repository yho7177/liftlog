import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import type { ProgressPoint } from '@/lib/api/types'
import { loggedIn } from '@/test/fixtures'
import { renderRoute } from '@/test/render'
import { server } from '@/test/server'

const points: ProgressPoint[] = [
  { date: '2026-11-02', maxWeightKg: 80, estimatedOneRepMaxKg: 96 },
  { date: '2026-12-14', maxWeightKg: 90, estimatedOneRepMaxKg: 105 },
]

function progressHandler(requests: string[]) {
  return http.get('/api/exercises/:id/progress', ({ params, request }) => {
    requests.push(`${params.id}:${new URL(request.url).searchParams.get('range')}`)
    return HttpResponse.json(params.id === '1' ? points : [])
  })
}

describe('종목 추이', () => {
  it('종목을 고르면 해당 종목 추이 페이지로 이동한다', async () => {
    const requests: string[] = []
    server.use(...loggedIn(), progressHandler(requests))
    const { router } = renderRoute('/exercises')

    expect(await screen.findByText(/종목을 선택하면/)).toBeInTheDocument()
    await screen.findByRole('option', { name: '벤치프레스' })
    await userEvent.selectOptions(screen.getByLabelText('종목 선택'), '벤치프레스')

    await waitFor(() => expect(router.state.location.pathname).toBe('/exercises/1'))
    expect(await screen.findByRole('heading', { name: '벤치프레스' })).toBeInTheDocument()
  })

  it('최고 무게, 추정 1RM과 기간 내 변화를 요약한다', async () => {
    const requests: string[] = []
    server.use(...loggedIn(), progressHandler(requests))
    renderRoute('/exercises/1')

    expect(await screen.findByText('+9kg')).toBeInTheDocument()
    expect(screen.getByText('최고 무게', { selector: 'p' }).parentElement).toHaveTextContent('90kg')
    expect(screen.getByText('최고 추정 1RM').parentElement).toHaveTextContent('105kg')
    expect(requests).toEqual(['1:3m'])

    await userEvent.click(screen.getByRole('radio', { name: '1년' }))
    await waitFor(() => expect(requests.at(-1)).toBe('1:1y'))
  })

  it('기록이 없으면 빈 상태를 보여준다', async () => {
    server.use(...loggedIn(), progressHandler([]))
    renderRoute('/exercises/10')

    expect(await screen.findByText('이 기간에는 이 종목 기록이 없습니다.')).toBeInTheDocument()
  })
})
