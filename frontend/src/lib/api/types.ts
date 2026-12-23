import type { components } from './schema'

type Schemas = components['schemas']

export type TokenResponse = Schemas['TokenResponse']
export type SignupRequest = Schemas['SignupRequest']
export type LoginRequest = Schemas['LoginRequest']
export type User = Schemas['UserResponse']
export type UpdateUserRequest = Schemas['UpdateUserRequest']
export type Unit = User['unit']

export type Exercise = Schemas['ExerciseResponse']
export type BodyPart = Exercise['bodyPart']
export type CreateExerciseRequest = Schemas['CreateExerciseRequest']

export type WorkoutRequest = Schemas['WorkoutRequest']
export type Workout = Schemas['WorkoutDetail']
export type WorkoutPage = Schemas['WorkoutPage']
export type SavedWorkout = Schemas['SavedWorkout']
export type NewRecord = Schemas['NewRecord']

export type Routine = Schemas['RoutineDetail']
export type RoutineRequest = Schemas['RoutineRequest']

export type GoalOverview = Schemas['GoalOverview']
export type ExerciseGoalProgress = Schemas['ExerciseGoalProgress']
export type WeeklyGoalRequest = Schemas['WeeklyGoalRequest']
export type ExerciseGoalRequest = Schemas['ExerciseGoalRequest']

export type StatsSummary = Schemas['Summary']
export type VolumePoint = Schemas['VolumePoint']
export type BodyPartShare = Schemas['BodyPartShare']
export type HeatmapDay = Schemas['HeatmapDay']
export type ProgressPoint = Schemas['ProgressPoint']

export interface ErrorResponse {
  code: string
  message: string
  fieldErrors?: { field: string; reason: string }[]
}
