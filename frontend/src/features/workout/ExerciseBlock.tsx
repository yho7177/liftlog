import { useFieldArray, useFormContext, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { requestNotificationPermission } from '@/features/rest-timer/notifyRestEnd'
import { useRestTimer } from '@/features/rest-timer/restTimerStore'
import type { Unit } from '@/lib/api/types'
import { cn } from '@/lib/cn'
import { unitLabel } from '@/lib/units'
import type { WorkoutFormInput } from './workoutForm'

interface ExerciseBlockProps {
  index: number
  unit: Unit
  /** 세트 완료 체크 표시 여부. 루틴 편집처럼 운동 중이 아닌 화면에서는 끈다. */
  trackDone?: boolean
  onRemove: () => void
}

/** 종목 한 개의 세트 입력. exercises 필드가 있는 폼(기록, 루틴)의 FormProvider 안에서 사용한다. */

export function ExerciseBlock({ index, unit, trackDone = true, onRemove }: ExerciseBlockProps) {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<Pick<WorkoutFormInput, 'exercises'>>()
  const { fields, append, remove } = useFieldArray({ control, name: `exercises.${index}.sets` })
  const exercise = useWatch({ control, name: `exercises.${index}.exercise` })
  const sets = useWatch({ control, name: `exercises.${index}.sets` })
  const setErrors = errors.exercises?.[index]?.sets
  const startRest = useRestTimer((state) => state.start)

  /** 세트 완료 체크 시 휴식 타이머 시작 (체크 해제는 타이머에 영향 없음) */
  const onDoneChange = (checked: boolean) => {
    if (!checked) return
    requestNotificationPermission()
    startRest()
  }

  /** 직전 세트 값을 복사해 새 세트를 추가한다. */
  const addSet = () => {
    const last = sets?.at(-1)
    append({ weight: last?.weight ?? '', reps: last?.reps ?? '', done: false } as never)
  }

  const columns = trackDone ? 'grid-cols-[2.5rem_1fr_1fr_2.75rem_2.5rem]' : 'grid-cols-[2.5rem_1fr_1fr_2.5rem]'

  return (
    <Card aria-label={exercise.name}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold">{exercise.name}</h3>
        <Button variant="ghost" className="px-2 py-1 text-xs text-rose-600" onClick={onRemove}>
          종목 삭제
        </Button>
      </div>
      <div className={cn('grid items-center gap-2 text-xs font-medium text-slate-500', columns)}>
        <span>세트</span>
        <span>무게({unitLabel(unit)})</span>
        <span>횟수</span>
        {trackDone && <span className="text-center">완료</span>}
        <span />
      </div>
      <ol className="mt-1 flex flex-col gap-2">
        {fields.map((field, setIndex) => (
          <li key={field.id} className={cn('grid items-start gap-2', columns)}>
            <span className="pt-2 text-center text-sm font-medium">{setIndex + 1}</span>
            <div>
              <Input
                type="number"
                inputMode="decimal"
                step="0.5"
                aria-label={`${exercise.name} ${setIndex + 1}세트 무게`}
                aria-invalid={!!setErrors?.[setIndex]?.weight}
                {...register(`exercises.${index}.sets.${setIndex}.weight`)}
              />
              <FieldError message={setErrors?.[setIndex]?.weight?.message} />
            </div>
            <div>
              <Input
                type="number"
                inputMode="numeric"
                aria-label={`${exercise.name} ${setIndex + 1}세트 횟수`}
                aria-invalid={!!setErrors?.[setIndex]?.reps}
                {...register(`exercises.${index}.sets.${setIndex}.reps`)}
              />
              <FieldError message={setErrors?.[setIndex]?.reps?.message} />
            </div>
            {trackDone && (
              <label className="flex h-10 cursor-pointer items-center justify-center">
                <input
                  type="checkbox"
                  className="size-6 cursor-pointer accent-indigo-600"
                  aria-label={`${exercise.name} ${setIndex + 1}세트 완료`}
                  {...register(`exercises.${index}.sets.${setIndex}.done`, {
                    onChange: (event) => onDoneChange(event.target.checked),
                  })}
                />
              </label>
            )}
            <Button
              variant="ghost"
              className="px-2"
              aria-label={`${setIndex + 1}세트 삭제`}
              disabled={fields.length === 1}
              onClick={() => remove(setIndex)}
            >
              −
            </Button>
          </li>
        ))}
      </ol>
      <FieldError message={setErrors?.root?.message ?? setErrors?.message} />
      <Button variant="secondary" className="mt-3 w-full" onClick={addSet}>
        + 세트 추가
      </Button>
    </Card>
  )
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1 text-xs text-rose-600">{message}</p> : null
}
