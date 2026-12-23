import { create } from 'zustand'

/** Chromium 계열 전용 이벤트 (표준 lib.dom에 없음) */
export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface InstallState {
  promptEvent: BeforeInstallPromptEvent | null
  setPromptEvent: (event: BeforeInstallPromptEvent | null) => void
}

export const useInstallPrompt = create<InstallState>()((set) => ({
  promptEvent: null,
  setPromptEvent: (promptEvent) => set({ promptEvent }),
}))

/** 설치 가능 이벤트는 페이지 로드 직후 한 번만 발생하므로 앱 시작 시점에 받아 둔다. */
export function listenInstallPrompt() {
  const { setPromptEvent } = useInstallPrompt.getState()
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    setPromptEvent(event as BeforeInstallPromptEvent)
  })
  window.addEventListener('appinstalled', () => setPromptEvent(null))
}

/** iOS는 설치 이벤트가 없어 공유 메뉴로만 설치할 수 있다. */
export function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
}

export function isStandalone(): boolean {
  return window.matchMedia?.('(display-mode: standalone)').matches ?? false
}
