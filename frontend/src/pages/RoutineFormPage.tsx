import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { FormProvider, useFieldArray, useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import {
  emptyRoutineForm,
  type RoutineFormInput,
  type RoutineFormValues,
  routineFormSchema,
  toExerciseEntries,
  toRoutineRequest,
} from '@/features/routine/routineForm'
import { useRoutine, useSaveRoutine } from '@/features/routine/useRoutines'
import { toast } from '@/features/toast/toastStore'
import { useUnit } from '@/features/user/useMe'
import { ExerciseBlock } from '@/features/workout/ExerciseBlock'
import { ExercisePicker } from '@/features/workout/ExercisePicker'
import { newExerciseEntry } from '@/features/workout/workoutForm'
import { applyServerErrors } from '@/lib/api/applyServerErrors'

export function RoutineFormPage() {
  const params = useParams()
  const id = params.id ? Number(params.id) : undefined
  const isEdit = id !== undefined
  const navigate = useNavigate()
  const unit = useUnit()
  const [pickerOpen, setPickerOpen] = useState(false)
  const existing = useRoutine(id)
  const save = useSaveRoutine(id)

  const form = useForm<RoutineFormInput, unknown, RoutineFormValues>({
    resolver: zodResolver(routineFormSchema),
    defaultValues: emptyRoutineForm,
  })
  const { register, control, handleSubmit, reset, setError, formState } = form
  const { fields, append, remove } = useFieldArray({ control, name: 'exercises' })

  useEffect(() => {
    if (existing.data) reset({ name: existing.data.name, exercises: toExerciseEntries(existing.data, unit) })
  }, [existing.data, unit, reset])

  const onSubmit = async (values: RoutineFormValues) => {
    try {
      const routine = await save.mutateAsync(toRoutineRequest(values, unit))
      toast({ kind: 'success', title: '루틴을 저장했습니다.', description: routine.name })
      navigate('/routines')
    } catch (error) {
      applyServerErrors(error, setError, { DUPLICATE_ROUTINE: 'name' })
    }
  }

  if (isEdit && existing.isPending) return <p className="text-slate-500">불러오는 중…</p>
  if (isEdit && existing.isError) return <p className="text-rose-600">{existing.error.message}</p>

  const { errors } = formState
  const exercisesError = errors.exercises?.root?.message ?? errors.exercises?.message

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mx-auto flex max-w-2xl flex-col gap-4">
        <h1 className="text-2xl font-bold">{isEdit ? '루틴 수정' : '새 루틴'}</h1>

        <Card>
          <FormField id="name" label="루틴 이름" error={errors.name?.message}>
            <Input id="name" placeholder="상체 A" aria-invalid={!!errors.name} {...register('name')} />
          </FormField>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            무게를 비워 두면 기록할 때 직접 입력합니다.
          </p>
        </Card>

        {fields.map((field, index) => (
          <ExerciseBlock key={field.id} index={index} unit={unit} trackDone={false} onRemove={() => remove(index)} />
        ))}

        {exercisesError && (
          <p role="alert" className="text-sm text-rose-600">
            {exercisesError}
          </p>
        )}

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
            루틴 저장
          </Button>
        </div>

        {pickerOpen && (
          <ExercisePicker
            onClose={() => setPickerOpen(false)}
            onSelect={(exercise) => {
              append(newExerciseEntry(exercise))
              setPickerOpen(false)
            }}
          />
        )}
      </form>
    </FormProvider>
  )
}
