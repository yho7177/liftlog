import { z } from 'zod'

export const profileSchema = z.object({
  nickname: z.string().trim().min(1, '닉네임을 입력해 주세요.').max(50, '50자 이하로 입력해 주세요.'),
  unit: z.enum(['KG', 'LB']),
})

export type ProfileForm = z.infer<typeof profileSchema>
