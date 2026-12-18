import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { statsApi, type DateRange } from '@/lib/api/endpoints'
import { queryKeys } from '@/lib/api/queryKeys'
import type { VolumePeriod } from './ranges'

export function useSummary(range: DateRange) {
  return useQuery({ queryKey: queryKeys.stats.summary(range), queryFn: () => statsApi.summary(range) })
}

export function useVolume(range: DateRange, period: VolumePeriod) {
  return useQuery({
    queryKey: queryKeys.stats.volume(range, period),
    queryFn: () => statsApi.volume({ ...range, period }),
    placeholderData: keepPreviousData,
  })
}

export function useBodyParts(range: DateRange) {
  return useQuery({ queryKey: queryKeys.stats.bodyParts(range), queryFn: () => statsApi.bodyParts(range) })
}

export function useHeatmap(year: number) {
  return useQuery({
    queryKey: queryKeys.stats.heatmap(year),
    queryFn: () => statsApi.heatmap(year),
    placeholderData: keepPreviousData,
  })
}
