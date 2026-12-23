import { useAuthStore } from '@/features/auth/authStore'
import type { ErrorResponse, TokenResponse } from './types'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fieldErrors: NonNullable<ErrorResponse['fieldErrors']>

  constructor(status: number, body: Partial<ErrorResponse> | null) {
    super(body?.message ?? `요청에 실패했습니다. (${status})`)
    this.status = status
    this.code = body?.code ?? 'UNKNOWN'
    this.fieldErrors = body?.fieldErrors ?? []
  }
}

type Query = Record<string, string | number | boolean | null | undefined>

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  query?: Query
  body?: unknown
  /** false면 401에서 토큰 재발급을 시도하지 않는다 (인증 API 자체). */
  retryOnUnauthorized?: boolean
}

let refreshing: Promise<string | null> | null = null

/** 동시에 여러 요청이 401을 받아도 재발급 요청은 한 번만 보낸다. */
export function refreshAccessToken(): Promise<string | null> {
  refreshing ??= (async () => {
    try {
      const res = await send('/api/auth/refresh', { method: 'POST' }, null)
      if (!res.ok) {
        useAuthStore.getState().clear()
        return null
      }
      const { accessToken } = (await res.json()) as TokenResponse
      useAuthStore.getState().setAccessToken(accessToken)
      return accessToken
    } catch {
      // 네트워크 오류는 세션 만료가 아니므로 로그아웃시키지 않는다
      useAuthStore.getState().connectionFailed()
      return null
    } finally {
      refreshing = null
    }
  })()
  return refreshing
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', query, body, retryOnUnauthorized = true } = options
  const url = path + toQueryString(query)
  const init: RequestInit = {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  }

  let res = await send(url, init, useAuthStore.getState().accessToken)
  if (res.status === 401 && retryOnUnauthorized) {
    const token = await refreshAccessToken()
    if (token) res = await send(url, init, token)
  }

  if (res.status === 204) return undefined as T
  const data: unknown = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, data as Partial<ErrorResponse> | null)
  return data as T
}

function send(url: string, init: RequestInit, token: string | null) {
  const headers: Record<string, string> = {}
  if (init.body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`
  return fetch(BASE_URL + url, { ...init, headers, credentials: 'include' })
}

function toQueryString(query?: Query): string {
  if (!query) return ''
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value))
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}
