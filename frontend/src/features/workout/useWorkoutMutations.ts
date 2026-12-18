import { useMutation, useQueryClient } from '@tanstack/react-query'
import { workoutApi } from '@/lib/api/endpoints'
import { queryKeys } from '@/lib/api/queryKeys'
import type { WorkoutRequest } from '@/lib/api/types'

/** 기록이 바뀌면 목록, 상세, 통계 캐시를 함께 무효화한다. */
function useInvalidateWorkoutData() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.workouts.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.all }),
      queryClient.invalidateQueries({ queryKey: ['exercises'] }),
    ])
}

export function useSaveWorkout(id?: number) {
  const invalidate = useInvalidateWorkoutData()
  return useMutation({
    mutationFn: (body: WorkoutRequest) => (id ? workoutApi.update(id, body) : workoutApi.create(body)),
    onSuccess: invalidate,
  })
}
