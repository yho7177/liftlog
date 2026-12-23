import { Link } from 'react-router'
import { ExerciseGoalList } from '@/features/goal/ExerciseGoalList'
import { useGoals } from '@/features/goal/useGoals'
import { WeeklyGoalForm } from '@/features/goal/WeeklyGoalForm'
import { useMe } from '@/features/user/useMe'

export function GoalsPage() {
  const goals = useGoals()
  // 무게 단위를 알아야 kg 값을 올바르게 변환할 수 있다
  const me = useMe()
  const isError = goals.isError || me.isError

  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">목표</h1>
        <Link to="/" className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
          대시보드
        </Link>
      </div>
      {isError && <p className="text-rose-600">목표를 불러오지 못했습니다.</p>}
      {!isError && !(goals.data && me.data) && <p className="text-slate-500">불러오는 중…</p>}
      {goals.data && me.data && (
        <>
          <WeeklyGoalForm weekly={goals.data.weekly} />
          <ExerciseGoalList goals={goals.data.exercises} unit={me.data.unit} />
        </>
      )}
    </section>
  )
}
