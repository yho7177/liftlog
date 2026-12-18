import { useQuery } from '@tanstack/react-query'
import { userApi } from '@/lib/api/endpoints'
import { queryKeys } from '@/lib/api/queryKeys'
import type { Unit } from '@/lib/api/types'

export function useMe() {
  return useQuery({ queryKey: queryKeys.me, queryFn: userApi.me, staleTime: 5 * 60_000 })
}

/** 사용자 무게 단위. 내 정보 로딩 전에는 kg. */
export function useUnit(): Unit {
  return useMe().data?.unit ?? 'KG'
}
