import { z } from 'zod'
import type { Exercise, Unit, Workout, WorkoutRequest } from '@/lib/api/types'
import { fromKg, toKg } from '@/lib/units'

const numberInput = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === '' || v === null || v === undefined ? undefined : Number(v)), schema)

export const setSchema = z.object({
  weight: numberInput(z.number({ error: '무게를 입력해 주세요.' }).min(0, '0 이상').max(9999, '너무 큽니다.')),
  reps: numberInput(
    z.number({ error: '횟수를 입력해 주세요.' }).int('정수로 입력해 주세요.').min(1, '1 이상').max(1000, '너무 큽니다.'),
  ),
  /** 세트 완료 체크 (화면 전용, 서버에 저장하지 않음) */
  done: z.boolean().optional(),
})

export const workoutFormSchema = z.object({
  performedAt: z.iso.date('날짜를 선택해 주세요.'),
  memo: z.string().max(500, '500자 이하로 입력해 주세요.'),
  durationMin: numberInput(z.number().int().min(0).max(1440).optional()),
  exercises: z
    .array(
      z.object({
        exercise: z.object({ id: z.number(), name: z.string(), bodyPart: z.string(), custom: z.boolean() }),
        sets: z.array(setSchema).min(1, '세트를 1개 이상 입력해 주세요.').max(50),
      }),
    )
    .min(1, '종목을 1개 이상 추가해 주세요.')
    .max(30),
})

export type WorkoutFormInput = z.input<typeof workoutFormSchema>
export type WorkoutFormValues = z.output<typeof workoutFormSchema>

export type SetInput = { weight: number | string; reps: number | string; done?: boolean }

export function emptyWorkoutForm(date: string): WorkoutFormInput {
  return { performedAt: date, memo: '', durationMin: '', exercises: [] } as unknown as WorkoutFormInput
}

export function newExerciseEntry(exercise: Exercise) {
  return { exercise, sets: [{ weight: '', reps: '' }] }
}

export function toWorkoutRequest(values: WorkoutFormValues, unit: Unit): WorkoutRequest {
  return {
    performedAt: values.performedAt,
    memo: values.memo.trim() || undefined,
    durationMin: values.durationMin,
    exercises: values.exercises.map((e) => ({
      exerciseId: e.exercise.id,
      sets: e.sets.map((s) => ({ weightKg: toKg(s.weight, unit), reps: s.reps })),
    })),
  }
}

export function fromWorkout(workout: Workout, unit: Unit): WorkoutFormInput {
  return {
    performedAt: workout.performedAt,
    memo: workout.memo ?? '',
    durationMin: workout.durationMin ?? '',
    exercises: workout.exercises.map((e) => ({
      exercise: e.exercise,
      sets: e.sets.map((s) => ({ weight: fromKg(s.weightKg, unit), reps: s.reps })),
    })),
  } as unknown as WorkoutFormInput
}
