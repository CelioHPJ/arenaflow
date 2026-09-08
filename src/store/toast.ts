import { create } from 'zustand'

export type ToastTone = 'ok' | 'info' | 'warn' | 'danger'

export interface Toast {
  id: number
  title: string
  description?: string
  tone: ToastTone
}

interface ToastState {
  toasts: Toast[]
  push: (t: Omit<Toast, 'id'> & { duration?: number }) => void
  dismiss: (id: number) => void
}

let seq = 0

export const useToast = create<ToastState>((set, get) => ({
  toasts: [],
  push: ({ duration = 4200, ...t }) => {
    const id = ++seq
    set((s) => ({ toasts: [...s.toasts, { ...t, id }] }))
    window.setTimeout(() => get().dismiss(id), duration)
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

/** Atalho para não repetir `useToast.getState().push` em todo lugar. */
export const toast = {
  ok: (title: string, description?: string) =>
    useToast.getState().push({ title, description, tone: 'ok' }),
  info: (title: string, description?: string) =>
    useToast.getState().push({ title, description, tone: 'info' }),
  warn: (title: string, description?: string) =>
    useToast.getState().push({ title, description, tone: 'warn' }),
  danger: (title: string, description?: string) =>
    useToast.getState().push({ title, description, tone: 'danger' }),
}
