import type { ReactNode } from 'react'
import { Inbox } from 'lucide-react'
import { Button } from './Button'
import { useI18n } from '@/context/I18nContext'

export interface EmptyStateProps {
  title?: string
  description?: string
  icon?: ReactNode
  actionLabel?: string
  onAction?: () => void
  className?: string
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  const { t } = useI18n()

  return (
    <div
      role="status"
      className={`glass-panel flex flex-col items-center justify-center rounded-3xl px-6 py-12 text-center ${className ?? ''}`}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-cyan/25 bg-brand-blue/10 text-brand-cyan">
        {icon ?? <Inbox className="h-7 w-7" aria-hidden="true" />}
      </div>
      <h3 className="mt-5 text-lg font-bold text-content-primary">{title ?? t('common.emptyTitle')}</h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-content-secondary">
        {description ?? t('common.emptyDescription')}
      </p>
      {actionLabel && onAction ? (
        <Button className="mt-6" onClick={onAction} variant="secondary">
          {actionLabel}
        </Button>
      ) : null}
    </div>
  )
}
