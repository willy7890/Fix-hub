import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { DemoDataBanner } from '@/components/domain/DemoDataBanner'
import { RecommendationCard } from '@/components/domain/RecommendationCard'
import { EmptyState, Skeleton, Tabs, useToast } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useI18n } from '@/context/I18nContext'
import { dataService } from '@/services/dataService'
import type { TranslationKey } from '@/i18n/dictionary'
import type { RecommendationFeedback, RecommendationItemDTO, RecommendationSection } from '@/types/domain'

const SECTIONS: Array<{ id: RecommendationSection; key: TranslationKey }> = [
  { id: 'RECOMMENDED_FOR_YOU', key: 'rec.recommendedForYou' },
  { id: 'POPULAR_NEARBY', key: 'rec.popularNearby' },
  { id: 'TRENDING_SERVICES', key: 'rec.trendingServices' },
  { id: 'RELATED_SERVICES', key: 'rec.relatedServices' },
  { id: 'MAINTENANCE_REMINDERS', key: 'rec.maintenanceReminders' },
]

export function RecommendationsPage() {
  const { t } = useI18n()
  const { token } = useAuth()
  const toast = useToast()

  const [items, setItems] = useState<RecommendationItemDTO[]>([])
  const [live, setLive] = useState(false)
  const [loading, setLoading] = useState(true)
  const [activeSection, setActiveSection] = useState<RecommendationSection | 'ALL'>('ALL')

  useEffect(() => {
    let active = true
    setLoading(true)
    dataService
      .getRecommendations(token)
      .then((result) => {
        if (!active) return
        setItems(result.data)
        setLive(result.live)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  const visibleItems = useMemo(
    () => (activeSection === 'ALL' ? items : items.filter((item) => item.section === activeSection)),
    [items, activeSection],
  )

  const handleFeedback = async (id: string, feedback: RecommendationFeedback) => {
    setItems((current) => current.filter((item) => item.id !== id))
    const result = await dataService.submitRecommendationFeedback(id, feedback, token)
    toast.success(t('rec.feedbackRecorded'), result.live ? undefined : t('common.demoDataNotice'))
  }

  return (
    <section aria-labelledby="recommendations-heading" className="space-y-7">
      <div>
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-brand-cyan">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {t('rec.title')}
        </p>
        <h1 id="recommendations-heading" className="mt-1 text-3xl font-extrabold tracking-tight text-content-primary sm:text-4xl">
          {t('rec.title')}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-content-secondary">{t('rec.subtitle')}</p>
      </div>

      <DemoDataBanner live={live} />

      <Tabs
        ariaLabel={t('rec.title')}
        value={activeSection}
        onChange={(id) => setActiveSection(id as RecommendationSection | 'ALL')}
        tabs={[
          { id: 'ALL', label: t('discover.allCategories') },
          ...SECTIONS.map((section) => ({ id: section.id, label: t(section.key) })),
        ]}
      />

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((index) => <Skeleton key={index} className="h-32 rounded-3xl" />)}
        </div>
      ) : visibleItems.length === 0 ? (
        <EmptyState title={t('rec.allCaughtUp')} description={t('discover.noResultsDescription')} />
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {visibleItems.map((item) => (
              <RecommendationCard key={item.id} item={item} onFeedback={handleFeedback} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  )
}
