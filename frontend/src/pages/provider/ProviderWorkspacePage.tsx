import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BadgeCheck, CalendarDays, CheckCircle2, Clock3, MapPin, Star, TrendingUp } from 'lucide-react'
import { DemoDataBanner } from '@/components/domain/DemoDataBanner'
import { Badge, Button, ErrorBoundary, Skeleton, Tabs, useToast } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useI18n } from '@/context/I18nContext'
import { dataService } from '@/services/dataService'
import { formatCompactTSh, formatTSh } from '@/utils/format'
import type { AvailabilityStatus, ProviderDashboardDTO, ProviderJobDTO } from '@/types/domain'

type ProviderTab = 'AVAILABLE' | 'PENDING' | 'ACCEPTED' | 'COMPLETED'

export function ProviderWorkspacePage() {
  const { t } = useI18n()
  const { token } = useAuth()
  const toast = useToast()
  const shouldReduceMotion = useReducedMotion()

  const [data, setData] = useState<ProviderDashboardDTO | null>(null)
  const [live, setLive] = useState(false)
  const [loading, setLoading] = useState(true)
  const [jobs, setJobs] = useState<ProviderJobDTO[]>([])
  const [availability, setAvailability] = useState<AvailabilityStatus>('AVAILABLE')
  const [activeTab, setActiveTab] = useState<ProviderTab>('PENDING')

  useEffect(() => {
    let active = true
    setLoading(true)
    dataService
      .getProviderDashboard(token)
      .then((result) => {
        if (!active) return
        setData(result.data)
        setLive(result.live)
        setJobs(result.data.jobs)
        setAvailability(result.data.availability)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  const visibleJobs = useMemo(
    () =>
      jobs.filter((job) =>
        activeTab === 'ACCEPTED' ? job.status === 'ACCEPTED' || job.status === 'IN_PROGRESS' : job.status === activeTab,
      ),
    [jobs, activeTab],
  )

  const updateJobStatus = (
    id: string,
    status: ProviderJobDTO['status'],
    messageKey: 'provider.jobAccepted' | 'provider.jobStarted' | 'provider.jobCompleted',
  ) => {
    setJobs((current) => current.map((job) => (job.id === id ? { ...job, status } : job)))
    toast.success(t(messageKey), live ? undefined : t('common.demoDataNotice'))
  }

  const toggleAvailability = async () => {
    const next: AvailabilityStatus = availability === 'AVAILABLE' ? 'BUSY' : 'AVAILABLE'
    const previous = availability
    setAvailability(next)
    const result = await dataService.updateAvailability(next, token)
    toast.success(t('provider.availabilityUpdated'), result.live ? undefined : t('common.demoDataNotice'))
    if (!result.live) setAvailability(previous)
  }

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((index) => <Skeleton key={index} className="h-28 rounded-2xl" />)}
        </div>
        <Skeleton className="h-80 rounded-3xl" />
      </div>
    )
  }

  return (
    <section aria-labelledby="provider-heading" className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-cyan">{t('provider.title')}</p>
          <h1 id="provider-heading" className="mt-1 text-3xl font-extrabold tracking-tight text-content-primary sm:text-4xl">
            {t('provider.title')}
          </h1>
          <p className="mt-2 text-sm text-content-secondary">{t('provider.subtitle')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="success" leftIcon={<Star className="h-3.5 w-3.5" />} mono>
            ★ {data.rating.toFixed(1)} · {t('provider.acceptanceRate', { rate: data.acceptanceRate })}
          </Badge>
          <button
            type="button"
            onClick={toggleAvailability}
            aria-pressed={availability === 'AVAILABLE'}
            className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all ${
              availability === 'AVAILABLE'
                ? 'border-emerald-400/40 bg-success-soft text-success'
                : 'border-amber-400/40 bg-warning-soft text-warning'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${availability === 'AVAILABLE' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            {t(`provider.availability.${availability}`)}
          </button>
        </div>
      </div>

      <DemoDataBanner live={live} />

      <ErrorBoundary title={t('provider.title')}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {data.kpis.map((kpi, index) => (
            <motion.div
              key={kpi.id}
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="glass-panel rounded-2xl p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-content-muted">{kpi.label}</p>
              <p className="mt-3 font-mono text-3xl font-extrabold text-content-primary tabular-nums">
                {kpi.prefix ?? ''}
                {kpi.value.toLocaleString('en-US')}
              </p>
            </motion.div>
          ))}
        </div>
      </ErrorBoundary>

      <div className="grid gap-6 lg:grid-cols-3">
        <ErrorBoundary title={t('provider.jobManagement')}>
          <div className="glass-panel rounded-3xl p-6 lg:col-span-2">
            <h2 className="text-lg font-bold text-content-primary">{t('provider.jobManagement')}</h2>
            <div className="mt-4">
              <Tabs
                ariaLabel={t('provider.jobManagement')}
                value={activeTab}
                onChange={(id) => setActiveTab(id as ProviderTab)}
                tabs={[
                  { id: 'PENDING', label: t('provider.tab.pending') },
                  { id: 'AVAILABLE', label: t('provider.tab.available') },
                  { id: 'ACCEPTED', label: t('provider.tab.accepted') },
                  { id: 'COMPLETED', label: t('provider.tab.completed') },
                ]}
              />
            </div>
            <div className="mt-4 space-y-3">
              {visibleJobs.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-surface-border-strong p-8 text-center text-sm text-content-muted">
                  {t('provider.noJobs')}
                </p>
              ) : (
                visibleJobs.map((job) => (
                  <div key={job.id} className="rounded-2xl border border-surface-border bg-surface-glass/60 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-content-primary">{job.title}</p>
                          {job.urgency === 'EMERGENCY' ? <Badge variant="warning">{t('provider.emergency')}</Badge> : null}
                        </div>
                        <p className="mt-0.5 text-xs text-content-muted">
                          {job.customerName} · {job.postedAt} · <MapPin className="inline h-3 w-3" aria-hidden="true" /> {job.location}
                        </p>
                      </div>
                      <p className="font-mono text-base font-bold text-content-primary tabular-nums">
                        {formatTSh(job.priceTSh)}
                      </p>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-content-secondary">{job.description}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {job.status === 'PENDING' || job.status === 'AVAILABLE' ? (
                        <>
                          <Button size="sm" onClick={() => updateJobStatus(job.id, 'ACCEPTED', 'provider.jobAccepted')}>
                            {t('provider.acceptJob')}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => updateJobStatus(job.id, 'AVAILABLE', 'provider.jobAccepted')}>
                            {t('provider.declineJob')}
                          </Button>
                        </>
                      ) : null}
                      {job.status === 'ACCEPTED' ? (
                        <Button size="sm" variant="secondary" onClick={() => updateJobStatus(job.id, 'IN_PROGRESS', 'provider.jobStarted')}>
                          {t('provider.startJob')}
                        </Button>
                      ) : null}
                      {job.status === 'IN_PROGRESS' ? (
                        <Button size="sm" variant="secondary" onClick={() => updateJobStatus(job.id, 'COMPLETED', 'provider.jobCompleted')}>
                          {t('provider.completeJob')}
                        </Button>
                      ) : null}
                      {job.status === 'COMPLETED' ? (
                        <Badge variant="success" leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                          {t('provider.tab.completed')}
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </ErrorBoundary>

        <div className="space-y-6">
          <ErrorBoundary title={t('provider.workingSchedule')}>
            <div className="glass-panel rounded-3xl p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-content-primary">
                <CalendarDays className="h-4 w-4 text-brand-cyan" aria-hidden="true" />
                {t('provider.workingSchedule')}
              </h2>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-content-muted">
                {t('provider.workingDays')}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                  <span
                    key={day}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      data.workingDays.includes(day)
                        ? 'border-brand-cyan/40 bg-info-soft text-info'
                        : 'border-surface-border bg-surface-glass text-content-muted'
                    }`}
                  >
                    {day}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-content-muted">
                {t('provider.workingHours')}
              </p>
              <p className="mt-1 flex items-center gap-2 font-mono text-sm text-content-primary tabular-nums">
                <Clock3 className="h-4 w-4 text-brand-cyan" aria-hidden="true" />
                {data.workingHours.from} – {data.workingHours.to}
              </p>
              <div className="mt-5 border-t border-surface-border pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-content-muted">
                  {t('provider.serviceArea')}
                </p>
                <p className="mt-1 text-sm font-bold text-content-primary">{data.serviceArea.region}</p>
                <p className="text-xs text-content-secondary">
                  {t('provider.radius', { km: data.serviceArea.radiusKm })}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {data.serviceArea.districts.map((district) => (
                    <Badge key={district} variant="neutral">{district}</Badge>
                  ))}
                </div>
              </div>
            </div>
          </ErrorBoundary>

          <div className="glass-panel rounded-3xl p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-content-muted">
              {t('provider.walletBalance')}
            </p>
            <p className="mt-1 font-mono text-2xl font-extrabold text-content-primary tabular-nums">
              {formatTSh(data.transactions.reduce((sum, item) => sum + (item.type === 'CREDIT' ? item.amountTSh : 0), 0))}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-success">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t('checkout.escrowBadge')}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ErrorBoundary title={t('provider.earningsAnalytics')}>
          <div className="glass-panel rounded-3xl p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-content-primary">
              <TrendingUp className="h-4 w-4 text-brand-cyan" aria-hidden="true" />
              {t('provider.earningsAnalytics')}
            </h2>
            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.earningsSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="providerEarnings" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00C6FF" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#6A00FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: 'currentColor', fontSize: 11 }} stroke="transparent" />
                  <YAxis
                    tickFormatter={(value: number) => formatCompactTSh(value)}
                    tick={{ fill: 'currentColor', fontSize: 11 }}
                    stroke="transparent"
                    width={68}
                  />
                  <ChartTooltip
                    formatter={(value: number) => [formatTSh(value), t('provider.earnings')]}
                    contentStyle={{
                      background: 'rgba(15,23,42,0.95)',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Area type="monotone" dataKey="amount" stroke="#00C6FF" strokeWidth={2.5} fill="url(#providerEarnings)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </ErrorBoundary>

        <ErrorBoundary title={t('provider.transactionHistory')}>
          <div className="glass-panel rounded-3xl p-6">
            <h2 className="text-lg font-bold text-content-primary">{t('provider.transactionHistory')}</h2>
            <div className="mt-4 divide-y divide-white/10">
              {data.transactions.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-content-primary">{item.title}</p>
                    <p className="text-xs text-content-muted">{item.dateLabel} · {item.method}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className={`font-mono text-sm font-bold tabular-nums ${item.type === 'DEBIT' ? 'text-danger' : 'text-success'}`}>
                      {item.type === 'DEBIT' ? '−' : '+'}
                      {formatTSh(item.amountTSh)}
                    </p>
                    <Badge variant={item.status === 'COMPLETED' ? 'success' : 'warning'}>
                      {item.status === 'COMPLETED' ? t('provider.payoutCompleted') : t('provider.escrowHeld')}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ErrorBoundary>
      </div>
    </section>
  )
}
