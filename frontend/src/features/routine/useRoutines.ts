import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { routineApi } from '@/lib/api/endpoints'
import { queryKeys } from '@/lib/api/queryKeys'
import type { RoutineRequest } from '@/lib/api/types'

export function useRoutines() {
  return useQuery({ queryKey: queryKeys.routines.list(), queryFn: routineApi.list })
}

export function useRoutine(id: number | undefined) {
  return useQuery({
    queryKey: queryKeys.routines.detail(id ?? 0),
    queryFn: () => routineApi.get(id!),
    enabled: id !== undefined,
  })
}

function useInvalidateRoutines() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: queryKeys.routines.all })
}

export function useSaveRoutine(id?: number) {
  return useMutation({
    mutationFn: (body: RoutineRequest) => (id ? routineApi.update(id, body) : routineApi.create(body)),
    onSuccess: useInvalidateRoutines(),
  })
}

export function useDeleteRoutine() {
  return useMutation({ mutationFn: routineApi.remove, onSettled: useInvalidateRoutines() })
}
