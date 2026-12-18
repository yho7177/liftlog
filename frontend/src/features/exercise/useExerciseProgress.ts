import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { exerciseApi } from '@/lib/api/endpoints'
import { queryKeys } from '@/lib/api/queryKeys'

export type ProgressRange = '1m' | '3m' | '1y'

export function useExercises() {
  return useQuery({ queryKey: queryKeys.exercises({}), queryFn: () => exerciseApi.search({}), staleTime: 5 * 60_000 })
}

export function useExerciseProgress(id: number | null, range: ProgressRange) {
  return useQuery({
    queryKey: queryKeys.exerciseProgress(id ?? 0, range),
    queryFn: () => exerciseApi.progress(id!, range),
    enabled: id !== null,
    placeholderData: keepPreviousData,
  })
}
