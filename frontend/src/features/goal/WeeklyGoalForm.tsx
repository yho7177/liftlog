import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Select } from '@/components/ui/Input'
import type { GoalOverview } from '@/lib/api/types'
import { MAX_WEEKLY_COUNT } from './goalForm'
import { useClearWeeklyGoal, useSetWeeklyGoal } from './useGoals'
import { WeeklyGoalProgress } from './WeeklyGoalProgress'

const DEFAULT_COUNT = 3
const COUNT_OPTIONS = Array.from({ length: MAX_WEEKLY_COUNT }, (_, index) => index + 1)

export function WeeklyGoalForm({ weekly }: { weekly: GoalOverview['weekly'] }) {
  const [selected, setSelected] = useState<number | null>(null)
  const save = useSetWeeklyGoal()
  const clear = useClearWeeklyGoal()
  const count = selected ?? weekly?.targetCount ?? DEFAULT_COUNT
  const pending = save.isPending || clear.isPending

  return (
    <Card aria-label="주간 운동 횟수" className="flex flex-col gap-4">
      <div>
        <h2 className="font-semibold">주간 운동 횟수</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">월요일부터 일요일까지 저장한 운동 기록 수로 계산합니다.</p>
      </div>
      {weekly && <WeeklyGoalProgress weekly={weekly} />}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Select
          aria-label="주간 목표 횟수"
          value={count}
          onChange={(event) => setSelected(Number(event.target.value))}
          className="mr-auto"
        >
          {COUNT_OPTIONS.map((value) => (
            <option key={value} value={value}>
              주 {value}회
            </option>
          ))}
        </Select>
        {weekly && (
          <Button
            variant="ghost"
            disabled={pending}
            onClick={() => clear.mutate(undefined, { onSuccess: () => setSelected(null) })}
          >
            목표 해제
          </Button>
        )}
        <Button
          loading={save.isPending}
          disabled={pending || count === weekly?.targetCount}
          onClick={() => save.mutate(count, { onSuccess: () => setSelected(null) })}
        >
          {weekly ? '변경' : '설정'}
        </Button>
      </div>
      {(save.isError || clear.isError) && (
        <p role="alert" className="text-sm text-rose-600">
          저장하지 못했습니다. 다시 시도해 주세요.
        </p>
      )}
    </Card>
  )
}
