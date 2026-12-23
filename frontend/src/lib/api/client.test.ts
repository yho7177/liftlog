import { http, HttpResponse } from 'msw'
import { useAuthStore } from '@/features/auth/authStore'
import { server } from '@/test/server'
import { api, ApiError } from './client'

describe('api client', () => {
  it('Access 토큰을 Authorization 헤더로 보낸다', async () => {
    useAuthStore.getState().setAccessToken('token-1')
    server.use(
      http.get('/api/me', ({ request }) =>
        HttpResponse.json({ auth: request.headers.get('Authorization') }),
      ),
    )

    await expect(api('/api/me')).resolves.toEqual({ auth: 'Bearer token-1' })
  })

  it('401이면 토큰을 재발급하고 원래 요청을 한 번 재시도한다', async () => {
    useAuthStore.getState().setAccessToken('expired')
    let refreshCalls = 0
    server.use(
      http.post('/api/auth/refresh', () => {
        refreshCalls++
        return HttpResponse.json({ accessToken: 'fresh', expiresIn: 1800 })
      }),
      http.get('/api/me', ({ request }) =>
        request.headers.get('Authorization') === 'Bearer fresh'
          ? HttpResponse.json({ ok: true })
          : HttpResponse.json({ code: 'UNAUTHORIZED', message: '인증이 필요합니다.' }, { status: 401 }),
      ),
    )

    const results = await Promise.all([api('/api/me'), api('/api/me'), api('/api/me')])

    expect(results).toEqual([{ ok: true }, { ok: true }, { ok: true }])
    expect(refreshCalls).toBe(1)
    expect(useAuthStore.getState().accessToken).toBe('fresh')
  })

  it('재발급에 실패하면 로그아웃 상태가 되고 401 에러를 던진다', async () => {
    useAuthStore.getState().setAccessToken('expired')
    server.use(
      http.post('/api/auth/refresh', () => HttpResponse.json({ code: 'INVALID_REFRESH_TOKEN' }, { status: 401 })),
      http.get('/api/me', () => HttpResponse.json({ code: 'UNAUTHORIZED', message: '인증이 필요합니다.' }, { status: 401 })),
    )

    const error = await api('/api/me').catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).code).toBe('UNAUTHORIZED')
    expect(useAuthStore.getState().status).toBe('anonymous')
  })

  it('네트워크 오류로 재발급하지 못하면 로그아웃시키지 않는다', async () => {
    useAuthStore.getState().setAccessToken('expired')
    server.use(
      http.post('/api/auth/refresh', () => HttpResponse.error()),
      http.get('/api/me', () => HttpResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 })),
    )

    await expect(api('/api/me')).rejects.toBeInstanceOf(ApiError)
    expect(useAuthStore.getState().status).toBe('authenticated')
  })

  it('에러 응답의 코드와 필드 에러를 ApiError로 전달한다', async () => {
    server.use(
      http.post('/api/workouts', () =>
        HttpResponse.json(
          { code: 'INVALID_INPUT', message: '입력값이 올바르지 않습니다.', fieldErrors: [{ field: 'reps', reason: '0보다 커야 합니다' }] },
          { status: 400 },
        ),
      ),
    )

    const error = (await api('/api/workouts', { method: 'POST', body: {} }).catch((e: unknown) => e)) as ApiError

    expect(error.status).toBe(400)
    expect(error.message).toBe('입력값이 올바르지 않습니다.')
    expect(error.fieldErrors).toEqual([{ field: 'reps', reason: '0보다 커야 합니다' }])
  })

  it('쿼리 파라미터에서 빈 값은 제외한다', async () => {
    server.use(http.get('/api/exercises', ({ request }) => HttpResponse.json({ url: new URL(request.url).search })))

    await expect(api('/api/exercises', { query: { q: '', bodyPart: 'LEGS', cursor: null } })).resolves.toEqual({
      url: '?bodyPart=LEGS',
    })
  })
})
