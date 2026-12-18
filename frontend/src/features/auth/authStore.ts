import { create } from 'zustand'

type AuthStatus = 'unknown' | 'authenticated' | 'anonymous'

interface AuthState {
  /** Access 토큰은 XSS 노출을 줄이기 위해 메모리에만 보관한다. 새로고침 시 Refresh 쿠키로 복구. */
  accessToken: string | null
  status: AuthStatus
  setAccessToken: (token: string) => void
  clear: () => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  accessToken: null,
  status: 'unknown',
  setAccessToken: (accessToken) => set({ accessToken, status: 'authenticated' }),
  clear: () => set({ accessToken: null, status: 'anonymous' }),
}))
