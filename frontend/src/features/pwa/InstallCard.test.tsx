import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { InstallCard } from './InstallCard'
import { type BeforeInstallPromptEvent, listenInstallPrompt, useInstallPrompt } from './installPrompt'

afterEach(() => {
  vi.restoreAllMocks()
  useInstallPrompt.setState({ promptEvent: null })
})

it('설치 가능 이벤트를 받으면 버튼을 보여주고, 누르면 설치 창을 한 번 띄운다', async () => {
  listenInstallPrompt()
  render(<InstallCard />)
  expect(screen.queryByText('앱 설치')).not.toBeInTheDocument()

  const prompt = vi.fn(() => Promise.resolve({ outcome: 'accepted' as const }))
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt,
  }) as BeforeInstallPromptEvent
  act(() => void window.dispatchEvent(event))
  await userEvent.click(screen.getByRole('button', { name: '설치' }))

  expect(event.defaultPrevented).toBe(true)
  expect(prompt).toHaveBeenCalledOnce()
  expect(screen.queryByText('앱 설치')).not.toBeInTheDocument()
})

it('iOS에서는 공유 메뉴로 설치하는 방법을 안내한다', () => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)')
  render(<InstallCard />)

  expect(screen.getByText(/홈 화면에 추가/)).toBeInTheDocument()
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})
