import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { WorkoutFormInput } from './workoutForm'

interface DraftState {
  draft: WorkoutFormInput | null
  save: (draft: WorkoutFormInput) => void
  clear: () => void
}

/** 작성 중인 새 기록. 새로고침이나 화면 이탈 후에도 이어서 작성할 수 있도록 localStorage에 보관. */
export const useWorkoutDraft = create<DraftState>()(
  persist(
    (set) => ({
      draft: null,
      save: (draft) => set({ draft }),
      clear: () => set({ draft: null }),
    }),
    { name: 'liftlog:workout-draft' },
  ),
)
