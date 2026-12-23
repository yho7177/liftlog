import { useNavigate } from 'react-router'
import { toast } from '@/features/toast/toastStore'
import { useUnit } from '@/features/user/useMe'
import { useWorkoutDraft } from '@/features/workout/draftStore'
import { emptyWorkoutForm } from '@/features/workout/workoutForm'
import type { Routine } from '@/lib/api/types'
import { today } from '@/lib/date'
import { toExerciseEntries } from './routineForm'

/** 루틴으로 새 기록을 시작한다. 작성 중인 기록이 있으면 덮어쓰지 않고 뒤에 추가한다. */
export function useStartRoutine() {
  const navigate = useNavigate()
  const unit = useUnit()

  return (routine: Routine) => {
    const { draft, save } = useWorkoutDraft.getState()
    const base = draft ?? emptyWorkoutForm(today())
    if (base.exercises.length > 0) {
      toast({ kind: 'success', title: '작성 중인 기록에 추가했습니다.', description: routine.name })
    }
    save({ ...base, exercises: [...base.exercises, ...toExerciseEntries(routine, unit)] })
    navigate('/workouts/new')
  }
}
