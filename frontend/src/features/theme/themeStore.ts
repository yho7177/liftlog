import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemePreference = 'light' | 'dark' | 'system'

interface ThemeState {
  preference: ThemePreference
  setPreference: (preference: ThemePreference) => void
}

/** index.html의 초기 테마 스크립트와 같은 키를 사용한다 (첫 렌더 깜빡임 방지). */
export const THEME_STORAGE_KEY = 'liftlog:theme'

export const useThemeStore = create<ThemeState>()(
  persist((set) => ({ preference: 'system', setPreference: (preference) => set({ preference }) }), {
    name: THEME_STORAGE_KEY,
  }),
)

/** body 배경색(slate-50 / slate-950)과 동일 */
const THEME_COLORS = { light: '#f8fafc', dark: '#020617' } as const

const darkQuery = () => window.matchMedia?.('(prefers-color-scheme: dark)')

export function resolveTheme(preference: ThemePreference): 'light' | 'dark' {
  if (preference !== 'system') return preference
  return darkQuery()?.matches ? 'dark' : 'light'
}

function apply(preference: ThemePreference) {
  const theme = resolveTheme(preference)
  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.documentElement.style.colorScheme = theme
  // 설치된 앱의 상태 표시줄 색
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
}

/** 저장된 설정과 OS 설정 변경을 <html> 클래스에 반영한다. */
export function initTheme() {
  apply(useThemeStore.getState().preference)
  useThemeStore.subscribe((state) => apply(state.preference))
  darkQuery()?.addEventListener('change', () => apply(useThemeStore.getState().preference))
}
