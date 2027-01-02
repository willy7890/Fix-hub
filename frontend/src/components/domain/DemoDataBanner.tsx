import { Database } from 'lucide-react'
import { useI18n } from '@/context/I18nContext'

export function DemoDataBanner({ live }: { live: boolean }) {
  const { t } = useI18n()
  if (live) return null
  return (
    <div
      role="status"
      className="mb-6 flex items-center gap-2.5 rounded-2xl border border-brand-cyan/20 bg-info-soft/70 px-4 py-2.5 text-xs text-content-secondary"
    >
      <Database className="h-4 w-4 shrink-0 text-info" aria-hidden="true" />
      <span>{t('common.demoDataNotice')}</span>
    </div>
  )
}
