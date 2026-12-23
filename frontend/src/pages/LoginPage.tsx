import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { AuthLayout } from '@/features/auth/AuthLayout'
import { DEMO_ACCOUNT } from '@/features/auth/demo'
import { type LoginForm, loginSchema } from '@/features/auth/schemas'
import { useAuthActions } from '@/features/auth/useAuthActions'
import { applyServerErrors } from '@/lib/api/applyServerErrors'
import { authApi } from '@/lib/api/endpoints'

export function LoginPage() {
  const { signIn } = useAuthActions()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (values: LoginForm) => {
    try {
      signIn(await authApi.login(values))
    } catch (error) {
      applyServerErrors(error, setError)
    }
  }

  return (
    <AuthLayout
      title="로그인"
      footer={
        <>
          계정이 없나요?{' '}
          <Link to="/signup" className="font-medium text-indigo-600 hover:underline">
            회원가입
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <FormField id="email" label="이메일" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />
        </FormField>
        <FormField id="password" label="비밀번호" error={errors.password?.message}>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            {...register('password')}
          />
        </FormField>
        {errors.root && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-300">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" loading={isSubmitting} className="mt-2 w-full">
          로그인
        </Button>
        <Button
          variant="secondary"
          disabled={isSubmitting}
          className="w-full"
          onClick={() => void onSubmit({ ...DEMO_ACCOUNT })}
        >
          데모 계정으로 둘러보기
        </Button>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60">
          <dt className="text-slate-500 dark:text-slate-400">데모 이메일</dt>
          <dd className="font-mono select-all">{DEMO_ACCOUNT.email}</dd>
          <dt className="text-slate-500 dark:text-slate-400">비밀번호</dt>
          <dd className="font-mono select-all">{DEMO_ACCOUNT.password}</dd>
          <dd className="col-span-2 pt-1 text-slate-500 dark:text-slate-400">데모 데이터는 매일 오전 9시 10분에 초기화됩니다.</dd>
        </dl>
      </form>
    </AuthLayout>
  )
}
