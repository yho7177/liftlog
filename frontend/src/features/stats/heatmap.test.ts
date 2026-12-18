import { describe, expect, it } from 'vitest'
import { startOfWeek } from '@/lib/date'
import { buildHeatmap, levelOf } from './heatmap'
import { volumeRange } from './ranges'

describe('buildHeatmap', () => {
  it('연간 모든 날짜를 월요일 시작 격자에 배치한다', () => {
    const cells = buildHeatmap(2026, [], '2026-12-18')
    expect(cells).toHaveLength(365)
    // 2026-01-01은 목요일 → 첫 열의 4번째 행
    expect(cells[0]).toMatchObject({ date: '2026-01-01', column: 0, row: 3 })
    expect(cells.find((c) => c.date === '2026-01-05')).toMatchObject({ column: 1, row: 0 })
    expect(cells.at(-1)).toMatchObject({ date: '2026-12-31', future: true })
  })

  it('윤년은 366일', () => {
    expect(buildHeatmap(2028, [], '2028-12-31')).toHaveLength(366)
  })

  it('최대 볼륨 대비 비율로 단계를 나눈다', () => {
    expect(levelOf(0, 1000)).toBe(0)
    expect(levelOf(100, 1000)).toBe(1)
    expect(levelOf(400, 1000)).toBe(2)
    expect(levelOf(600, 1000)).toBe(3)
    expect(levelOf(1000, 1000)).toBe(4)
  })
})

describe('ranges', () => {
  it('주 시작은 월요일', () => {
    expect(startOfWeek('2026-12-18')).toBe('2026-12-14')
    expect(startOfWeek('2026-12-14')).toBe('2026-12-14')
    expect(startOfWeek('2026-12-20')).toBe('2026-12-14')
  })

  it('볼륨 조회 범위는 이번 구간 포함 12개', () => {
    expect(volumeRange('2026-12-18', 'week')).toEqual({ from: '2026-09-28', to: '2026-12-18' })
    expect(volumeRange('2026-12-18', 'month')).toEqual({ from: '2026-01-01', to: '2026-12-18' })
  })
})
