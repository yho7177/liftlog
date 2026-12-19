import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { useAuthStore } from '@/features/auth/authStore'
import { useToastStore } from '@/features/toast/toastStore'
import { useWorkoutDraft } from '@/features/workout/draftStore'
import { server } from './server'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  server.resetHandlers()
  cleanup()
  useAuthStore.setState({ accessToken: null, status: 'unknown' })
  useToastStore.setState({ toasts: [] })
  useWorkoutDraft.setState({ draft: null })
  localStorage.clear()
})
afterAll(() => server.close())
