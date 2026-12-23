import { type InfiniteData, useMutation, useQueryClient } from '@tanstack/react-query'
import { workoutApi } from '@/lib/api/endpoints'
import { queryKeys } from '@/lib/api/queryKeys'
import type { WorkoutPage, WorkoutRequest } from '@/lib/api/types'

/** 기록이 바뀌면 목록, 상세, 통계, 목표 캐시를 함께 무효화한다. */
function useInvalidateWorkoutData() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.workouts.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.stats.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.goals }),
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

/** 목록에서 즉시 제거(낙관적 업데이트)하고, 실패하면 이전 상태로 되돌린다. */
export function useDeleteWorkout() {
  const queryClient = useQueryClient()
  const invalidate = useInvalidateWorkoutData()
  const listKey = queryKeys.workouts.list()

  return useMutation({
    mutationFn: workoutApi.remove,
    onMutate: async (id: number) => {
      await queryClient.cancelQueries({ queryKey: listKey })
      const previous = queryClient.getQueryData<InfiniteData<WorkoutPage>>(listKey)
      queryClient.setQueryData<InfiniteData<WorkoutPage>>(listKey, (data) =>
        data && {
          ...data,
          pages: data.pages.map((page) => ({ ...page, items: page.items.filter((w) => w.id !== id) })),
        },
      )
      return { previous }
    },
    onError: (_error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(listKey, context.previous)
    },
    onSettled: invalidate,
  })
}
