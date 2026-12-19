import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { useUnit } from '@/features/user/useMe'
import { ExerciseBlock } from '@/features/workout/ExerciseBlock'
import { ExercisePicker } from '@/features/workout/ExercisePicker'
import { useWorkoutDraft } from '@/features/workout/draftStore'
import { announceSaved } from '@/features/workout/announceSaved'
import { useSaveWorkout } from '@/features/workout/useWorkoutMutations'
import {
  emptyWorkoutForm,
  fromWorkout,
  newExerciseEntry,
  toWorkoutRequest,
  type WorkoutFormInput,
  type WorkoutFormValues,
  workoutFormSchema,
} from '@/features/workout/workoutForm'
import { applyServerErrors } from '@/lib/api/applyServerErrors'
import { workoutApi } from '@/lib/api/endpoints'
import { queryKeys } from '@/lib/api/queryKeys'
import { today } from '@/lib/date'

export function WorkoutFormPage() {
  const params = useParams()
  const id = params.id ? Number(params.id) : undefined
  const isEdit = id !== undefined
  const navigate = useNavigate()
  const unit = useUnit()
  const [pickerOpen, setPickerOpen] = useState(false)
  const saveDraft = useWorkoutDraft((s) => s.save)
  const clearDraft = useWorkoutDraft((s) => s.clear)

  const existing = useQuery({
    queryKey: queryKeys.workouts.detail(id ?? 0),
    queryFn: () => workoutApi.get(id!),
    enabled: isEdit,
  })

  const form = useForm<WorkoutFormInput, unknown, WorkoutFormValues>({
    resolver: zodResolver(workoutFormSchema),
    defaultValues: isEdit
      ? emptyWorkoutForm(today())
      : (useWorkoutDraft.getState().draft ?? emptyWorkoutForm(today())),
  })
  const { register, control, handleSubmit, reset, setError, formState } = form
  const { fields, append, remove } = useFieldArray({ control, name: 'exercises' })

  // 수정: 서버 데이터로 폼 채우기
  useEffect(() => {
    if (existing.data) reset(fromWorkout(existing.data, unit))
  }, [existing.data, unit, reset])

  // 새 기록: 입력할 때마다 임시 저장
  useEffect(() => {
    if (isEdit) return
    return form.subscribe({
      formState: { values: true },
      callback: ({ values }) => saveDraft(values),
    })
  }, [isEdit, form, saveDraft])

  const save = useSaveWorkout(id)

  const onSubmit = async (values: WorkoutFormValues) => {
    try {
      const saved = await save.mutateAsync(toWorkoutRequest(values, unit))
      if (!isEdit) clearDraft()
      announceSaved(saved, unit)
      navigate('/workouts')
    } catch (error) {
      applyServerErrors(error, setError)
    }
  }

  const discardDraft = () => {
    clearDraft()
    reset(emptyWorkoutForm(today()))
  }

  if (isEdit && existing.isPending) return <p className="text-slate-500">불러오는 중…</p>
  if (isEdit && existing.isError) return <p className="text-rose-600">{existing.error.message}</p>

  const { errors } = formState

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mx-auto flex max-w-2xl flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{isEdit ? '기록 수정' : '운동 기록'}</h1>
        {!isEdit && fields.length > 0 && (
          <Button variant="ghost" className="text-xs" onClick={discardDraft}>
            새로 작성
          </Button>
        )}
      </div>

      <Card className="grid grid-cols-2 gap-3">
        <FormField id="performedAt" label="날짜" error={errors.performedAt?.message}>
          <Input id="performedAt" type="date" {...register('performedAt')} />
        </FormField>
        <FormField id="durationMin" label="운동 시간(분)" error={errors.durationMin?.message}>
          <Input id="durationMin" type="number" inputMode="numeric" {...register('durationMin')} />
        </FormField>
        <div className="col-span-2">
          <FormField id="memo" label="메모" error={errors.memo?.message}>
            <Input id="memo" placeholder="컨디션, 루틴 등" {...register('memo')} />
          </FormField>
        </div>
      </Card>

      {fields.map((field, index) => (
        <ExerciseBlock
          key={field.id}
          index={index}
          control={control}
          register={register}
          errors={errors}
          unit={unit}
          onRemove={() => remove(index)}
        />
      ))}

      {errors.exercises?.root?.message || errors.exercises?.message ? (
        <p role="alert" className="text-sm text-rose-600">
          {errors.exercises?.root?.message ?? errors.exercises?.message}
        </p>
      ) : null}

      <Button variant="secondary" onClick={() => setPickerOpen(true)}>
        + 종목 추가
      </Button>

      {errors.root && (
        <p role="alert" className="text-sm text-rose-600">
          {errors.root.message}
        </p>
      )}

      <div className="sticky bottom-20 md:bottom-4">
        <Button type="submit" className="w-full py-3 shadow-lg" loading={formState.isSubmitting}>
          {isEdit ? '수정 저장' : '기록 저장'}
        </Button>
      </div>

      {pickerOpen && (
        <ExercisePicker
          onClose={() => setPickerOpen(false)}
          onSelect={(exercise) => {
            append(newExerciseEntry(exercise) as never)
            setPickerOpen(false)
          }}
        />
      )}
    </form>
  )
}
