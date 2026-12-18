import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { useThemeStore } from '@/features/theme/themeStore'
import type { UpdateUserRequest } from '@/lib/api/types'
import { loggedIn, me } from '@/test/fixtures'
import { renderRoute } from '@/test/render'
import { server } from '@/test/server'

describe('설정', () => {
  it('닉네임과 무게 단위를 저장하고 내 정보 캐시를 갱신한다', async () => {
    let body: UpdateUserRequest | undefined
    server.use(
      ...loggedIn(),
      http.patch('/api/me', async ({ request }) => {
        body = (await request.json()) as UpdateUserRequest
        return HttpResponse.json({ ...me(), ...body })
      }),
    )
    const { queryClient } = renderRoute('/settings')

    const nickname = await screen.findByLabelText('닉네임')
    await waitFor(() => expect(nickname).toHaveValue('lifter'))
    expect(screen.getByRole('button', { name: '저장' })).toBeDisabled()

    await userEvent.clear(nickname)
    await userEvent.type(nickname, '  리프터 ')
    await userEvent.click(screen.getByRole('radio', { name: 'lb' }))
    await userEvent.click(screen.getByRole('button', { name: '저장' }))

    expect(await screen.findByRole('status')).toHaveTextContent('저장했습니다.')
    expect(body).toEqual({ nickname: '리프터', unit: 'LB' })
    expect(queryClient.getQueryData(['me'])).toMatchObject({ nickname: '리프터', unit: 'LB' })
  })

  it('빈 닉네임은 요청 없이 막는다', async () => {
    server.use(...loggedIn())
    renderRoute('/settings')

    const nickname = await screen.findByLabelText('닉네임')
    await waitFor(() => expect(nickname).toHaveValue('lifter'))
    await userEvent.clear(nickname)
    await userEvent.type(nickname, '   ')
    await userEvent.click(screen.getByRole('button', { name: '저장' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('닉네임을 입력해 주세요.')
  })

  it('테마 설정을 저장한다', async () => {
    server.use(...loggedIn())
    renderRoute('/settings')

    await userEvent.click(await screen.findByRole('radio', { name: '다크' }))
    expect(useThemeStore.getState().preference).toBe('dark')
    expect(screen.getByRole('radio', { name: '다크' })).toHaveAttribute('aria-checked', 'true')
    useThemeStore.getState().setPreference('system')
  })

  it('로그아웃하면 로그인 화면으로 이동한다', async () => {
    server.use(...loggedIn(), http.post('/api/auth/logout', () => new HttpResponse(null, { status: 204 })))
    const { router } = renderRoute('/settings')

    await userEvent.click(await screen.findByRole('button', { name: '로그아웃' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  })
})
