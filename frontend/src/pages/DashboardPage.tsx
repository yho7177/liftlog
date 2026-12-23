import { useState } from 'react'
import { Link } from 'react-router'
import { GoalCard } from '@/features/goal/GoalCard'
import { ActivityHeatmap } from '@/features/stats/ActivityHeatmap'
import { BodyPartChart } from '@/features/stats/BodyPartChart'
import { last30Days, thisMonth } from '@/features/stats/ranges'
import { SummaryCards } from '@/features/stats/SummaryCards'
import { useSummary } from '@/features/stats/useStats'
import { VolumeChart } from '@/features/stats/VolumeChart'
import { useUnit } from '@/features/user/useMe'
import { today as getToday } from '@/lib/date'

export function DashboardPage() {
  const unit = useUnit()
  const [today] = useState(getToday)
  const summary = useSummary(thisMonth(today))

  return (
    <section className="mx-auto flex max-w-5xl flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">대시보드</h1>
        <Link
          to="/workouts/new"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          + 운동 기록
        </Link>
      </div>
      {summary.isError && <p className="text-sm text-rose-600">요약을 불러오지 못했습니다.</p>}
      <SummaryCards summary={summary.data} unit={unit} />
      <GoalCard unit={unit} />
      <div className="grid gap-4 lg:grid-cols-5">
        <VolumeChart today={today} unit={unit} className="lg:col-span-3" />
        <BodyPartChart range={last30Days(today)} unit={unit} className="lg:col-span-2" />
      </div>
      <ActivityHeatmap today={today} unit={unit} />
    </section>
  )
}
