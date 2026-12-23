import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import type { Routine } from '@/lib/api/types'
import { routineSummary } from './routineSummary'

interface RoutineListItemProps {
  routine: Routine
  startDisabled: boolean
  onStart: (routine: Routine) => void
  onDelete: (id: number) => void
}

export function RoutineListItem({ routine, startDisabled, onStart, onDelete }: RoutineListItemProps) {
  const [confirming, setConfirming] = useState(false)

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <Link to={`/routines/${routine.id}`} className="min-w-0" aria-label={`${routine.name} 루틴 수정`}>
        <p className="font-semibold">{routine.name}</p>
        <p className="truncate text-sm text-slate-600 dark:text-slate-300">{routineSummary(routine)}</p>
      </Link>
      <div className="flex justify-end gap-1">
        {confirming ? (
          <>
            <Button variant="danger" className="px-3 py-1.5 text-xs" onClick={() => onDelete(routine.id)}>
              삭제
            </Button>
            <Button variant="ghost" className="px-3 py-1.5 text-xs" onClick={() => setConfirming(false)}>
              취소
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="ghost"
              className="px-3 py-1.5 text-xs"
              aria-label={`${routine.name} 루틴 삭제`}
              onClick={() => setConfirming(true)}
            >
              삭제
            </Button>
            <Button
              className="px-3 py-1.5 text-xs"
              aria-label={`${routine.name} 루틴으로 기록 시작`}
              disabled={startDisabled}
              onClick={() => onStart(routine)}
            >
              기록 시작
            </Button>
          </>
        )}
      </div>
    </li>
  )
}
