import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Card } from '@/components/ui/Card'
import { Select } from '@/components/ui/Input'
import { ProgressChart } from '@/features/exercise/ProgressChart'
import { useExerciseProgress, useExercises, type ProgressRange } from '@/features/exercise/useExerciseProgress'
import { ChartCard, DataTable } from '@/features/stats/ChartCard'
import { SegmentedControl } from '@/features/stats/SegmentedControl'
import { useUnit } from '@/features/user/useMe'
import { BODY_PART_LABELS, BODY_PARTS } from '@/features/workout/bodyParts'
import type { ProgressPoint, Unit } from '@/lib/api/types'
import { formatWeight, fromKg, unitLabel } from '@/lib/units'

const RANGE_OPTIONS: { value: ProgressRange; label: string }[] = [
  { value: '1m', label: '1개월' },
  { value: '3m', label: '3개월' },
  { value: '1y', label: '1년' },
]

export function ExerciseDetailPage() {
  const params = useParams()
  const navigate = useNavigate()
  const unit = useUnit()
  const [range, setRange] = useState<ProgressRange>('3m')
  const id = params.id ? Number(params.id) : null

  const exercises = useExercises()
  const exercise = exercises.data?.find((e) => e.id === id)
  const progress = useExerciseProgress(id, range)
  const points = progress.data ?? []

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{exercise?.name ?? '종목 추이'}</h1>
        <Select
          aria-label="종목 선택"
          value={id ?? ''}
          onChange={(event) => navigate(`/exercises/${event.target.value}`)}
        >
          <option value="" disabled>
            종목 선택
          </option>
          {BODY_PARTS.map((part) => {
            const items = exercises.data?.filter((e) => e.bodyPart === part) ?? []
            if (items.length === 0) return null
            return (
              <optgroup key={part} label={BODY_PART_LABELS[part]}>
                {items.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </optgroup>
            )
          })}
        </Select>
      </div>

      {id === null ? (
        <Card className="py-12 text-center text-slate-500">종목을 선택하면 무게 추이를 볼 수 있습니다.</Card>
      ) : (
        <>
          <ProgressSummary points={points} unit={unit} />
          <ChartCard
            title="무게 추이"
            description={`운동한 날의 최고 무게와 추정 1RM (Epley), ${unitLabel(unit)}`}
            action={<SegmentedControl label="조회 기간" value={range} options={RANGE_OPTIONS} onChange={setRange} />}
            status={progress.status}
            empty={points.length === 0}
            emptyMessage="이 기간에는 이 종목 기록이 없습니다."
          >
            <ProgressChart points={points} unit={unit} />
            <DataTable
              caption="무게 추이"
              headers={['날짜', '최고 무게', '추정 1RM']}
              rows={points.map((p) => [p.date, formatWeight(p.maxWeightKg, unit), formatWeight(p.estimatedOneRepMaxKg, unit)])}
            />
          </ChartCard>
        </>
      )}
    </section>
  )
}

function ProgressSummary({ points, unit }: { points: ProgressPoint[]; unit: Unit }) {
  if (points.length === 0) return null
  const best = Math.max(...points.map((p) => p.maxWeightKg))
  const bestOneRepMax = Math.max(...points.map((p) => p.estimatedOneRepMaxKg))
  const change = fromKg(points.at(-1)!.estimatedOneRepMaxKg, unit) - fromKg(points[0].estimatedOneRepMaxKg, unit)
  const changeText = `${change > 0 ? '+' : ''}${(Math.round(change * 10) / 10).toLocaleString('ko-KR')}${unitLabel(unit)}`

  return (
    <div className="grid grid-cols-3 gap-3">
      <Tile label="최고 무게" value={formatWeight(best, unit)} />
      <Tile label="최고 추정 1RM" value={formatWeight(bestOneRepMax, unit)} />
      <Tile label="추정 1RM 변화" value={changeText} />
    </div>
  )
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <Card className="flex flex-col gap-1">
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className="text-xl font-bold tabular-nums">{value}</p>
    </Card>
  )
}
