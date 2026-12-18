import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { TooltipBox } from '@/features/stats/ChartCard'
import type { ProgressPoint, Unit } from '@/lib/api/types'
import { formatShortDate } from '@/lib/date'
import { formatWeight, fromKg } from '@/lib/units'

const PROGRESS_SERIES = [
  { key: 'oneRepMax', label: '추정 1RM', color: 'var(--series-1)' },
  { key: 'maxWeight', label: '최고 무게', color: 'var(--series-2)' },
] as const

export function ProgressChart({ points, unit }: { points: ProgressPoint[]; unit: Unit }) {
  const data = points.map((point) => ({
    ...point,
    label: point.date.slice(5).split('-').map(Number).join('/'),
    oneRepMax: fromKg(point.estimatedOneRepMaxKg, unit),
    maxWeight: fromKg(point.maxWeightKg, unit),
  }))
  const showDots = data.length <= 20

  return (
    <div>
      <ul className="mb-2 flex gap-4 text-xs text-slate-600 dark:text-slate-300" aria-label="범례">
        {PROGRESS_SERIES.map((series) => (
          <li key={series.key} className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded" style={{ background: series.color }} aria-hidden />
            {series.label}
          </li>
        ))}
      </ul>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
              domain={['auto', 'auto']}
              width={44}
            />
            <Tooltip
              cursor={{ stroke: 'var(--chart-axis)', strokeDasharray: '3 3' }}
              content={({ active, payload }) => {
                const point = active ? payload?.[0]?.payload : undefined
                if (!point) return null
                return (
                  <TooltipBox title={formatShortDate(point.date)}>
                    <p>추정 1RM {formatWeight(point.estimatedOneRepMaxKg, unit)}</p>
                    <p className="font-normal text-slate-500 dark:text-slate-400">
                      최고 무게 {formatWeight(point.maxWeightKg, unit)}
                    </p>
                  </TooltipBox>
                )
              }}
            />
            {PROGRESS_SERIES.map((series) => (
              <Line
                key={series.key}
                dataKey={series.key}
                name={series.label}
                type="monotone"
                stroke={series.color}
                strokeWidth={2}
                dot={showDots ? { r: 4, fill: series.color, stroke: 'var(--chart-surface)', strokeWidth: 2 } : false}
                activeDot={{ r: 5, stroke: 'var(--chart-surface)', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
