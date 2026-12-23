import { create } from 'zustand'

/** unreachable: 서버에 연결하지 못해 로그인 여부를 확인할 수 없는 상태 */
type AuthStatus = 'unknown' | 'authenticated' | 'anonymous' | 'unreachable'

interface AuthState {
  /** Access 토큰은 XSS 노출을 줄이기 위해 메모리에만 보관한다. 새로고침 시 Refresh 쿠키로 복구. */
  accessToken: string | null
  status: AuthStatus
  setAccessToken: (token: string) => void
  clear: () => void
  /** 네트워크 오류. 세션 확인 전이면 연결 오류 화면을 띄우고, 이미 로그인한 화면은 그대로 둔다. */
  connectionFailed: () => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  accessToken: null,
  status: 'unknown',
  setAccessToken: (accessToken) => set({ accessToken, status: 'authenticated' }),
  clear: () => set({ accessToken: null, status: 'anonymous' }),
  connectionFailed: () => set((state) => (state.status === 'authenticated' ? {} : { status: 'unreachable' })),
}))
