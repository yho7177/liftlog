import type { BodyPart } from './types'
import type { DateRange } from './endpoints'

/** TanStack Query 키. 상위 키로 무효화하면 하위 쿼리가 함께 갱신된다. */
export const queryKeys = {
  me: ['me'] as const,
  exercises: (params: { q?: string; bodyPart?: BodyPart } = {}) => ['exercises', params] as const,
  exerciseProgress: (id: number, range: string) => ['exercises', id, 'progress', range] as const,
  workouts: {
    all: ['workouts'] as const,
    list: () => ['workouts', 'list'] as const,
    detail: (id: number) => ['workouts', 'detail', id] as const,
  },
  routines: {
    all: ['routines'] as const,
    list: () => ['routines', 'list'] as const,
    detail: (id: number) => ['routines', 'detail', id] as const,
  },
  goals: ['goals'] as const,
  stats: {
    all: ['stats'] as const,
    summary: (range: DateRange) => ['stats', 'summary', range] as const,
    volume: (range: DateRange, period: string) => ['stats', 'volume', period, range] as const,
    bodyParts: (range: DateRange) => ['stats', 'body-parts', range] as const,
    heatmap: (year: number) => ['stats', 'heatmap', year] as const,
  },
}
