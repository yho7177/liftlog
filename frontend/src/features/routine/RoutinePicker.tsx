import { Link } from 'react-router'
import { Dialog } from '@/components/ui/Dialog'
import type { Routine } from '@/lib/api/types'
import { routineSummary } from './routineSummary'
import { useRoutines } from './useRoutines'

interface RoutinePickerProps {
  onSelect: (routine: Routine) => void
  onClose: () => void
}

export function RoutinePicker({ onSelect, onClose }: RoutinePickerProps) {
  const { data: routines = [], isPending, isError } = useRoutines()

  return (
    <Dialog title="루틴 불러오기" onClose={onClose}>
      <ul className="-mx-1 flex-1 overflow-y-auto">
        {isPending && <li className="p-3 text-sm text-slate-500">불러오는 중…</li>}
        {isError && <li className="p-3 text-sm text-rose-600">루틴을 불러오지 못했습니다.</li>}
        {routines.map((routine) => (
          <li key={routine.id}>
            <button
              type="button"
              onClick={() => onSelect(routine)}
              className="w-full rounded-lg px-3 py-2.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span className="block font-medium">{routine.name}</span>
              <span className="block truncate text-xs text-slate-500">{routineSummary(routine)}</span>
            </button>
          </li>
        ))}
        {!isPending && !isError && routines.length === 0 && (
          <li className="p-3 text-sm text-slate-500">
            저장한 루틴이 없습니다.{' '}
            <Link to="/routines/new" className="font-medium text-indigo-600 hover:underline">
              루틴 만들기
            </Link>
          </li>
        )}
      </ul>
    </Dialog>
  )
}
