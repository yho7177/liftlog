import { create } from 'zustand'

export type ToastKind = 'success' | 'record'

export interface Toast {
  id: number
  kind: ToastKind
  title: string
  description?: string
}

interface ToastState {
  toasts: Toast[]
  show: (toast: Omit<Toast, 'id'>) => void
  dismiss: (id: number) => void
}

export const TOAST_DURATION_MS = 5_000
let nextId = 1

export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],
  show: (toast) => {
    const id = nextId++
    set({ toasts: [...get().toasts, { ...toast, id }] })
    setTimeout(() => get().dismiss(id), TOAST_DURATION_MS)
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((toast) => toast.id !== id) }),
}))

export const toast = (value: Omit<Toast, 'id'>) => useToastStore.getState().show(value)
