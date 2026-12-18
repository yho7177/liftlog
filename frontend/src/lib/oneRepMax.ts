/** Epley 공식으로 추정 1RM을 계산한다. weight × (1 + reps / 30) */
export function estimateOneRepMax(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0
  if (reps === 1) return weight
  return Math.round(weight * (1 + reps / 30) * 10) / 10
}

/** 세트 목록의 총 볼륨(무게 × 횟수 합) */
export function totalVolume(sets: ReadonlyArray<{ weight: number; reps: number }>): number {
  return sets.reduce((sum, s) => sum + s.weight * s.reps, 0)
}
