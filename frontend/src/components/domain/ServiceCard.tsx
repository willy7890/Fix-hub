import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Badge, Button } from '@/components/ui'
import { DomainIcon } from './DomainIcon'
import { useI18n } from '@/context/I18nContext'
import { formatTSh } from '@/utils/format'
import type { ServiceListing } from '@/types/domain'

export function ServiceCard({
  service,
  saved,
  onToggleSave,
}: {
  service: ServiceListing
  saved: boolean
  onToggleSave: (id: string) => void
}) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.article
      layout={!shouldReduceMotion}
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
      className="glass-panel group flex flex-col overflow-hidden rounded-3xl transition-colors hover:border-brand-cyan/40"
    >
      <div className={`relative h-40 bg-gradient-to-br ${service.imageGradient} p-5`}>
        <div className="flex items-start justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md">
            <DomainIcon name={service.iconName} className="h-6 w-6 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="brand" mono leftIcon={<span className="inline-block h-1.5 w-1.5 rounded-full bg-current" />}>
              {service.matchScore}% {t('discover.matchScore')}
            </Badge>
            <button
              type="button"
              onClick={() => onToggleSave(service.id)}
              aria-label={saved ? t('discover.saved') : t('discover.save')}
              aria-pressed={saved}
              className="rounded-xl border border-white/20 bg-black/25 p-2 text-white transition-colors hover:bg-black/45"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            </button>
          </div>
        </div>
        <div className="absolute bottom-3 left-5 flex flex-wrap gap-1.5">
          {service.emergencyAvailable ? (
            <Badge variant="warning">{t('discover.emergencyReady')}</Badge>
          ) : null}
          <Badge variant="neutral">{service.categoryName}</Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <Link
          to={`/services/${service.id}`}
          className="text-base font-bold text-content-primary transition-colors hover:text-brand-cyan"
        >
          {service.title}
        </Link>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-content-secondary">{service.description}</p>

        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-surface-border bg-surface-glass/60 p-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-xs font-bold text-white">
            {service.provider.avatarInitials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-content-primary">
              {service.provider.name}
              {service.provider.trustedFundi ? (
                <Badge variant="success">{t('discover.trustedFundi')}</Badge>
              ) : null}
            </p>
            <p className="truncate text-[11px] text-content-muted">
              ★ {service.provider.rating.toFixed(1)} ·{' '}
              {t('discover.reviewsCount', { count: service.provider.reviewCount })} ·{' '}
              {t('discover.distance', { km: service.provider.distanceKm })}
            </p>
          </div>
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              service.provider.availability === 'AVAILABLE'
                ? 'bg-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.8)]'
                : 'bg-amber-400'
            }`}
            aria-label={service.provider.availability}
          />
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-content-muted">{t('discover.from')}</p>
            <p className="font-mono text-lg font-bold text-content-primary tabular-nums">
              {formatTSh(service.priceTSh)}
            </p>
            <p className="text-[11px] text-content-muted">{service.priceUnit}</p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            rightIcon={<span aria-hidden="true">→</span>}
            onClick={() => navigate(`/services/${service.id}`)}
          >
            {t('discover.viewDetails')}
          </Button>
        </div>
      </div>
    </motion.article>
  )
}
