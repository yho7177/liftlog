import { z } from 'zod'
import type { Routine, RoutineRequest, Unit } from '@/lib/api/types'
import { fromKg, toKg } from '@/lib/units'
import { exercisesSchema, templateSetSchema, type WorkoutFormInput } from '@/features/workout/workoutForm'

export const routineNameSchema = z.object({
  name: z.string().trim().min(1, '이름을 입력해 주세요.').max(50, '50자 이하로 입력해 주세요.'),
})

export const routineFormSchema = routineNameSchema.extend({ exercises: exercisesSchema(templateSetSchema) })

export type RoutineNameForm = z.infer<typeof routineNameSchema>
export type RoutineFormInput = z.input<typeof routineFormSchema>
export type RoutineFormValues = z.output<typeof routineFormSchema>

export const emptyRoutineForm: RoutineFormInput = { name: '', exercises: [] }

export function toRoutineRequest({ name, exercises }: RoutineFormValues, unit: Unit): RoutineRequest {
  return {
    name,
    exercises: exercises.map((e) => ({
      exerciseId: e.exercise.id,
      sets: e.sets.map((s) => ({ weightKg: s.weight === undefined ? undefined : toKg(s.weight, unit), reps: s.reps })),
    })),
  }
}

/** 루틴의 종목과 세트를 기록 폼 입력값으로 변환한다. 미지정 무게는 빈칸. */
export function toExerciseEntries(routine: Routine, unit: Unit): WorkoutFormInput['exercises'] {
  return routine.exercises.map((e) => ({
    exercise: e.exercise,
    sets: e.sets.map((s) => ({ weight: s.weightKg == null ? '' : fromKg(s.weightKg, unit), reps: s.reps })),
  }))
}
