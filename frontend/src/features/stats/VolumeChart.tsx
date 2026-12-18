import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Unit } from '@/lib/api/types'
import { formatWeight, fromKg, unitLabel } from '@/lib/units'
import { ChartCard, DataTable, TooltipBox } from './ChartCard'
import { volumeRange, type VolumePeriod } from './ranges'
import { SegmentedControl } from './SegmentedControl'
import { useVolume } from './useStats'

const PERIOD_OPTIONS: { value: VolumePeriod; label: string }[] = [
  { value: 'week', label: '주간' },
  { value: 'month', label: '월간' },
]

function periodLabel(iso: string, period: VolumePeriod): string {
  const [y, m, d] = iso.split('-').map(Number)
  return period === 'week' ? `${m}/${d}` : `${String(y).slice(2)}.${m}`
}

function compact(value: number): string {
  return new Intl.NumberFormat('ko-KR', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}

export function VolumeChart({ today, unit, className }: { today: string; unit: Unit; className?: string }) {
  const [period, setPeriod] = useState<VolumePeriod>('week')
  const query = useVolume(volumeRange(today, period), period)
  const points = (query.data ?? []).map((point) => ({
    label: periodLabel(point.periodStart, period),
    periodStart: point.periodStart,
    volumeKg: point.volumeKg,
    value: fromKg(point.volumeKg, unit),
  }))

  return (
    <ChartCard
      className={className}
      title="볼륨 추이"
      description={`${period === 'week' ? '최근 12주' : '최근 12개월'} 총 볼륨(무게 × 횟수), ${unitLabel(unit)}`}
      action={<SegmentedControl label="집계 단위" value={period} options={PERIOD_OPTIONS} onChange={setPeriod} />}
      status={query.status}
      empty={points.every((point) => point.volumeKg === 0)}
    >
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={points} margin={{ top: 4, right: 4, bottom: 0, left: -8 }} barCategoryGap="25%">
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
              interval="preserveStartEnd"
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--chart-axis)', fontSize: 11 }}
              tickFormatter={compact}
              width={44}
            />
            <Tooltip
              cursor={{ fill: 'var(--chart-grid)', opacity: 0.6 }}
              content={({ active, payload }) => {
                const point = active ? payload?.[0]?.payload : undefined
                if (!point) return null
                return (
                  <TooltipBox title={period === 'week' ? `${point.periodStart} 주` : point.periodStart.slice(0, 7)}>
                    {formatWeight(point.volumeKg, unit)}
                  </TooltipBox>
                )
              }}
            />
            <Bar dataKey="value" fill="var(--series-1)" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <DataTable
        caption="볼륨 추이"
        headers={[period === 'week' ? '주 시작일' : '월', '볼륨']}
        rows={points.map((point) => [point.periodStart, formatWeight(point.volumeKg, unit)])}
      />
    </ChartCard>
  )
}
