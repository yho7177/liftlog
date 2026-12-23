import { Link } from 'react-router'
import { Card } from '@/components/ui/Card'
import type { Unit } from '@/lib/api/types'
import { ExerciseGoalProgressBar } from './ExerciseGoalProgressBar'
import { useGoals } from './useGoals'
import { WeeklyGoalProgress } from './WeeklyGoalProgress'

/** 대시보드 목표 달성률 카드 */
export function GoalCard({ unit }: { unit: Unit }) {
  const { data, status } = useGoals()
  const empty = data && !data.weekly && data.exercises.length === 0

  return (
    <Card aria-label="목표">
      <header className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-semibold">목표</h2>
        <Link to="/goals" className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
          목표 설정
        </Link>
      </header>
      {status === 'pending' && <div className="h-14 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />}
      {status === 'error' && <p className="text-sm text-rose-600">목표를 불러오지 못했습니다.</p>}
      {empty && (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          주간 운동 횟수나 종목별 목표 중량을 정하면 달성률이 표시됩니다.
        </p>
      )}
      {data && !empty && (
        <div className="grid gap-x-8 gap-y-4 md:grid-cols-2">
          {data.weekly && <WeeklyGoalProgress weekly={data.weekly} />}
          {data.exercises.map((goal) => (
            <ExerciseGoalProgressBar key={goal.exerciseId} goal={goal} unit={unit} />
          ))}
        </div>
      )}
    </Card>
  )
}
