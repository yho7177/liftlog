import { Link } from 'react-router'
import type { ExerciseGoalProgress, Unit } from '@/lib/api/types'
import { formatShortDate } from '@/lib/date'
import { formatWeight } from '@/lib/units'
import { GoalProgress } from './GoalProgress'

/** 종목 목표의 최고 무게 대비 달성률. 이름을 누르면 종목 추이로 이동한다. */
export function ExerciseGoalProgressBar({ goal, unit }: { goal: ExerciseGoalProgress; unit: Unit }) {
  const best = goal.bestWeightKg ?? 0
  return (
    <GoalProgress
      label={goal.exerciseName}
      title={
        <Link to={`/exercises/${goal.exerciseId}`} className="hover:underline">
          {goal.exerciseName}
        </Link>
      }
      current={best}
      target={goal.targetWeightKg}
      valueText={`${formatWeight(best, unit)} / ${formatWeight(goal.targetWeightKg, unit)}`}
      detail={progressDetail(goal, unit)}
    />
  )
}

function progressDetail(goal: ExerciseGoalProgress, unit: Unit): string {
  if (goal.bestWeightKg === null) return '아직 기록 없음'
  if (goal.achievedAt) return `${formatShortDate(goal.achievedAt)} 처음 달성`
  return `${formatWeight(goal.targetWeightKg - goal.bestWeightKg, unit)} 남음`
}
