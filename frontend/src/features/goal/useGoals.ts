import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { goalApi } from '@/lib/api/endpoints'
import { queryKeys } from '@/lib/api/queryKeys'

export function useGoals() {
  return useQuery({ queryKey: queryKeys.goals, queryFn: goalApi.overview })
}

function useGoalMutation<T>(mutationFn: (variables: T) => Promise<void>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.goals }),
  })
}

export function useSetWeeklyGoal() {
  return useGoalMutation((targetCount: number) => goalApi.setWeekly({ targetCount }))
}

export function useClearWeeklyGoal() {
  return useGoalMutation<void>(() => goalApi.clearWeekly())
}

export function useSetExerciseGoal() {
  return useGoalMutation(({ exerciseId, targetWeightKg }: { exerciseId: number; targetWeightKg: number }) =>
    goalApi.setExercise(exerciseId, { targetWeightKg }),
  )
}

export function useRemoveExerciseGoal() {
  return useGoalMutation((exerciseId: number) => goalApi.removeExercise(exerciseId))
}
