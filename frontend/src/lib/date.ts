/** 로컬 시간대 기준 YYYY-MM-DD */
export function toIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function today(): string {
  return toIsoDate(new Date())
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  return toIsoDate(new Date(y, m - 1, d + days))
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

/** 12/18 (목) */
export function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  const weekday = WEEKDAYS[new Date(y, m - 1, d).getDay()]
  return `${m}/${d} (${weekday})`
}

function parse(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** 해당 월 1일 */
export function startOfMonth(iso: string): string {
  return `${iso.slice(0, 7)}-01`
}

/** 해당 주 월요일 (서버 date_trunc('week')와 동일한 기준) */
export function startOfWeek(iso: string): string {
  const offset = (parse(iso).getDay() + 6) % 7
  return addDays(iso, -offset)
}

export function addMonths(iso: string, months: number): string {
  const date = parse(iso)
  return toIsoDate(new Date(date.getFullYear(), date.getMonth() + months, 1))
}

/** 0 = 일요일 */
export function weekdayOf(iso: string): number {
  return parse(iso).getDay()
}
