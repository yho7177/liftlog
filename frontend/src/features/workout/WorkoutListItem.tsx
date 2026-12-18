import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import type { Unit, Workout } from '@/lib/api/types'
import { formatShortDate } from '@/lib/date'
import { formatWeight } from '@/lib/units'

interface WorkoutListItemProps {
  workout: Workout
  unit: Unit
  onDelete: (id: number) => void
}

export function WorkoutListItem({ workout, unit, onDelete }: WorkoutListItemProps) {
  const [confirming, setConfirming] = useState(false)
  const names = workout.exercises.map((e) => e.exercise.name)
  const summary = names.length > 2 ? `${names.slice(0, 2).join(', ')} 외 ${names.length - 2}` : names.join(', ')
  const setCount = workout.exercises.reduce((sum, e) => sum + e.sets.length, 0)

  return (
    <li className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <Link to={`/workouts/${workout.id}`} className="min-w-0 flex-1" aria-label={`${workout.performedAt} 기록`}>
        <p className="text-sm font-semibold">{formatShortDate(workout.performedAt)}</p>
        <p className="truncate text-sm text-slate-600 dark:text-slate-300">{summary}</p>
        <p className="mt-1 text-xs text-slate-500">
          {setCount}세트 · {formatWeight(workout.totalVolumeKg, unit)}
          {workout.durationMin ? ` · ${workout.durationMin}분` : ''}
        </p>
      </Link>
      {confirming ? (
        <div className="flex gap-1">
          <Button variant="danger" className="px-3 py-1.5 text-xs" onClick={() => onDelete(workout.id)}>
            삭제
          </Button>
          <Button variant="ghost" className="px-3 py-1.5 text-xs" onClick={() => setConfirming(false)}>
            취소
          </Button>
        </div>
      ) : (
        <Button
          variant="ghost"
          className="px-3 py-1.5 text-xs"
          aria-label={`${workout.performedAt} 기록 삭제`}
          onClick={() => setConfirming(true)}
        >
          삭제
        </Button>
      )}
    </li>
  )
}
