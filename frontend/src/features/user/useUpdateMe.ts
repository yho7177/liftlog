import { useMutation, useQueryClient } from '@tanstack/react-query'
import { userApi } from '@/lib/api/endpoints'
import { queryKeys } from '@/lib/api/queryKeys'

export function useUpdateMe() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: userApi.update,
    onSuccess: (user) => queryClient.setQueryData(queryKeys.me, user),
  })
}
