import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const REST_PRESETS = [60, 90, 120, 180] as const
const ADJUST_STEP_SEC = 15

interface RestTimerState {
  /** 기본 휴식 시간(초). 다음 세트 완료 시 이 값으로 시작한다. */
  durationSec: number
  /** 종료 시각(epoch ms). 진행 중이 아니면 null. 남은 시간 대신 종료 시각을 저장해 백그라운드 탭, 새로고침에도 정확하다. */
  endsAt: number | null
  start: (now?: number) => void
  adjust: (deltaSec: number, now?: number) => void
  stop: () => void
  setDuration: (sec: number) => void
}

export const useRestTimer = create<RestTimerState>()(
  persist(
    (set, get) => ({
      durationSec: 90,
      endsAt: null,
      start: (now = Date.now()) => set({ endsAt: now + get().durationSec * 1000 }),
      adjust: (deltaSec, now = Date.now()) => {
        const { endsAt } = get()
        if (endsAt === null) return
        set({ endsAt: Math.max(now, endsAt + deltaSec * 1000) })
      },
      stop: () => set({ endsAt: null }),
      setDuration: (durationSec) => set({ durationSec }),
    }),
    { name: 'liftlog:rest-timer' },
  ),
)

export const REST_ADJUST_STEP_SEC = ADJUST_STEP_SEC

export function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}
