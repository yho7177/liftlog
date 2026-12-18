import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { authApi } from '@/lib/api/endpoints'
import type { TokenResponse } from '@/lib/api/types'
import { useAuthStore } from './authStore'

export function useAuthActions() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const signIn = ({ accessToken }: TokenResponse) => {
    queryClient.clear()
    useAuthStore.getState().setAccessToken(accessToken)
  }

  const signOut = async () => {
    await authApi.logout().catch(() => undefined)
    useAuthStore.getState().clear()
    queryClient.clear()
    navigate('/login', { replace: true })
  }

  return { signIn, signOut }
}
