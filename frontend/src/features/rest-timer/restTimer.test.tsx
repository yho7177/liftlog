import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Toaster } from '@/features/toast/Toaster'
import { RestTimer } from './RestTimer'
import { formatRemaining, useRestTimer } from './restTimerStore'

describe('휴식 타이머 상태', () => {
  it('기본 시간으로 시작하고 조절하면 종료 시각이 바뀐다', () => {
    const { start, adjust, setDuration } = useRestTimer.getState()
    setDuration(60)
    start(1_000)
    expect(useRestTimer.getState().endsAt).toBe(61_000)
    adjust(15, 2_000)
    expect(useRestTimer.getState().endsAt).toBe(76_000)
    adjust(-120, 2_000)
    expect(useRestTimer.getState().endsAt).toBe(2_000) // 현재 시각보다 앞당기지 않음
  })

  it('남은 시간을 m:ss로 표시한다', () => {
    expect(formatRemaining(90_000)).toBe('1:30')
    expect(formatRemaining(4_200)).toBe('0:05')
    expect(formatRemaining(-500)).toBe('0:00')
  })
})

describe('휴식 타이머 화면', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    navigator.vibrate = vi.fn(() => true)
  })
  afterEach(() => vi.useRealTimers())

  it('시간이 다 되면 진동과 알림 후 사라진다', async () => {
    useRestTimer.setState({ durationSec: 60, endsAt: Date.now() + 3_000 })
    render(
      <>
        <RestTimer />
        <Toaster />
      </>,
    )

    expect(screen.getByRole('timer')).toHaveTextContent('0:03')
    await act(() => vi.advanceTimersByTimeAsync(3_500))

    expect(screen.queryByRole('region', { name: '휴식 타이머' })).not.toBeInTheDocument()
    expect(navigator.vibrate).toHaveBeenCalled()
    expect(screen.getByText('휴식 끝')).toBeInTheDocument()
  })

  it('건너뛰면 알림 없이 종료한다', async () => {
    useRestTimer.setState({ durationSec: 60, endsAt: Date.now() + 60_000 })
    render(<RestTimer />)

    await userEvent.click(screen.getByRole('button', { name: '휴식 건너뛰기' }))
    expect(useRestTimer.getState().endsAt).toBeNull()
    expect(navigator.vibrate).not.toHaveBeenCalled()
  })

  it('앱을 닫아 둔 사이 끝난 타이머는 알리지 않고 정리한다', () => {
    useRestTimer.setState({ durationSec: 60, endsAt: Date.now() - 60_000 })
    render(<RestTimer />)

    expect(useRestTimer.getState().endsAt).toBeNull()
    expect(navigator.vibrate).not.toHaveBeenCalled()
  })
})
