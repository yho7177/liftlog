import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/server'
import { renderRoute } from '@/test/render'
import { me } from '@/test/fixtures'
import { useAuthStore } from './authStore'
import { DEMO_ACCOUNT } from './demo'

const refreshFails = http.post('/api/auth/refresh', () =>
  HttpResponse.json({ code: 'INVALID_REFRESH_TOKEN', message: '다시 로그인해 주세요.' }, { status: 401 }),
)

describe('인증', () => {
  it('세션이 없으면 보호된 페이지에서 로그인으로 이동한다', async () => {
    server.use(refreshFails)

    const { router } = renderRoute('/workouts')

    expect(await screen.findByRole('heading', { name: '로그인' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
  })

  it('Refresh 쿠키가 유효하면 새로고침 후에도 세션이 복구된다', async () => {
    server.use(http.post('/api/auth/refresh', () => HttpResponse.json({ accessToken: 'restored', expiresIn: 1800 })))

    const { router } = renderRoute('/settings')

    await waitFor(() => expect(router.state.location.pathname).toBe('/settings'))
    expect(useAuthStore.getState().accessToken).toBe('restored')
  })

  it('오프라인으로 열면 로그인 대신 연결 오류를 보여주고, 연결되면 세션을 복구한다', async () => {
    server.use(http.post('/api/auth/refresh', () => HttpResponse.error()))
    const { router } = renderRoute('/settings')
    expect(await screen.findByText('서버에 연결할 수 없습니다')).toBeInTheDocument()

    server.use(http.post('/api/auth/refresh', () => HttpResponse.json({ accessToken: 'restored', expiresIn: 1800 })))
    window.dispatchEvent(new Event('online'))

    expect(await screen.findByRole('heading', { name: '설정' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/settings')
  })

  it('입력값을 검증하고, 로그인에 성공하면 원래 가려던 페이지로 이동한다', async () => {
    const user = userEvent.setup()
    server.use(
      refreshFails,
      http.post('/api/auth/login', () => HttpResponse.json({ accessToken: 'token', expiresIn: 1800 })),
    )
    const { router } = renderRoute('/workouts')
    await screen.findByRole('heading', { name: '로그인' })

    await user.click(screen.getByRole('button', { name: '로그인' }))
    expect(await screen.findByText('이메일 형식이 아닙니다.')).toBeInTheDocument()
    expect(screen.getByText('비밀번호를 입력해 주세요.')).toBeInTheDocument()

    await user.type(screen.getByLabelText('이메일'), 'lifter@example.com')
    await user.type(screen.getByLabelText('비밀번호'), 'password123')
    await user.click(screen.getByRole('button', { name: '로그인' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/workouts'))
  })

  it('로그인 실패 시 서버 메시지를 보여준다', async () => {
    const user = userEvent.setup()
    server.use(
      refreshFails,
      http.post('/api/auth/login', () =>
        HttpResponse.json(
          { code: 'INVALID_CREDENTIALS', message: '이메일 또는 비밀번호가 올바르지 않습니다.' },
          { status: 401 },
        ),
      ),
    )
    renderRoute('/login')

    await user.type(await screen.findByLabelText('이메일'), 'lifter@example.com')
    await user.type(screen.getByLabelText('비밀번호'), 'wrong')
    await user.click(screen.getByRole('button', { name: '로그인' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('이메일 또는 비밀번호가 올바르지 않습니다.')
  })

  it('중복 이메일로 가입하면 이메일 필드에 에러를 표시한다', async () => {
    const user = userEvent.setup()
    server.use(
      refreshFails,
      http.post('/api/auth/signup', () =>
        HttpResponse.json({ code: 'DUPLICATE_EMAIL', message: '이미 가입된 이메일입니다.' }, { status: 409 }),
      ),
    )
    renderRoute('/signup')

    await user.type(await screen.findByLabelText('이메일'), 'taken@example.com')
    await user.type(screen.getByLabelText('비밀번호 (8자 이상)'), 'password123')
    await user.type(screen.getByLabelText('닉네임'), 'lifter')
    await user.click(screen.getByRole('button', { name: '가입하기' }))

    expect(await screen.findByText('이미 가입된 이메일입니다.')).toBeInTheDocument()
    expect(screen.getByLabelText('이메일')).toHaveAttribute('aria-invalid', 'true')
  })
})

describe('데모 계정', () => {
  it('데모 계정으로 바로 로그인한다', async () => {
    let body: unknown
    server.use(
      refreshFails,
      http.post('/api/auth/login', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({ accessToken: 'token', expiresIn: 1800 })
      }),
      http.get('/api/me', () => HttpResponse.json(me())),
    )
    const { router } = renderRoute('/login')

    await userEvent.click(await screen.findByRole('button', { name: '데모 계정으로 둘러보기' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(body).toEqual(DEMO_ACCOUNT)
  })
})
