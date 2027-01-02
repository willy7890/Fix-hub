import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import { cn } from '@/utils/cn'
import { useI18n } from '@/context/I18nContext'

export type ToastVariant = 'success' | 'error' | 'info' | 'warning'

export interface ToastMessage {
  id: string
  variant: ToastVariant
  title: string
  description?: string
  duration?: number
}

interface ToastContextValue {
  push: (toast: Omit<ToastMessage, 'id'>) => string
  dismiss: (id: string) => void
  success: (title: string, description?: string) => string
  error: (title: string, description?: string) => string
  info: (title: string, description?: string) => string
  warning: (title: string, description?: string) => string
}

const ToastContext = createContext<ToastContextValue | null>(null)

const variantStyles: Record<ToastVariant, { border: string; icon: typeof CheckCircle2; iconColor: string }> = {
  success: {
    border: 'border-l-emerald-500',
    icon: CheckCircle2,
    iconColor: 'text-success',
  },
  error: {
    border: 'border-l-rose-500',
    icon: AlertCircle,
    iconColor: 'text-danger',
  },
  warning: {
    border: 'border-l-amber-500',
    icon: TriangleAlert,
    iconColor: 'text-warning',
  },
  info: {
    border: 'border-l-sky-500',
    icon: Info,
    iconColor: 'text-info',
  },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const { t } = useI18n()

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const push = useCallback(
    (toast: Omit<ToastMessage, 'id'>): string => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
      setToasts((current) => [...current.slice(-4), { ...toast, id }])
      const duration = toast.duration ?? 4500
      if (duration > 0) {
        window.setTimeout(() => dismiss(id), duration)
      }
      return id
    },
    [dismiss],
  )

  const value = useMemo<ToastContextValue>(
    () => ({
      push,
      dismiss,
      success: (title, description) => push({ variant: 'success', title, description }),
      error: (title, description) => push({ variant: 'error', title, description }),
      info: (title, description) => push({ variant: 'info', title, description }),
      warning: (title, description) => push({ variant: 'warning', title, description }),
    }),
    [push, dismiss],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            aria-live="polite"
            aria-atomic="false"
            className="pointer-events-none fixed inset-x-4 bottom-20 z-[100] flex flex-col items-end gap-3 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[390px]"
          >
            <AnimatePresence initial={false}>
              {toasts.map((toast) => {
                const meta = variantStyles[toast.variant]
                const Icon = meta.icon
                return (
                  <motion.div
                    key={toast.id}
                    layout
                    initial={{ opacity: 0, y: 18, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 24, scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    role={toast.variant === 'error' ? 'alert' : 'status'}
                    className={cn(
                      'glass-panel-strong pointer-events-auto flex w-full items-start gap-3 rounded-2xl border-l-4 p-4',
                      meta.border,
                    )}
                  >
                    <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', meta.iconColor)} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-content-primary">{toast.title}</p>
                      {toast.description ? (
                        <p className="mt-1 text-xs leading-relaxed text-content-secondary">{toast.description}</p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => dismiss(toast.id)}
                      aria-label={t('common.close')}
                      className="rounded-lg p-1 text-content-muted transition-colors hover:bg-white/10 hover:text-content-primary"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within ToastProvider')
  return context
}
