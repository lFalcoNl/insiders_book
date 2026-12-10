import { create } from 'zustand'

export type ToastTone = 'success' | 'error'

export type Toast = {
  id: number
  tone: ToastTone
  message: string
}

type ToastState = {
  toasts: Toast[]
  show: (tone: ToastTone, message: string) => void
  dismiss: (id: number) => void
}

const MAX_TOASTS = 3
const DISMISS_AFTER_MS = 4500

let nextId = 1

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  show: (tone, message) => {
    const id = nextId++
    set((state) => ({ toasts: [...state.toasts, { id, tone, message }].slice(-MAX_TOASTS) }))
    setTimeout(() => get().dismiss(id), DISMISS_AFTER_MS)
  },
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}))

export const toast = {
  success: (message: string) => useToastStore.getState().show('success', message),
  error: (message: string) => useToastStore.getState().show('error', message),
}
