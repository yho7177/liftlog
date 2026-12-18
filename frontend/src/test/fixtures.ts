import { http, HttpResponse } from 'msw'
import type { Exercise, User } from '@/lib/api/types'

export const exercises: Exercise[] = [
  { id: 1, name: '벤치프레스', bodyPart: 'CHEST', custom: false },
  { id: 10, name: '스쿼트', bodyPart: 'LEGS', custom: false },
  { id: 4, name: '데드리프트', bodyPart: 'BACK', custom: false },
]

export const me = (unit: User['unit'] = 'KG'): User => ({ id: 1, email: 'lifter@example.com', nickname: 'lifter', unit })

/** 로그인된 상태로 시작하기 위한 공통 핸들러 */
export const loggedIn = (unit: User['unit'] = 'KG') => [
  http.post('/api/auth/refresh', () => HttpResponse.json({ accessToken: 'token', expiresIn: 1800 })),
  http.get('/api/me', () => HttpResponse.json(me(unit))),
  http.get('/api/exercises', ({ request }) => {
    const q = new URL(request.url).searchParams.get('q') ?? ''
    return HttpResponse.json(exercises.filter((e) => e.name.includes(q)))
  }),
]
