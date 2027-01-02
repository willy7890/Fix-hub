import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Clock3, ShieldCheck, Sparkles, Wrench } from 'lucide-react'
import { useI18n } from '@/context/I18nContext'
import type { TranslationKey } from '@/i18n/dictionary'

interface KpiConfig {
  key: TranslationKey
  target: number
  suffix: string
  icon: typeof Wrench
  decimals?: number
}

const kpis: KpiConfig[] = [
  { key: 'landing.kpis.fundis', target: 2400, suffix: '+', icon: Wrench },
  { key: 'landing.kpis.jobs', target: 18600, suffix: '+', icon: Sparkles },
  { key: 'landing.kpis.response', target: 12, suffix: '', icon: Clock3 },
  { key: 'landing.kpis.guarantee', target: 100, suffix: '%', icon: ShieldCheck },
]

function CountUp({ target, suffix, active, decimals = 0 }: { target: number; suffix: string; active: boolean; decimals?: number }) {
  const [value, setValue] = useState(0)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    if (!active) return
    if (shouldReduceMotion) {
      setValue(target)
      return
    }
    let frame = 0
    const duration = 1600
    const start = performance.now()
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(target * eased)
      if (progress < 1) frame = window.requestAnimationFrame(step)
    }
    frame = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(frame)
  }, [active, target, shouldReduceMotion])

  const formatted = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toLocaleString('en-US')

  return (
    <span className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  )
}

export function CountUpKpis() {
  const { t } = useI18n()
  const ref = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.25 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <section id="how-it-works" ref={ref} className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-cyan">{t('landing.hero.badge')}</p>
        <h2 className="mt-3 text-3xl font-extrabold text-content-primary sm:text-4xl">{t('landing.kpis.title')}</h2>
      </div>
      <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon
          const suffix = kpi.key === 'landing.kpis.response' ? ` ${t('landing.kpis.responseUnit')}` : kpi.suffix
          return (
            <motion.div
              key={kpi.key}
              initial={{ opacity: 0, y: 20 }}
              animate={visible ? { opacity: 1, y: 0 } : undefined}
              transition={{ delay: index * 0.08, type: 'spring', stiffness: 260, damping: 24 }}
              className="glass-panel rounded-3xl p-6"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-cyan/30 bg-brand-blue/15 text-brand-cyan">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="tabular-nums mt-5 text-3xl font-extrabold text-content-primary sm:text-4xl">
                <CountUp target={kpi.target} suffix={suffix} active={visible} />
              </p>
              <p className="mt-2 text-xs font-medium text-content-muted sm:text-sm">{t(kpi.key)}</p>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
