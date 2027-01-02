import type { ReactNode } from 'react'
import { RotateCcw, ShieldAlert } from 'lucide-react'
import { Button } from './Button'
import { useI18n } from '@/context/I18nContext'

export interface ErrorStateProps {
  title?: string
  message?: string
  onRetry?: () => void
  icon?: ReactNode
  className?: string
}

export function ErrorState({ title, message, onRetry, icon, className }: ErrorStateProps) {
  const { t } = useI18n()

  return (
    <div
      role="alert"
      className={`glass-panel flex flex-col items-center justify-center rounded-3xl border-rose-400/25 px-6 py-12 text-center ${className ?? ''}`}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/30 bg-rose-400/10 text-rose-400">
        {icon ?? <ShieldAlert className="h-7 w-7" aria-hidden="true" />}
      </div>
      <h3 className="mt-5 text-lg font-bold text-content-primary">{title ?? t('common.errorTitle')}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-content-secondary">
        {message ?? t('common.unexpectedError')}
      </p>
      {onRetry ? (
        <Button className="mt-6" variant="secondary" onClick={onRetry} leftIcon={<RotateCcw className="h-4 w-4" />}>
          {t('common.retry')}
        </Button>
      ) : null}
    </div>
  )
}
