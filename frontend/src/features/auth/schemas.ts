import { z } from 'zod'

export const loginSchema = z.object({
  email: z.email('이메일 형식이 아닙니다.'),
  password: z.string().min(1, '비밀번호를 입력해 주세요.'),
})

export const signupSchema = z.object({
  email: z.email('이메일 형식이 아닙니다.').max(255),
  password: z.string().min(8, '8자 이상 입력해 주세요.').max(64, '64자 이하로 입력해 주세요.'),
  nickname: z.string().trim().min(1, '닉네임을 입력해 주세요.').max(50, '50자 이하로 입력해 주세요.'),
})

export type LoginForm = z.infer<typeof loginSchema>
export type SignupForm = z.infer<typeof signupSchema>
