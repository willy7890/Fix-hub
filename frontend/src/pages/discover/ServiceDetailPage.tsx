import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  Clock3,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Star,
} from 'lucide-react'
import { DemoDataBanner } from '@/components/domain/DemoDataBanner'
import { DomainIcon } from '@/components/domain/DomainIcon'
import { Badge, Breadcrumbs, Button, ErrorState, Input, Modal, Select, Skeleton, useToast } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useI18n } from '@/context/I18nContext'
import { dataService } from '@/services/dataService'
import { formatTSh } from '@/utils/format'
import type { ServiceListing } from '@/types/domain'

export function ServiceDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { t } = useI18n()
  const { token } = useAuth()
  const toast = useToast()
  const shouldReduceMotion = useReducedMotion()

  const [service, setService] = useState<ServiceListing | null>(null)
  const [live, setLive] = useState(false)
  const [loading, setLoading] = useState(true)
  const [requestOpen, setRequestOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [priority, setPriority] = useState<'STANDARD' | 'EMERGENCY'>('STANDARD')
  const [description, setDescription] = useState('')
  const [budget, setBudget] = useState('')
  const [preferredTime, setPreferredTime] = useState('Today, afternoon')

  useEffect(() => {
    let active = true
    setLoading(true)
    dataService
      .getServiceById(id, token)
      .then((result) => {
        if (!active) return
        setService(result.data)
        setLive(result.live)
        if (result.data) setBudget(String(result.data.priceTSh))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id, token])

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-64 w-full rounded-3xl" />
        <Skeleton className="h-40 w-full rounded-3xl" />
      </div>
    )
  }

  if (!service) {
    return (
      <ErrorState
        title={t('common.errorTitle')}
        message={t('discover.noResultsDescription')}
        onRetry={() => navigate('/discover')}
      />
    )
  }

  const handleSubmitRequest = async (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    try {
      const result = await dataService.submitServiceRequest(
        {
          serviceId: service.id,
          title: service.title,
          description,
          budgetTSh: Number(budget) || service.priceTSh,
          preferredTime,
          priority,
          location: service.provider.location,
        },
        token,
      )
      toast.success(t('service.requestSent'), result.live ? undefined : t('common.demoDataNotice'))
      setRequestOpen(false)
      setDescription('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section aria-labelledby="service-detail-heading" className="space-y-6">
      <Breadcrumbs
        items={[
          { label: t('common.home'), to: '/' },
          { label: t('discover.title'), to: '/discover' },
          { label: service.title },
        ]}
      />

      <DemoDataBanner live={live} />

      <div className={`relative overflow-hidden rounded-[2rem] bg-gradient-to-br ${service.imageGradient} p-6 sm:p-9`}>
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="flex flex-wrap gap-2">
              <Badge variant="brand" mono>
                {service.matchScore}% {t('discover.matchScore')}
              </Badge>
              <Badge variant="neutral">{service.categoryName}</Badge>
              {service.emergencyAvailable ? (
                <Badge variant="warning">{t('discover.emergencyReady')}</Badge>
              ) : null}
            </div>
            <h1 id="service-detail-heading" className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {service.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/85">{service.description}</p>
            <p className="mt-4 text-xs font-medium text-white/80">{service.explanation}</p>
          </div>
          <div className="glass-panel-strong rounded-2xl p-5 text-white">
            <p className="text-xs uppercase tracking-wider text-white/70">{t('discover.from')}</p>
            <p className="font-mono text-3xl font-extrabold tabular-nums">{formatTSh(service.priceTSh)}</p>
            <p className="text-xs text-white/75">{service.priceUnit}</p>
            <div className="mt-4 flex flex-col gap-2">
              <Button fullWidth onClick={() => setRequestOpen(true)} leftIcon={<CheckCircle2 className="h-4 w-4" />}>
                {t('service.requestService')}
              </Button>
              <Button
                fullWidth
                variant="secondary"
                onClick={() => navigate('/messages?conversation=conv-1')}
                leftIcon={<MessageSquare className="h-4 w-4" />}
              >
                {t('service.messageProvider')}
              </Button>
            </div>
          </div>
        </div>
        <div
          className="pointer-events-none absolute -top-20 -right-10 h-72 w-72 rounded-full bg-white/10 blur-3xl"
          aria-hidden="true"
        />
        <DomainIcon
          name={service.iconName}
          className="pointer-events-none absolute right-8 bottom-6 h-40 w-40 text-white/10"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="glass-panel rounded-3xl p-6">
            <h2 className="text-lg font-bold text-content-primary">{t('service.gallery')}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {service.gallery.map((gradient, index) => (
                <motion.div
                  key={gradient}
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.06 }}
                  className={`flex h-28 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient}`}
                >
                  <DomainIcon name={service.iconName} className="h-8 w-8 text-white/80" />
                </motion.div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-content-primary">{t('service.reviews')}</h2>
              <Badge variant="success" leftIcon={<Star className="h-3.5 w-3.5" />} mono>
                {service.provider.rating.toFixed(1)} · {service.provider.reviewCount}
              </Badge>
            </div>
            <div className="mt-4 space-y-4">
              {service.reviews.map((review) => (
                <div key={review.id} className="rounded-2xl border border-surface-border bg-surface-glass/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-content-primary">{review.author}</p>
                      <p className="text-xs text-content-muted">{review.jobTitle} · {review.createdAt}</p>
                    </div>
                    <Badge variant="brand" mono>★ {review.rating.toFixed(1)}</Badge>
                  </div>
                  <p className="mt-3 text-sm text-content-secondary">“{review.comment}”</p>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {(
                      [
                        ['quality', t('service.criteria.quality')],
                        ['timeliness', t('service.criteria.timeliness')],
                        ['pricing', t('service.criteria.pricing')],
                        ['communication', t('service.criteria.communication')],
                        ['professionalism', t('service.criteria.professionalism')],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key} className="rounded-xl border border-surface-border bg-surface-glass p-2">
                        <p className="truncate text-[10px] text-content-muted">{label}</p>
                        <p className="font-mono text-xs font-bold text-content-primary tabular-nums">
                          {review.criteria[key].toFixed(1)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="glass-panel rounded-3xl p-6">
            <h2 className="text-lg font-bold text-content-primary">{t('service.provider')}</h2>
            <div className="mt-4 flex items-center gap-3">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-lg font-bold text-white">
                {service.provider.avatarInitials}
              </span>
              <div>
                <p className="flex items-center gap-1.5 text-base font-bold text-content-primary">
                  {service.provider.name}
                  {service.provider.verified ? <BadgeCheck className="h-4 w-4 text-info" aria-hidden="true" /> : null}
                </p>
                <p className="flex items-center gap-1 text-xs text-content-muted">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {service.provider.location}
                </p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-surface-border bg-surface-glass p-3">
                <p className="text-content-muted">{t('service.completedJobs', { count: service.provider.completedJobs })}</p>
                <p className="mt-1 font-bold text-content-primary">★ {service.provider.rating.toFixed(1)}</p>
              </div>
              <div className="rounded-xl border border-surface-border bg-surface-glass p-3">
                <p className="text-content-muted">{t('service.experience', { years: service.provider.experienceYears })}</p>
                <p className="mt-1 font-bold text-content-primary">
                  <Clock3 className="mr-1 inline h-3.5 w-3.5 text-brand-cyan" aria-hidden="true" />
                  {service.provider.responseMinutes} min
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {service.provider.skills.map((skill) => (
                <Badge key={skill} variant="neutral">{skill}</Badge>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6">
            <h2 className="text-lg font-bold text-content-primary">{t('service.pricing')}</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-content-secondary">{t('checkout.jobAmount')}</span>
                <span className="font-mono font-bold text-content-primary tabular-nums">
                  {formatTSh(service.priceTSh)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-content-secondary">{t('service.warranty', { days: service.warrantyDays })}</span>
                <ShieldCheck className="h-4 w-4 text-success" aria-hidden="true" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-content-secondary">
                  <CalendarClock className="mr-1 inline h-4 w-4 text-brand-cyan" aria-hidden="true" />
                  {t('discover.responseTime', { minutes: service.provider.responseMinutes })}
                </span>
              </div>
            </div>
            <p className="mt-4 rounded-2xl border border-emerald-400/25 bg-success-soft/60 p-3 text-xs leading-relaxed text-success">
              {t('service.escrowNote')}
            </p>
            <Button className="mt-4" fullWidth variant="secondary" onClick={() => navigate(`/checkout?service=${service.id}`)}>
              {t('service.bookNow')}
            </Button>
          </div>
        </aside>
      </div>

      <Modal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        title={t('service.requestTitle')}
        description={t('service.requestDescription')}
      >
        <form onSubmit={handleSubmitRequest} className="space-y-4">
          <div>
            <label htmlFor="request-description" className="text-xs font-semibold uppercase tracking-wider text-content-secondary">
              {t('service.problemDescription')}
            </label>
            <textarea
              id="request-description"
              required
              rows={4}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder={t('service.problemPlaceholder')}
              className="mt-1.5 w-full rounded-xl border border-surface-border bg-surface-glass px-4 py-3 text-sm text-content-primary outline-none focus:border-brand-cyan/70 focus:ring-2 focus:ring-brand-cyan/25"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              type="number"
              min={0}
              step={1000}
              label={t('service.budget')}
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              required
            />
            <Input
              label={t('service.preferredTime')}
              value={preferredTime}
              onChange={(event) => setPreferredTime(event.target.value)}
              required
            />
          </div>
          <Select
            label={t('service.priority')}
            value={priority}
            onChange={(event) => setPriority(event.target.value as 'STANDARD' | 'EMERGENCY')}
            options={[
              { value: 'STANDARD', label: t('service.priority.standard') },
              { value: 'EMERGENCY', label: t('service.priority.emergency') },
            ]}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setRequestOpen(false)} leftIcon={<ArrowLeft className="h-4 w-4" />}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" loading={submitting}>
              {t('service.submitRequest')}
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  )
}
