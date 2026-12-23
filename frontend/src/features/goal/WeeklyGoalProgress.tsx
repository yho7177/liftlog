import type { GoalOverview } from '@/lib/api/types'
import { GoalProgress } from './GoalProgress'

export function WeeklyGoalProgress({ weekly }: { weekly: NonNullable<GoalOverview['weekly']> }) {
  const left = weekly.targetCount - weekly.currentCount
  return (
    <GoalProgress
      label="이번 주 운동"
      current={weekly.currentCount}
      target={weekly.targetCount}
      valueText={`${weekly.currentCount} / ${weekly.targetCount}회`}
      detail={left > 0 ? `${left}회 남음` : '월요일에 다시 시작'}
    />
  )
}
