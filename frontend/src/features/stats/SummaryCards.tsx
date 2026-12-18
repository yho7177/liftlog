import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Card } from '@/components/ui/Card'
import type { StatsSummary, Unit } from '@/lib/api/types'
import { formatShortDate } from '@/lib/date'
import { formatWeight } from '@/lib/units'

interface SummaryCardsProps {
  summary: StatsSummary | undefined
  unit: Unit
}

export function SummaryCards({ summary, unit }: SummaryCardsProps) {
  const pr = summary?.latestPr
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatTile label="이번 달 운동" value={summary && `${summary.workoutCount}회`} />
      <StatTile label="이번 달 볼륨" value={summary && formatWeight(summary.totalVolumeKg, unit)} />
      <StatTile label="연속 운동일" value={summary && `${summary.streakDays}일`} />
      <StatTile
        label="이번 달 최근 PR"
        value={summary && (pr ? formatWeight(pr.weightKg, unit) : '—')}
        detail={
          pr && (
            <Link to={`/exercises/${pr.exerciseId}`} className="hover:underline">
              {pr.exerciseName} · {formatShortDate(pr.achievedAt)}
            </Link>
          )
        }
      />
    </div>
  )
}

function StatTile({ label, value, detail }: { label: string; value: string | undefined; detail?: ReactNode }) {
  return (
    <Card className="flex flex-col gap-1">
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      {value === undefined ? (
        <span className="h-7 w-20 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
      ) : (
        <p className="text-2xl font-bold tabular-nums">{value}</p>
      )}
      {detail && <p className="truncate text-xs text-slate-500 dark:text-slate-400">{detail}</p>}
    </Card>
  )
}
