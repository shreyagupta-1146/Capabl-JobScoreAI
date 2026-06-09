import { useState, useCallback } from 'react'

export type ToastType = 'success' | 'error' | 'info' | 'warn'

export interface Toast {
  id: string
  message: string
  type: ToastType
}

let external: ((t: Omit<Toast, 'id'>) => void) | null = null

export function useToastProvider() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const add = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).slice(2)
    setToasts(prev => [...prev, { ...t, id }])
    setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), 4000)
  }, [])

  external = add

  const remove = useCallback((id: string) => {
    setToasts(prev => prev.filter(x => x.id !== id))
  }, [])

  return { toasts, remove }
}

export function useToast() {
  return {
    success: (message: string) => external?.({ message, type: 'success' }),
    error: (message: string) => external?.({ message, type: 'error' }),
    info: (message: string) => external?.({ message, type: 'info' }),
    warn: (message: string) => external?.({ message, type: 'warn' }),
  }
}
