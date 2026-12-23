import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { achievementPercent } from './goalForm'

interface GoalProgressProps {
  label: string
  /** 화면에 표시할 이름. 생략하면 label을 그대로 쓴다. */
  title?: ReactNode
  current: number
  target: number
  /** 현재값과 목표값 표기 (예: 3 / 4회) */
  valueText: string
  detail?: string
}

export function GoalProgress({ label, title, current, target, valueText, detail }: GoalProgressProps) {
  const percent = achievementPercent(current, target)
  const achieved = current >= target

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="min-w-0 truncate font-medium">{title ?? label}</span>
        <span className="shrink-0 tabular-nums text-slate-600 dark:text-slate-300">{valueText}</span>
      </div>
      <div
        role="progressbar"
        aria-label={`${label} 달성률`}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={`${valueText}, ${percent}%`}
        className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
      >
        <div
          className={cn('h-full rounded-full', achieved ? 'bg-emerald-600 dark:bg-emerald-500' : 'bg-indigo-600 dark:bg-indigo-500')}
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="flex justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>{detail}</span>
        <span className={cn('shrink-0 tabular-nums', achieved && 'font-medium text-emerald-700 dark:text-emerald-400')}>
          {achieved ? '✓ 달성' : `${percent}%`}
        </span>
      </div>
    </div>
  )
}
