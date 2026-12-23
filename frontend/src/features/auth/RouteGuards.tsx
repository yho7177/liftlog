import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { FullPageSpinner } from '@/components/ui/Spinner'
import { refreshAccessToken } from '@/lib/api/client'
import { useAuthStore } from './authStore'
import { ConnectionError } from './ConnectionError'

/** 첫 진입 시 Refresh 쿠키로 세션 복구를 시도한다. */
function useRestoreSession() {
  const status = useAuthStore((s) => s.status)
  useEffect(() => {
    if (status === 'unknown') void refreshAccessToken()
  }, [status])
  return status
}

export function RequireAuth() {
  const status = useRestoreSession()
  const location = useLocation()

  if (status === 'unknown') return <FullPageSpinner />
  if (status === 'unreachable') return <ConnectionError />
  if (status === 'anonymous') return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

/** 로그인 상태면 원래 가려던 페이지(없으면 대시보드)로 보낸다. 로그인 성공 직후 이동도 여기서 처리. */
export function GuestOnly() {
  const status = useRestoreSession()
  const location = useLocation()

  if (status === 'unknown') return <FullPageSpinner />
  if (status === 'unreachable') return <ConnectionError />
  if (status === 'authenticated') {
    const from = (location.state as { from?: string } | null)?.from ?? '/'
    return <Navigate to={from} replace />
  }
  return <Outlet />
}
