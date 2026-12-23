import { z } from 'zod'

export const MAX_WEEKLY_COUNT = 14

/** 달성률(0~100). 달성 전에 100%로 보이지 않도록 내림한다. */
export function achievementPercent(current: number, target: number): number {
  return Math.min(100, Math.floor((current / target) * 100))
}

export const targetWeightSchema = z.object({
  weight: z.preprocess(
    (value) => (value === '' ? undefined : Number(value)),
    z.number({ error: '목표 무게를 입력해 주세요.' }).min(0.1, '0보다 커야 합니다.').max(9999, '너무 큽니다.'),
  ),
})

export type TargetWeightInput = z.input<typeof targetWeightSchema>
export type TargetWeightValues = z.output<typeof targetWeightSchema>
