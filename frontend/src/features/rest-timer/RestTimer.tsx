import { type ReactNode, useEffect, useState } from 'react'
import { cn } from '@/lib/cn'
import { notifyRestEnd } from './notifyRestEnd'
import { formatRemaining, REST_ADJUST_STEP_SEC, REST_PRESETS, useRestTimer } from './restTimerStore'

const TICK_MS = 250
const STALE_MS = 5_000

/** 진행 중인 휴식 타이머. 어느 화면에서든 하단에 고정 표시되고, 끝나면 진동·알림 후 사라진다. */
export function RestTimer() {
  const { endsAt, durationSec, adjust, stop, setDuration } = useRestTimer()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (endsAt === null) return
    const tick = () => {
      const current = Date.now()
      setNow(current)
      if (current >= endsAt) {
        stop()
        // 앱을 닫아 둔 사이 이미 끝난 타이머는 조용히 정리
        if (current - endsAt < STALE_MS) notifyRestEnd()
      }
    }
    tick()
    const timer = setInterval(tick, TICK_MS)
    return () => clearInterval(timer)
  }, [endsAt, stop])

  if (endsAt === null) return null
  const remaining = endsAt - now
  const progress = Math.min(1, Math.max(0, remaining / (durationSec * 1000)))

  return (
    <section
      aria-label="휴식 타이머"
      className="fixed inset-x-0 bottom-14 z-40 border-t border-slate-200 bg-white/95 backdrop-blur md:bottom-0 md:left-56 dark:border-slate-800 dark:bg-slate-900/95"
    >
      <div className="h-1 bg-indigo-600 transition-[width] duration-200" style={{ width: `${progress * 100}%` }} />
      <div className="mx-auto flex max-w-2xl items-center gap-1.5 px-3 py-2 sm:gap-2 sm:px-4">
        <p className="mr-auto">
          <span className="text-xs text-slate-500 dark:text-slate-400">휴식 </span>
          <time role="timer" aria-live="off" className="text-2xl font-bold tabular-nums">
            {formatRemaining(remaining)}
          </time>
        </p>
        <TimerButton label={`${REST_ADJUST_STEP_SEC}초 줄이기`} onClick={() => adjust(-REST_ADJUST_STEP_SEC)}>
          −{REST_ADJUST_STEP_SEC}s
        </TimerButton>
        <TimerButton label={`${REST_ADJUST_STEP_SEC}초 늘리기`} onClick={() => adjust(REST_ADJUST_STEP_SEC)}>
          +{REST_ADJUST_STEP_SEC}s
        </TimerButton>
        <select
          aria-label="기본 휴식 시간"
          value={durationSec}
          onChange={(event) => setDuration(Number(event.target.value))}
          className="hidden rounded-lg border border-slate-300 bg-transparent px-2 py-1.5 text-sm sm:block dark:border-slate-700"
        >
          {REST_PRESETS.map((sec) => (
            <option key={sec} value={sec}>
              기본 {formatRemaining(sec * 1000)}
            </option>
          ))}
        </select>
        <TimerButton label="휴식 건너뛰기" onClick={stop} primary>
          건너뛰기
        </TimerButton>
      </div>
    </section>
  )
}

function TimerButton({
  label,
  onClick,
  primary,
  children,
}: {
  label: string
  onClick: () => void
  primary?: boolean
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        'shrink-0 rounded-lg px-2.5 py-1.5 text-sm font-medium tabular-nums sm:px-3',
        primary
          ? 'bg-indigo-600 text-white hover:bg-indigo-500'
          : 'border border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800',
      )}
    >
      {children}
    </button>
  )
}
