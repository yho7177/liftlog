import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { useAuthActions } from '@/features/auth/useAuthActions'
import { InstallCard } from '@/features/pwa/InstallCard'
import { SegmentedControl } from '@/features/stats/SegmentedControl'
import { formatRemaining, REST_PRESETS, useRestTimer } from '@/features/rest-timer/restTimerStore'
import { useThemeStore, type ThemePreference } from '@/features/theme/themeStore'
import { useMe } from '@/features/user/useMe'
import { profileSchema, type ProfileForm } from '@/features/user/profileSchema'
import { useUpdateMe } from '@/features/user/useUpdateMe'
import { applyServerErrors } from '@/lib/api/applyServerErrors'
import type { Unit } from '@/lib/api/types'

const UNIT_OPTIONS: { value: Unit; label: string }[] = [
  { value: 'KG', label: 'kg' },
  { value: 'LB', label: 'lb' },
]

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: '시스템' },
  { value: 'light', label: '라이트' },
  { value: 'dark', label: '다크' },
]

export function SettingsPage() {
  const { data: me } = useMe()
  const update = useUpdateMe()
  const { signOut } = useAuthActions()
  const theme = useThemeStore((state) => state.preference)
  const setTheme = useThemeStore((state) => state.setPreference)
  const restSec = useRestTimer((state) => state.durationSec)
  const setRestSec = useRestTimer((state) => state.setDuration)
  const [saved, setSaved] = useState(false)

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { nickname: '', unit: 'KG' },
  })
  const { register, handleSubmit, reset, setError, setValue, formState } = form
  const unit = useWatch({ control: form.control, name: 'unit' })

  useEffect(() => {
    if (me) reset({ nickname: me.nickname, unit: me.unit })
  }, [me, reset])

  const onSubmit = handleSubmit((values) =>
    update.mutateAsync(values).then(
      (user) => {
        reset({ nickname: user.nickname, unit: user.unit })
        setSaved(true)
      },
      (error) => applyServerErrors(error, setError),
    ),
  )

  return (
    <section className="mx-auto flex max-w-xl flex-col gap-4">
      <h1 className="text-2xl font-bold">설정</h1>

      <Card>
        <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
          <h2 className="font-semibold">프로필</h2>
          <FormField id="email" label="이메일">
            <Input id="email" value={me?.email ?? ''} disabled readOnly />
          </FormField>
          <FormField id="nickname" label="닉네임" error={formState.errors.nickname?.message}>
            <Input
              id="nickname"
              aria-invalid={!!formState.errors.nickname}
              aria-describedby={formState.errors.nickname ? 'nickname-error' : undefined}
              {...register('nickname', { onChange: () => setSaved(false) })}
            />
          </FormField>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">무게 단위</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">저장된 기록은 kg 기준이며 표시만 변환됩니다.</p>
            </div>
            <SegmentedControl
              label="무게 단위"
              value={unit}
              options={UNIT_OPTIONS}
              onChange={(value) => {
                setValue('unit', value, { shouldDirty: true })
                setSaved(false)
              }}
            />
          </div>
          {formState.errors.root && (
            <p role="alert" className="text-sm text-rose-600">
              {formState.errors.root.message}
            </p>
          )}
          <div className="flex items-center justify-end gap-3">
            {saved && !formState.isDirty && (
              <p role="status" className="text-sm text-emerald-600">
                저장했습니다.
              </p>
            )}
            <Button type="submit" loading={update.isPending} disabled={!formState.isDirty}>
              저장
            </Button>
          </div>
        </form>
      </Card>

      <Card className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">기본 휴식 시간</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">세트 완료 체크 시 이 시간으로 타이머가 시작됩니다.</p>
        </div>
        <SegmentedControl
          label="기본 휴식 시간"
          value={String(restSec)}
          options={REST_PRESETS.map((sec) => ({ value: String(sec), label: formatRemaining(sec * 1000) }))}
          onChange={(value) => setRestSec(Number(value))}
        />
      </Card>

      <Card className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold">테마</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">이 브라우저에 저장됩니다.</p>
        </div>
        <SegmentedControl label="테마" value={theme} options={THEME_OPTIONS} onChange={setTheme} />
      </Card>

      <InstallCard />

      <Card className="flex items-center justify-between">
        <h2 className="font-semibold">로그아웃</h2>
        <Button variant="secondary" onClick={() => void signOut()}>
          로그아웃
        </Button>
      </Card>
    </section>
  )
}
