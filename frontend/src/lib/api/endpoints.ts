import { api } from './client'
import type {
  BodyPart,
  BodyPartShare,
  CreateExerciseRequest,
  Exercise,
  ExerciseGoalRequest,
  GoalOverview,
  HeatmapDay,
  LoginRequest,
  ProgressPoint,
  Routine,
  RoutineRequest,
  SavedWorkout,
  SignupRequest,
  StatsSummary,
  TokenResponse,
  UpdateUserRequest,
  User,
  VolumePoint,
  WeeklyGoalRequest,
  Workout,
  WorkoutPage,
  WorkoutRequest,
} from './types'

export interface DateRange {
  from: string
  to: string
}

export const authApi = {
  signup: (body: SignupRequest) =>
    api<TokenResponse>('/api/auth/signup', { method: 'POST', body, retryOnUnauthorized: false }),
  login: (body: LoginRequest) =>
    api<TokenResponse>('/api/auth/login', { method: 'POST', body, retryOnUnauthorized: false }),
  logout: () => api<void>('/api/auth/logout', { method: 'POST', retryOnUnauthorized: false }),
}

export const userApi = {
  me: () => api<User>('/api/me'),
  update: (body: UpdateUserRequest) => api<User>('/api/me', { method: 'PATCH', body }),
}

export const exerciseApi = {
  search: (params: { q?: string; bodyPart?: BodyPart }) => api<Exercise[]>('/api/exercises', { query: params }),
  create: (body: CreateExerciseRequest) => api<Exercise>('/api/exercises', { method: 'POST', body }),
  progress: (id: number, range: '1m' | '3m' | '1y') =>
    api<ProgressPoint[]>(`/api/exercises/${id}/progress`, { query: { range } }),
}

export const workoutApi = {
  list: (params: { cursor?: number | null; size?: number }) => api<WorkoutPage>('/api/workouts', { query: params }),
  get: (id: number) => api<Workout>(`/api/workouts/${id}`),
  create: (body: WorkoutRequest) => api<SavedWorkout>('/api/workouts', { method: 'POST', body }),
  update: (id: number, body: WorkoutRequest) =>
    api<SavedWorkout>(`/api/workouts/${id}`, { method: 'PUT', body }),
  remove: (id: number) => api<void>(`/api/workouts/${id}`, { method: 'DELETE' }),
}

export const routineApi = {
  list: () => api<Routine[]>('/api/routines'),
  get: (id: number) => api<Routine>(`/api/routines/${id}`),
  create: (body: RoutineRequest) => api<Routine>('/api/routines', { method: 'POST', body }),
  update: (id: number, body: RoutineRequest) => api<Routine>(`/api/routines/${id}`, { method: 'PUT', body }),
  remove: (id: number) => api<void>(`/api/routines/${id}`, { method: 'DELETE' }),
}

export const goalApi = {
  overview: () => api<GoalOverview>('/api/goals'),
  setWeekly: (body: WeeklyGoalRequest) => api<void>('/api/goals/weekly', { method: 'PUT', body }),
  clearWeekly: () => api<void>('/api/goals/weekly', { method: 'DELETE' }),
  setExercise: (exerciseId: number, body: ExerciseGoalRequest) =>
    api<void>(`/api/goals/exercises/${exerciseId}`, { method: 'PUT', body }),
  removeExercise: (exerciseId: number) => api<void>(`/api/goals/exercises/${exerciseId}`, { method: 'DELETE' }),
}

export const statsApi = {
  summary: (range: DateRange) => api<StatsSummary>('/api/stats/summary', { query: { ...range } }),
  volume: (range: DateRange & { period: 'week' | 'month' }) =>
    api<VolumePoint[]>('/api/stats/volume', { query: { ...range } }),
  bodyParts: (range: DateRange) => api<BodyPartShare[]>('/api/stats/body-parts', { query: { ...range } }),
  heatmap: (year: number) => api<HeatmapDay[]>('/api/stats/heatmap', { query: { year } }),
}
