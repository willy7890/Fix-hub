import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Badge, Button } from '@/components/ui'
import { DomainIcon } from './DomainIcon'
import { useI18n } from '@/context/I18nContext'
import { formatTSh } from '@/utils/format'
import type { RecommendationFeedback, RecommendationItemDTO } from '@/types/domain'

export function RecommendationCard({
  item,
  onFeedback,
}: {
  item: RecommendationItemDTO
  onFeedback: (id: string, feedback: RecommendationFeedback) => void
}) {
  const { t } = useI18n()
  const shouldReduceMotion = useReducedMotion()
  const [shownWhy, setShownWhy] = useState(false)

  return (
    <motion.article
      layout={!shouldReduceMotion}
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      className="glass-panel flex flex-col gap-4 rounded-3xl p-4 sm:flex-row sm:items-center"
    >
      <div
        className={`flex h-20 w-full shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${item.imageGradient} sm:w-24`}
      >
        <DomainIcon name={item.iconName} className="h-8 w-8 text-white" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="brand" mono>
            {item.matchScore}% {t('discover.matchScore')}
          </Badge>
          {item.verified ? <Badge variant="success">{t('discover.trustedFundi')}</Badge> : null}
        </div>
        <Link
          to={`/services/${item.serviceId}`}
          className="mt-2 block truncate text-sm font-bold text-content-primary hover:text-brand-cyan"
        >
          {item.title}
        </Link>
        <p className="mt-0.5 truncate text-xs text-content-secondary">{item.subtitle}</p>
        <button
          type="button"
          onClick={() => setShownWhy((value) => !value)}
          className="mt-1.5 text-xs font-medium text-info underline decoration-dotted underline-offset-4"
          aria-expanded={shownWhy}
        >
          {t('rec.whyShown')} · {item.reason}
        </button>
        {shownWhy ? (
          <p className="mt-1 text-xs text-content-muted">{item.reason}</p>
        ) : null}
      </div>

      <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
        <p className="font-mono text-base font-bold text-content-primary tabular-nums">
          {formatTSh(item.priceTSh)}
        </p>
        <p className="text-[11px] text-content-muted">
          ★ {item.rating.toFixed(1)} · {t('discover.distance', { km: item.distanceKm })}
        </p>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => onFeedback(item.id, 'HELPFUL')}>
            {t('rec.helpful')}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onFeedback(item.id, 'NOT_HELPFUL')}>
            {t('rec.notHelpful')}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onFeedback(item.id, 'DISMISS')}>
            {t('rec.dismiss')}
          </Button>
        </div>
      </div>
    </motion.article>
  )
}
