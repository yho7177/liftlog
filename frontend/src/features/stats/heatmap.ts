import { addDays, weekdayOf } from '@/lib/date'

export interface HeatCell {
  date: string
  volumeKg: number
  level: 0 | 1 | 2 | 3 | 4
  column: number
  row: number
  future: boolean
}

/** 최대 볼륨 대비 비율로 0~4단계. 0은 운동하지 않은 날. */
export function levelOf(volumeKg: number, maxKg: number): HeatCell['level'] {
  if (volumeKg <= 0 || maxKg <= 0) return 0
  const ratio = volumeKg / maxKg
  if (ratio > 0.75) return 4
  if (ratio > 0.5) return 3
  if (ratio > 0.25) return 2
  return 1
}

/** 연간 일별 볼륨을 주(열) × 요일(행, 월요일 시작) 격자로 배치한다. */
export function buildHeatmap(year: number, days: { date: string; volumeKg: number }[], today: string): HeatCell[] {
  const volumes = new Map(days.map((day) => [day.date, day.volumeKg]))
  const maxKg = Math.max(0, ...volumes.values())
  const first = `${year}-01-01`
  const offset = (weekdayOf(first) + 6) % 7
  const cells: HeatCell[] = []
  for (let i = 0, date = first; date.startsWith(String(year)); i++, date = addDays(first, i)) {
    const volumeKg = volumes.get(date) ?? 0
    const index = offset + i
    cells.push({
      date,
      volumeKg,
      level: levelOf(volumeKg, maxKg),
      column: Math.floor(index / 7),
      row: index % 7,
      future: date > today,
    })
  }
  return cells
}
