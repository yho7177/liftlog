import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { toast } from '@/features/toast/toastStore'
import type { WorkoutFormValues } from '@/features/workout/workoutForm'
import { applyServerErrors } from '@/lib/api/applyServerErrors'
import type { Unit } from '@/lib/api/types'
import { type RoutineNameForm, routineNameSchema, toRoutineRequest } from './routineForm'
import { useSaveRoutine } from './useRoutines'

interface SaveRoutineDialogProps {
  exercises: WorkoutFormValues['exercises']
  unit: Unit
  onClose: () => void
}

/** 작성 중인 기록의 종목과 세트를 새 루틴으로 저장한다. */
export function SaveRoutineDialog({ exercises, unit, onClose }: SaveRoutineDialogProps) {
  const save = useSaveRoutine()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RoutineNameForm>({ resolver: zodResolver(routineNameSchema), defaultValues: { name: '' } })

  const onSubmit = async ({ name }: RoutineNameForm) => {
    try {
      const routine = await save.mutateAsync(toRoutineRequest({ name, exercises }, unit))
      toast({ kind: 'success', title: '루틴을 저장했습니다.', description: routine.name })
      onClose()
    } catch (error) {
      applyServerErrors(error, setError, { DUPLICATE_ROUTINE: 'name' })
    }
  }

  return (
    <Dialog title="루틴으로 저장" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <FormField id="routineName" label="루틴 이름" error={errors.name?.message}>
          <Input
            id="routineName"
            autoFocus
            placeholder="상체 A"
            aria-invalid={!!errors.name}
            {...register('name')}
          />
        </FormField>
        {errors.root && (
          <p role="alert" className="text-sm text-rose-600">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" loading={isSubmitting}>
          저장
        </Button>
      </form>
    </Dialog>
  )
}
