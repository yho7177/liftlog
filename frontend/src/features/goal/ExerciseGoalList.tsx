import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ExercisePicker } from '@/features/workout/ExercisePicker'
import type { ExerciseGoalProgress, Unit } from '@/lib/api/types'
import { ExerciseGoalDialog } from './ExerciseGoalDialog'
import { ExerciseGoalProgressBar } from './ExerciseGoalProgressBar'
import { useRemoveExerciseGoal } from './useGoals'

interface ExerciseGoalListProps {
  goals: ExerciseGoalProgress[]
  unit: Unit
}

export function ExerciseGoalList({ goals, unit }: ExerciseGoalListProps) {
  const [picking, setPicking] = useState(false)
  const [editing, setEditing] = useState<{ id: number; name: string } | null>(null)
  const remove = useRemoveExerciseGoal()

  return (
    <Card aria-label="종목별 목표 중량" className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">종목별 목표 중량</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">지금까지 기록한 최고 무게와 비교합니다.</p>
        </div>
        <Button variant="secondary" className="shrink-0" onClick={() => setPicking(true)}>
          + 종목 목표
        </Button>
      </div>
      {remove.isError && (
        <p role="alert" className="text-sm text-rose-600">
          삭제하지 못했습니다. 다시 시도해 주세요.
        </p>
      )}
      {goals.length === 0 ? (
        <p className="py-4 text-center text-sm text-slate-500 dark:text-slate-400">아직 정한 종목 목표가 없습니다.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-slate-200 dark:divide-slate-800">
          {goals.map((goal) => (
            <li key={goal.exerciseId} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
              <ExerciseGoalProgressBar goal={goal} unit={unit} />
              <div className="flex justify-end gap-1">
                <Button
                  variant="ghost"
                  className="px-3 py-1.5 text-xs"
                  aria-label={`${goal.exerciseName} 목표 삭제`}
                  disabled={remove.isPending}
                  onClick={() => remove.mutate(goal.exerciseId)}
                >
                  삭제
                </Button>
                <Button
                  variant="ghost"
                  className="px-3 py-1.5 text-xs"
                  aria-label={`${goal.exerciseName} 목표 수정`}
                  onClick={() => setEditing({ id: goal.exerciseId, name: goal.exerciseName })}
                >
                  수정
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {picking && (
        <ExercisePicker
          onClose={() => setPicking(false)}
          onSelect={(exercise) => {
            setPicking(false)
            setEditing({ id: exercise.id, name: exercise.name })
          }}
        />
      )}
      {editing && (
        <ExerciseGoalDialog
          exercise={editing}
          targetWeightKg={goals.find((goal) => goal.exerciseId === editing.id)?.targetWeightKg}
          unit={unit}
          onClose={() => setEditing(null)}
        />
      )}
    </Card>
  )
}
