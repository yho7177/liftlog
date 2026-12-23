import type { RouteObject } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { GuestOnly, RequireAuth } from '@/features/auth/RouteGuards'
import { DashboardPage } from '@/pages/DashboardPage'
import { ExerciseDetailPage } from '@/pages/ExerciseDetailPage'
import { GoalsPage } from '@/pages/GoalsPage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RoutineFormPage } from '@/pages/RoutineFormPage'
import { RoutinesPage } from '@/pages/RoutinesPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { SignupPage } from '@/pages/SignupPage'
import { WorkoutFormPage } from '@/pages/WorkoutFormPage'
import { WorkoutsPage } from '@/pages/WorkoutsPage'

export const routes: RouteObject[] = [
  {
    element: <GuestOnly />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'workouts', element: <WorkoutsPage /> },
          { path: 'workouts/new', element: <WorkoutFormPage /> },
          { path: 'workouts/:id', element: <WorkoutFormPage /> },
          { path: 'routines', element: <RoutinesPage /> },
          { path: 'routines/new', element: <RoutineFormPage /> },
          { path: 'routines/:id', element: <RoutineFormPage /> },
          { path: 'exercises', element: <ExerciseDetailPage /> },
          { path: 'exercises/:id', element: <ExerciseDetailPage /> },
          { path: 'goals', element: <GoalsPage /> },
          { path: 'settings', element: <SettingsPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]
