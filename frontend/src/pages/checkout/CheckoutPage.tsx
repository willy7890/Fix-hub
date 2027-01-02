import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, CreditCard, Lock, ShieldCheck, Smartphone } from 'lucide-react'
import { DemoDataBanner } from '@/components/domain/DemoDataBanner'
import { DomainIcon } from '@/components/domain/DomainIcon'
import { Badge, Button, Input, useToast } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useI18n } from '@/context/I18nContext'
import { dataService } from '@/services/dataService'
import { serviceListings } from '@/services/fixtures'
import { formatTSh } from '@/utils/format'
import type { PaymentMethodType } from '@/types/domain'

export function CheckoutPage() {
  const { t } = useI18n()
  const { token } = useAuth()
  const toast = useToast()
  const shouldReduceMotion = useReducedMotion()
  const [searchParams] = useSearchParams()

  const service = useMemo(
    () => serviceListings.find((item) => item.id === searchParams.get('service')) ?? serviceListings[0]!,
    [searchParams],
  )

  const [method, setMethod] = useState<PaymentMethodType>('MPESA')
  const [phone, setPhone] = useState('+255 754 123 456')
  const [cardHolder, setCardHolder] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvc, setCvc] = useState('')
  const [flipped, setFlipped] = useState(false)
  const [protection, setProtection] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [paid, setPaid] = useState(false)
  const [live, setLive] = useState(false)

  const jobAmount = service.priceTSh
  const serviceFee = Math.round(jobAmount * 0.05)
  const protectionFee = protection ? Math.round(jobAmount * 0.03) : 0
  const total = jobAmount + serviceFee + protectionFee

  const handlePay = async (event: React.FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    try {
      const result = await dataService.submitEscrowPayment(
        {
          serviceId: service.id,
          jobId: searchParams.get('job') ?? undefined,
          method,
          amountTSh: total,
          damageProtection: protection,
          phone: method === 'MPESA' || method === 'TIGO_PESA' || method === 'AIRTEL_MONEY' ? phone : undefined,
        },
        token,
      )
      setLive(result.live)
      setPaid(true)
      toast.success(t('checkout.paymentHeld'), result.live ? undefined : t('common.demoDataNotice'))
    } finally {
      setSubmitting(false)
    }
  }

  if (paid) {
    return (
      <section className="mx-auto max-w-xl py-10 text-center">
        <div className="glass-panel-strong rounded-[2rem] p-10">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success-soft text-success">
            <CheckCircle2 className="h-10 w-10" aria-hidden="true" />
          </span>
          <h1 className="mt-6 text-2xl font-extrabold text-content-primary">{t('checkout.paymentHeld')}</h1>
          <p className="mt-3 text-sm text-content-secondary">{t('checkout.escrowDescription')}</p>
          <p className="mt-5 font-mono text-3xl font-extrabold text-content-primary tabular-nums">
            {formatTSh(total)}
          </p>
          <DemoDataBanner live={live} />
          <Button className="mt-6" onClick={() => window.history.back()}>
            {t('common.back')}
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section aria-labelledby="checkout-heading" className="space-y-6">
      <div>
        <h1 id="checkout-heading" className="text-3xl font-extrabold tracking-tight text-content-primary sm:text-4xl">
          {t('checkout.title')}
        </h1>
        <p className="mt-2 text-sm text-content-secondary">{t('checkout.subtitle')}</p>
      </div>

      <DemoDataBanner live={false} />

      <form onSubmit={handlePay} className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-6">
          <div className="glass-panel rounded-3xl p-6">
            <h2 className="text-lg font-bold text-content-primary">{t('checkout.paymentMethod')}</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {(
                [
                  ['MPESA', t('checkout.mobileMoney'), Smartphone],
                  ['CARD', t('checkout.cardPayment'), CreditCard],
                ] as const
              ).map(([value, label, Icon]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMethod(value)}
                  aria-pressed={method === value}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${
                    method === value
                      ? 'border-brand-cyan/60 bg-info-soft/60 text-content-primary'
                      : 'border-surface-border bg-surface-glass text-content-secondary hover:border-brand-cyan/30'
                  }`}
                >
                  <Icon className="h-5 w-5 text-brand-cyan" aria-hidden="true" />
                  <span className="text-sm font-semibold">{label}</span>
                </button>
              ))}
            </div>

            {method === 'CARD' ? (
              <div className="mt-6 space-y-5">
                <div style={{ perspective: 1200 }} className="mx-auto w-full max-w-sm">
                  <motion.div
                    animate={{ rotateY: flipped && !shouldReduceMotion ? 180 : 0 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                    style={{ transformStyle: 'preserve-3d' }}
                    className="relative h-52 w-full rounded-3xl bg-brand-gradient p-6 text-white shadow-glow"
                  >
                    <div style={{ backfaceVisibility: 'hidden' }} className="flex h-full flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-extrabold tracking-widest">PataFundi</span>
                        <CreditCard className="h-6 w-6 opacity-80" aria-hidden="true" />
                      </div>
                      <div className="font-mono text-xl tracking-[0.2em]">
                        {cardNumber || '•••• •••• •••• ••••'}
                      </div>
                      <div className="flex items-end justify-between text-xs uppercase tracking-wider opacity-90">
                        <span>{cardHolder || 'CARD HOLDER'}</span>
                        <span>{expiry || 'MM/YY'}</span>
                      </div>
                    </div>
                    <div
                      style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                      className="absolute inset-0 flex flex-col justify-between rounded-3xl bg-brand-gradient p-6"
                    >
                      <div className="h-10 w-full rounded bg-black/40" />
                      <div className="flex items-center justify-end gap-3">
                        <span className="text-xs uppercase tracking-wider opacity-80">CVC</span>
                        <span className="rounded-lg bg-white/90 px-3 py-1.5 font-mono text-sm font-bold text-slate-900">
                          {cvc || '•••'}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                  <p className="mt-2 text-center text-[11px] text-content-muted">{t('checkout.flipHint')}</p>
                </div>

                <Input label={t('checkout.cardHolder')} value={cardHolder} onChange={(e) => setCardHolder(e.target.value)} required />
                <Input
                  label={t('checkout.cardNumber')}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  inputMode="numeric"
                  maxLength={19}
                  placeholder="1234 5678 9012 3456"
                  required
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input label={t('checkout.expiry')} value={expiry} onChange={(e) => setExpiry(e.target.value)} placeholder="MM/YY" required />
                  <Input
                    label={t('checkout.cvc')}
                    type="password"
                    value={cvc}
                    onChange={(e) => setCvc(e.target.value)}
                    onFocus={() => setFlipped(true)}
                    onBlur={() => setFlipped(false)}
                    maxLength={4}
                    required
                  />
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(['MPESA', 'TIGO_PESA', 'AIRTEL_MONEY'] as const).map((provider) => (
                    <button
                      key={provider}
                      type="button"
                      onClick={() => setMethod(provider)}
                      aria-pressed={method === provider}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                        method === provider
                          ? 'border-brand-cyan/60 bg-info-soft text-info'
                          : 'border-surface-border bg-surface-glass text-content-muted'
                      }`}
                    >
                      {provider.replace('_', ' ')}
                    </button>
                  ))}
                </div>
                <Input
                  type="tel"
                  label={t('checkout.phoneForPayment')}
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  required
                />
                <p className="text-xs leading-relaxed text-content-muted">
                  {t('checkout.secureNote')}
                </p>
              </div>
            )}
          </div>

          <label className="glass-panel flex cursor-pointer items-start gap-3 rounded-3xl p-5">
            <input
              type="checkbox"
              checked={protection}
              onChange={(event) => setProtection(event.target.checked)}
              className="mt-1 h-4 w-4 accent-cyan-500"
            />
            <span>
              <span className="block text-sm font-bold text-content-primary">{t('checkout.damageProtection')}</span>
              <span className="mt-1 block text-xs leading-relaxed text-content-secondary">
                {t('checkout.damageProtectionDesc')}
              </span>
            </span>
            <span className="ml-auto shrink-0 font-mono text-xs font-bold text-content-primary tabular-nums">
              {formatTSh(protectionFee)}
            </span>
          </label>
        </div>

        <aside className="space-y-6">
          <div className="glass-panel-strong rounded-3xl p-6">
            <Badge variant="success" leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}>
              {t('checkout.escrowBadge')}
            </Badge>
            <h2 className="mt-4 text-lg font-bold text-content-primary">{t('checkout.orderSummary')}</h2>

            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-surface-border bg-surface-glass/60 p-3.5">
              <span className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${service.imageGradient}`}>
                <DomainIcon name={service.iconName} className="h-6 w-6 text-white" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-content-primary">{service.title}</p>
                <p className="text-xs text-content-muted">{service.provider.name} · ★ {service.provider.rating.toFixed(1)}</p>
              </div>
            </div>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-content-secondary">{t('checkout.jobAmount')}</dt>
                <dd className="font-mono font-semibold text-content-primary tabular-nums">{formatTSh(jobAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-content-secondary">{t('checkout.serviceFee')}</dt>
                <dd className="font-mono font-semibold text-content-primary tabular-nums">{formatTSh(serviceFee)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-content-secondary">{t('checkout.protectionFee')}</dt>
                <dd className="font-mono font-semibold text-content-primary tabular-nums">{formatTSh(protectionFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-surface-border pt-3 text-base font-extrabold">
                <dt className="text-content-primary">{t('checkout.total')}</dt>
                <dd className="font-mono text-brand-cyan tabular-nums">{formatTSh(total)}</dd>
              </div>
            </dl>

            <p className="mt-4 rounded-2xl border border-emerald-400/25 bg-success-soft/60 p-3 text-xs leading-relaxed text-success">
              {t('checkout.escrowDescription')}
            </p>

            <Button type="submit" fullWidth size="lg" loading={submitting} leftIcon={<Lock className="h-4 w-4" />}>
              {t('checkout.fundJob')}
            </Button>
            <p className="mt-3 text-center text-[11px] text-content-muted">{t('checkout.secureNote')}</p>
          </div>
        </aside>
      </form>
    </section>
  )
}
