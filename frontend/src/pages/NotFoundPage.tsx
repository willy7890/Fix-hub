import { useNavigate } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { useI18n } from '@/context/I18nContext'
import { EmptyState } from '@/components/ui'

export function NotFoundPage() {
  const { t } = useI18n()
  const navigate = useNavigate()

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <EmptyState
        icon={<Compass className="h-7 w-7" aria-hidden="true" />}
        title="404 — Page not found"
        description={t('common.emptyDescription')}
        actionLabel={t('nav.home')}
        onAction={() => navigate('/')}
      />
    </div>
  )
}
