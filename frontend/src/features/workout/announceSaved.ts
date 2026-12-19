import { toast } from '@/features/toast/toastStore'
import type { SavedWorkout, Unit } from '@/lib/api/types'
import { formatWeight, fromKg, unitLabel } from '@/lib/units'

/** 저장 결과 알림. 개인 최고기록을 갱신한 종목은 종목별로 따로 알린다. */
export function announceSaved(saved: SavedWorkout, unit: Unit) {
  if (saved.newRecords.length === 0) {
    toast({ kind: 'success', title: '기록을 저장했습니다.' })
    return
  }
  for (const record of saved.newRecords) {
    const diff = Math.round((fromKg(record.weightKg, unit) - fromKg(record.previousBestKg, unit)) * 10) / 10
    toast({
      kind: 'record',
      title: `개인 최고기록 갱신 · ${record.exerciseName}`,
      description: `${formatWeight(record.weightKg, unit)} (이전 대비 +${diff.toLocaleString('ko-KR')}${unitLabel(unit)})`,
    })
  }
}
