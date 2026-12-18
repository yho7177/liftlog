import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { BODY_PART_LABELS } from '@/features/workout/bodyParts'
import type { DateRange } from '@/lib/api/endpoints'
import type { Unit } from '@/lib/api/types'
import { formatWeight } from '@/lib/units'
import { BODY_PART_COLORS } from './bodyPartColors'
import { ChartCard, DataTable, TooltipBox } from './ChartCard'
import { useBodyParts } from './useStats'

const percent = (ratio: number) => `${Math.round(ratio * 1000) / 10}%`

export function BodyPartChart({ range, unit, className }: { range: DateRange; unit: Unit; className?: string }) {
  const query = useBodyParts(range)
  const shares = (query.data ?? [])
    .filter((share) => share.volumeKg > 0)
    .map((share) => ({ ...share, name: BODY_PART_LABELS[share.bodyPart], fill: BODY_PART_COLORS[share.bodyPart] }))

  return (
    <ChartCard className={className} title="부위별 비중" description="최근 30일 볼륨 기준" status={query.status} empty={shares.length === 0}>
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <div className="h-44 w-44 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={shares}
                dataKey="volumeKg"
                nameKey="name"
                innerRadius="62%"
                outerRadius="100%"
                stroke="var(--chart-surface)"
                strokeWidth={shares.length > 1 ? 2 : 0}
                isAnimationActive={false}
              />
              <Tooltip
                content={({ active, payload }) => {
                  const share = active ? payload?.[0]?.payload : undefined
                  if (!share) return null
                  return (
                    <TooltipBox title={share.name}>
                      {percent(share.ratio)} · {formatWeight(share.volumeKg, unit)}
                    </TooltipBox>
                  )
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="flex w-full flex-col gap-1.5 text-sm" aria-label="부위별 비중 범례">
          {shares.map((share) => (
            <li key={share.bodyPart} className="flex items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-sm" style={{ background: share.fill }} aria-hidden />
              <span className="whitespace-nowrap text-slate-700 dark:text-slate-300">{share.name}</span>
              <span className="ml-auto tabular-nums text-slate-500 dark:text-slate-400">{percent(share.ratio)}</span>
            </li>
          ))}
        </ul>
      </div>
      <DataTable
        caption="부위별 비중"
        headers={['부위', '비중', '볼륨']}
        rows={shares.map((share) => [share.name, percent(share.ratio), formatWeight(share.volumeKg, unit)])}
      />
    </ChartCard>
  )
}
