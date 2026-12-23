import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { applyServerErrors } from '@/lib/api/applyServerErrors'
import type { Unit } from '@/lib/api/types'
import { fromKg, toKg, unitLabel } from '@/lib/units'
import { targetWeightSchema, type TargetWeightInput, type TargetWeightValues } from './goalForm'
import { useSetExerciseGoal } from './useGoals'

interface ExerciseGoalDialogProps {
  exercise: { id: number; name: string }
  /** 수정할 때 현재 목표 */
  targetWeightKg?: number
  unit: Unit
  onClose: () => void
}

export function ExerciseGoalDialog({ exercise, targetWeightKg, unit, onClose }: ExerciseGoalDialogProps) {
  const save = useSetExerciseGoal()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TargetWeightInput, unknown, TargetWeightValues>({
    resolver: zodResolver(targetWeightSchema),
    defaultValues: { weight: targetWeightKg === undefined ? '' : fromKg(targetWeightKg, unit) },
  })

  const onSubmit = async ({ weight }: TargetWeightValues) => {
    try {
      await save.mutateAsync({ exerciseId: exercise.id, targetWeightKg: toKg(weight, unit) })
      onClose()
    } catch (error) {
      applyServerErrors(error, setError)
    }
  }

  return (
    <Dialog title={`${exercise.name} 목표`} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <FormField id="targetWeight" label={`목표 무게 (${unitLabel(unit)})`} error={errors.weight?.message}>
          <Input
            id="targetWeight"
            type="number"
            inputMode="decimal"
            step="any"
            autoFocus
            aria-invalid={!!errors.weight}
            aria-describedby={errors.weight ? 'targetWeight-error' : undefined}
            {...register('weight')}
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
