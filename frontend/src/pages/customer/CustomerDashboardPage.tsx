import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Heart,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { DemoDataBanner } from '@/components/domain/DemoDataBanner'
import { DomainIcon } from '@/components/domain/DomainIcon'
import { EscrowStatusBadge, JobStatusBadge } from '@/components/domain/StatusBadge'
import { Badge, Button, ErrorBoundary, Skeleton, useToast } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useI18n } from '@/context/I18nContext'
import { dataService } from '@/services/dataService'
import { serviceListings } from '@/services/fixtures'
import { useSavedServices } from '@/services/favorites'
import { formatTSh } from '@/utils/format'
import type { CustomerDashboardDTO, CustomerJob, EscrowStatus, JobStatus } from '@/types/domain'

const ICONS: Record<string, typeof BriefcaseBusiness> = {
  BriefcaseBusiness,
  Clock3,
  CalendarDays,
  CheckCircle2,
}

export function CustomerDashboardPage() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { displayName, token } = useAuth()
  const toast = useToast()
  const { saved } = useSavedServices()
  const shouldReduceMotion = useReducedMotion()

  const [data, setData] = useState<CustomerDashboardDTO | null>(null)
  const [live, setLive] = useState(false)
  const [loading, setLoading] = useState(true)
  const [jobs, setJobs] = useState<CustomerJob[]>([])

  useEffect(() => {
    let active = true
    setLoading(true)
    dataService
      .getCustomerDashboard(token)
      .then((result) => {
        if (!active) return
        setData(result.data)
        setLive(result.live)
        setJobs(result.data.activeJobs)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  const savedServices = useMemo(
    () => serviceListings.filter((item) => saved.includes(item.id)).slice(0, 3),
    [saved],
  )

  const updateJob = (id: string, status: JobStatus, escrowStatus: EscrowStatus) => {
    setJobs((current) =>
      current.map((job) =>
        job.id === id
          ? { ...job, status, escrowStatus, progress: status === 'COMPLETED' ? 100 : job.progress }
          : job,
      ),
    )
    toast.success(t('customer.confirmQuality'))
  }

  return (
    <section aria-labelledby="customer-heading" className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-cyan">{t('customer.title')}</p>
          <h1 id="customer-heading" className="mt-1 text-3xl font-extrabold tracking-tight text-content-primary sm:text-4xl">
            {t('common.hello', { name: displayName })}
          </h1>
          <p className="mt-2 text-sm text-content-secondary">{t('customer.recommendedForYou')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" leftIcon={<MessageSquare className="h-4 w-4" />} onClick={() => navigate('/messages')}>
            {t('customer.messages')}
            {data && data.unreadMessages > 0 ? (
              <Badge variant="brand" mono>{data.unreadMessages}</Badge>
            ) : null}
          </Button>
          <Button size="sm" leftIcon={<Sparkles className="h-4 w-4" />} onClick={() => navigate('/recommendations')}>
            {t('rec.title')}
          </Button>
        </div>
      </div>

      <DemoDataBanner live={live} />

      {loading || !data ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((index) => <Skeleton key={index} className="h-28 rounded-2xl" />)}
          </div>
          <Skeleton className="h-64 rounded-3xl" />
        </div>
      ) : (
        <>
          <ErrorBoundary title={t('customer.title')}>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {data.stats.map((stat, index) => {
                const Icon = ICONS[stat.iconName] ?? BriefcaseBusiness
                return (
                  <motion.div
                    key={stat.id}
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="glass-panel rounded-2xl p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-content-muted">
                        {stat.label}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-blue/15 text-brand-cyan">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <p className="mt-3 font-mono text-3xl font-extrabold text-content-primary tabular-nums">
                      {stat.value}
                    </p>
                    {stat.delta ? <p className="mt-1 text-xs text-success">{stat.delta}</p> : null}
                  </motion.div>
                )
              })}
            </div>
          </ErrorBoundary>

          <div className="grid gap-6 lg:grid-cols-3">
            <ErrorBoundary title={t('customer.activeJobTracker')}>
              <div className="glass-panel rounded-3xl p-6 lg:col-span-2">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-bold text-content-primary">{t('customer.activeJobTracker')}</h2>
                  <Badge variant="brand" mono>{jobs.length}</Badge>
                </div>
                <div className="mt-4 space-y-4">
                  {jobs.map((job) => (
                    <div key={job.id} className="rounded-2xl border border-surface-border bg-surface-glass/60 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <Link
                            to={`/services/${job.serviceId}`}
                            className="text-sm font-bold text-content-primary hover:text-brand-cyan"
                          >
                            {job.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-content-muted">
                            {job.providerName} · {t('customer.dueLabel', { label: job.dueLabel })}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <JobStatusBadge status={job.status} />
                          <EscrowStatusBadge status={job.escrowStatus} />
                        </div>
                      </div>
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-xs text-content-secondary">
                          <span>{t('customer.progress', { progress: job.progress })}</span>
                          <span className="font-mono font-bold text-content-primary tabular-nums">
                            {formatTSh(job.priceTSh)}
                          </span>
                        </div>
                        <div
                          className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"
                          role="progressbar"
                          aria-valuenow={job.progress}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${job.progress}%` }}
                            transition={{ type: 'spring', stiffness: 120, damping: 24 }}
                            className="h-full rounded-full bg-brand-gradient"
                          />
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => navigate(`/checkout?service=${job.serviceId}&job=${job.id}`)}
                          leftIcon={<Wallet className="h-3.5 w-3.5" />}
                        >
                          {t('customer.payNow')}
                        </Button>
                        {job.escrowStatus === 'HELD_IN_ESCROW' && job.status !== 'COMPLETED' ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateJob(job.id, 'COMPLETED', 'RELEASED')}
                            leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}
                          >
                            {t('customer.confirmQuality')}
                          </Button>
                        ) : null}
                        <Button size="sm" variant="ghost" onClick={() => navigate('/messages')}>
                          {t('customer.trackJob')}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </ErrorBoundary>

            <div className="space-y-6">
              <ErrorBoundary title={t('customer.upcomingBookings')}>
                <div className="glass-panel rounded-3xl p-6">
                  <h2 className="text-lg font-bold text-content-primary">{t('customer.upcomingBookings')}</h2>
                  <div className="mt-4 space-y-3">
                    {data.upcomingBookings.map((booking) => (
                      <div key={booking.id} className="rounded-2xl border border-surface-border bg-surface-glass/60 p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-content-primary">{booking.title}</p>
                          <JobStatusBadge status={booking.status} />
                        </div>
                        <p className="mt-1 text-xs text-content-muted">{booking.providerName}</p>
                        <p className="mt-2 flex items-center gap-1.5 text-xs text-content-secondary">
                          <CalendarDays className="h-3.5 w-3.5 text-brand-cyan" aria-hidden="true" />
                          {booking.dateLabel} · {booking.timeLabel}
                        </p>
                        <p className="mt-1 font-mono text-xs font-bold text-content-primary tabular-nums">
                          {formatTSh(booking.priceTSh)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </ErrorBoundary>

              <ErrorBoundary title={t('customer.notifications')}>
                <div className="glass-panel rounded-3xl p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-lg font-bold text-content-primary">
                      <Bell className="h-4 w-4 text-brand-cyan" aria-hidden="true" />
                      {t('customer.notifications')}
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        setData((current) =>
                          current
                            ? { ...current, notifications: current.notifications.map((item) => ({ ...item, read: true })) }
                            : current,
                        )
                      }
                      className="text-xs font-medium text-info hover:underline"
                    >
                      {t('customer.markAllRead')}
                    </button>
                  </div>
                  <div className="mt-4 space-y-2.5">
                    {data.notifications.map((item) => (
                      <div
                        key={item.id}
                        className={`rounded-xl border p-3 text-xs ${
                          item.read
                            ? 'border-surface-border bg-surface-glass/40 text-content-secondary'
                            : 'border-brand-cyan/30 bg-info-soft/50 text-content-primary'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold">{item.title}</span>
                          <span className="text-[10px] text-content-muted">{item.timeLabel}</span>
                        </div>
                        <p className="mt-1 leading-relaxed">{item.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </ErrorBoundary>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <ErrorBoundary title={t('customer.recentActivity')}>
              <div className="glass-panel rounded-3xl p-6">
                <h2 className="text-lg font-bold text-content-primary">{t('customer.recentActivity')}</h2>
                <ol className="mt-4 space-y-3">
                  {data.recentActivity.map((item) => (
                    <li key={item.id} className="flex items-start gap-3 rounded-2xl border border-surface-border bg-surface-glass/50 p-3.5">
                      <span className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-cyan" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-content-primary">{item.title}</p>
                          <span className="text-[11px] text-content-muted">{item.timeLabel}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-content-secondary">{item.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </ErrorBoundary>

            <ErrorBoundary title={t('customer.savedItems')}>
              <div className="glass-panel rounded-3xl p-6">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-content-primary">
                    <Heart className="h-4 w-4 text-brand-cyan" aria-hidden="true" />
                    {t('customer.savedItems')}
                  </h2>
                  <Link to="/discover" className="text-xs font-medium text-info hover:underline">
                    {t('customer.viewAll')} <ArrowRight className="inline h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
                {savedServices.length === 0 ? (
                  <p className="mt-6 rounded-2xl border border-dashed border-surface-border-strong p-6 text-center text-xs text-content-muted">
                    {t('customer.noSavedItems')}
                  </p>
                ) : (
                  <div className="mt-4 space-y-2.5">
                    {savedServices.map((item) => (
                      <Link
                        key={item.id}
                        to={`/services/${item.id}`}
                        className="flex items-center gap-3 rounded-2xl border border-surface-border bg-surface-glass/50 p-3 transition-colors hover:border-brand-cyan/40"
                      >
                        <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${item.imageGradient}`}>
                          <DomainIcon name={item.iconName} className="h-5 w-5 text-white" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-content-primary">{item.title}</p>
                          <p className="text-xs text-content-muted">{item.provider.name}</p>
                        </div>
                        <span className="font-mono text-xs font-bold text-content-primary tabular-nums">
                          {formatTSh(item.priceTSh)}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </ErrorBoundary>
          </div>
        </>
      )}
    </section>
  )
}
