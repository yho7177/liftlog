import type { DateRange } from '@/lib/api/endpoints'
import { addDays, addMonths, startOfMonth, startOfWeek } from '@/lib/date'

export type VolumePeriod = 'week' | 'month'

/** 이번 달 1일 ~ 오늘 */
export function thisMonth(today: string): DateRange {
  return { from: startOfMonth(today), to: today }
}

/** 최근 30일 (오늘 포함) */
export function last30Days(today: string): DateRange {
  return { from: addDays(today, -29), to: today }
}

/** 이번 주(월)·이번 달을 포함한 최근 12개 구간. 서버 최대 조회 범위(366일) 이내. */
export function volumeRange(today: string, period: VolumePeriod): DateRange {
  const from = period === 'week' ? addDays(startOfWeek(today), -7 * 11) : addMonths(today, -11)
  return { from, to: today }
}
