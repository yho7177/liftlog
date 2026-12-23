import type { Routine } from '@/lib/api/types'

/** 벤치프레스 4세트, 스쿼트 3세트 */
export function routineSummary(routine: Routine): string {
  return routine.exercises.map((e) => `${e.exercise.name} ${e.sets.length}세트`).join(', ')
}
