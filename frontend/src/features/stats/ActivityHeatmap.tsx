import { useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import type { Unit } from '@/lib/api/types'
import { formatShortDate } from '@/lib/date'
import { formatWeight } from '@/lib/units'
import { ChartCard, TooltipBox } from './ChartCard'
import { buildHeatmap, type HeatCell } from './heatmap'
import { useHeatmap } from './useStats'

const CELL = 12
const GAP = 3
const STEP = CELL + GAP
const LEFT = 22
const TOP = 16
const ROW_LABELS: [number, string][] = [
  [0, '월'],
  [2, '수'],
  [4, '금'],
]

export function ActivityHeatmap({ today, unit }: { today: string; unit: Unit }) {
  const currentYear = Number(today.slice(0, 4))
  const [year, setYear] = useState(currentYear)
  const [hovered, setHovered] = useState<{ cell: HeatCell; scrollLeft: number } | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const query = useHeatmap(year)

  const cells = useMemo(() => buildHeatmap(year, query.data ?? [], today), [year, query.data, today])
  const activeDays = cells.filter((cell) => cell.volumeKg > 0).length
  const columns = cells.at(-1)!.column + 1
  const monthLabels = cells.filter((cell) => cell.date.endsWith('-01') || cell === cells[0])
  const width = LEFT + columns * STEP
  const height = TOP + 7 * STEP

  return (
    <ChartCard
      title="운동 히트맵"
      description={`${year}년 · ${activeDays}일 운동`}
      status={query.status}
      action={
        <div className="flex items-center gap-1">
          <Button variant="ghost" className="px-2 py-1" aria-label="이전 연도" onClick={() => setYear(year - 1)}>
            ‹
          </Button>
          <span className="text-sm tabular-nums">{year}</span>
          <Button
            variant="ghost"
            className="px-2 py-1"
            aria-label="다음 연도"
            disabled={year >= currentYear}
            onClick={() => setYear(year + 1)}
          >
            ›
          </Button>
        </div>
      }
    >
      <div className="relative">
        <div ref={scrollRef} className="overflow-x-auto">
          <svg
            width={width}
            height={height}
            role="img"
            aria-label={`${year}년 운동 히트맵, ${activeDays}일 운동`}
            onMouseLeave={() => setHovered(null)}
          >
            {monthLabels.map((cell) => (
              <text key={cell.date} x={LEFT + cell.column * STEP} y={10} fontSize={10} fill="var(--chart-axis)">
                {Number(cell.date.slice(5, 7))}월
              </text>
            ))}
            {ROW_LABELS.map(([row, label]) => (
              <text key={label} x={0} y={TOP + row * STEP + CELL - 2} fontSize={10} fill="var(--chart-axis)">
                {label}
              </text>
            ))}
            {cells.map((cell) => (
              <rect
                key={cell.date}
                data-date={cell.date}
                data-level={cell.level}
                x={LEFT + cell.column * STEP}
                y={TOP + cell.row * STEP}
                width={CELL}
                height={CELL}
                rx={2}
                fill={`var(--heat-${cell.level})`}
                opacity={cell.future ? 0.35 : 1}
                stroke={hovered?.cell.date === cell.date ? 'var(--chart-axis)' : 'none'}
                onMouseEnter={() => setHovered({ cell, scrollLeft: scrollRef.current?.scrollLeft ?? 0 })}
              />
            ))}
          </svg>
        </div>
        {hovered && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full"
            style={{
              left: LEFT + hovered.cell.column * STEP + CELL / 2 - hovered.scrollLeft,
              top: TOP + hovered.cell.row * STEP - 4,
            }}
          >
            <TooltipBox title={formatShortDate(hovered.cell.date)}>
              {hovered.cell.volumeKg > 0 ? formatWeight(hovered.cell.volumeKg, unit) : '휴식'}
            </TooltipBox>
          </div>
        )}
      </div>
      <div className="mt-2 flex items-center justify-end gap-1 text-xs text-slate-500 dark:text-slate-400" aria-hidden>
        적음
        {[0, 1, 2, 3, 4].map((level) => (
          <span key={level} className="size-3 rounded-sm" style={{ background: `var(--heat-${level})` }} />
        ))}
        많음
      </div>
    </ChartCard>
  )
}
