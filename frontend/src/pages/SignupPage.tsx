import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'
import { AuthLayout } from '@/features/auth/AuthLayout'
import { type SignupForm, signupSchema } from '@/features/auth/schemas'
import { useAuthActions } from '@/features/auth/useAuthActions'
import { applyServerErrors } from '@/lib/api/applyServerErrors'
import { authApi } from '@/lib/api/endpoints'

export function SignupPage() {
  const { signIn } = useAuthActions()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupForm>({ resolver: zodResolver(signupSchema) })

  const onSubmit = async (values: SignupForm) => {
    try {
      signIn(await authApi.signup(values))
    } catch (error) {
      applyServerErrors(error, setError, { DUPLICATE_EMAIL: 'email' })
    }
  }

  return (
    <AuthLayout
      title="회원가입"
      footer={
        <>
          이미 계정이 있나요?{' '}
          <Link to="/login" className="font-medium text-indigo-600 hover:underline">
            로그인
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <FormField id="email" label="이메일" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />
        </FormField>
        <FormField id="password" label="비밀번호 (8자 이상)" error={errors.password?.message}>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            {...register('password')}
          />
        </FormField>
        <FormField id="nickname" label="닉네임" error={errors.nickname?.message}>
          <Input id="nickname" autoComplete="nickname" aria-invalid={!!errors.nickname} {...register('nickname')} />
        </FormField>
        {errors.root && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-300">
            {errors.root.message}
          </p>
        )}
        <Button type="submit" loading={isSubmitting} className="mt-2 w-full">
          가입하기
        </Button>
      </form>
    </AuthLayout>
  )
}
