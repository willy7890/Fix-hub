import type { ReactNode } from 'react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { BadgeCheck, CheckCircle2, Clock, MapPin, Mic, ShieldCheck, Star, Wallet } from 'lucide-react'
import { useI18n } from '@/context/I18nContext'
import { cn } from '@/utils/cn'

function TiltCard({ children, className }: { children: ReactNode; className?: string }) {
  const shouldReduceMotion = useReducedMotion()
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [11, -11]), { stiffness: 260, damping: 22 })
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-11, 11]), { stiffness: 260, damping: 22 })
  const shineX = useTransform(pointerX, [-0.5, 0.5], ['10%', '90%'])
  const shineY = useTransform(pointerY, [-0.5, 0.5], ['10%', '90%'])
  const shine = useMotionTemplate`radial-gradient(circle at ${shineX} ${shineY}, rgba(255,255,255,0.28), transparent 58%)`

  return (
    <motion.div
      onPointerMove={(event) => {
        if (shouldReduceMotion) return
        const rect = event.currentTarget.getBoundingClientRect()
        pointerX.set((event.clientX - rect.left) / rect.width - 0.5)
        pointerY.set((event.clientY - rect.top) / rect.height - 0.5)
      }}
      onPointerLeave={() => {
        pointerX.set(0)
        pointerY.set(0)
      }}
      style={shouldReduceMotion ? undefined : { rotateX, rotateY, transformPerspective: 1100 }}
      whileHover={shouldReduceMotion ? undefined : { scale: 1.015 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className={cn('glass-panel-strong gpu-accelerated preserve-3d relative overflow-hidden rounded-3xl', className)}
    >
      {!shouldReduceMotion ? (
        <motion.span aria-hidden="true" style={{ background: shine }} className="pointer-events-none absolute inset-0 opacity-70" />
      ) : null}
      <div className="relative z-10">{children}</div>
    </motion.div>
  )
}

export function FloatingPreviewCards() {
  const { t } = useI18n()

  return (
    <div className="relative mx-auto w-full max-w-[480px] sm:h-[520px]">
      <TiltCard className="p-5 sm:absolute sm:top-12 sm:left-6 sm:z-10 sm:w-[340px] sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-cyan">
            <BadgeCheck className="h-4 w-4" aria-hidden="true" />
            {t('landing.preview.matchTitle')}
          </span>
          <span className="tabular-nums rounded-full border border-emerald-400/35 bg-success-soft px-2.5 py-1 text-xs font-bold text-success">
            95% {t('landing.preview.matchScore')}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-content-muted">{t('landing.preview.matchSubtitle')}</p>

        <div className="mt-5 flex items-center gap-3.5">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl brand-gradient text-lg font-extrabold text-white shadow-glow">
            JM
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-base font-bold text-content-primary">John Mwanga</p>
              <BadgeCheck className="h-4 w-4 shrink-0 text-brand-cyan" aria-hidden="true" />
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-content-muted">
              <span className="tabular-nums inline-flex items-center gap-1 text-warning">
                <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />4.9
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {t('landing.preview.distance')}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between rounded-2xl border border-surface-border bg-surface-glass px-3.5 py-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 text-success">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            {t('common.verified')}
          </span>
          <span className="tabular-nums inline-flex items-center gap-1.5 text-content-secondary">
            <Clock className="h-3.5 w-3.5 text-brand-cyan" aria-hidden="true" />
            12 {t('landing.kpis.responseUnit')}
          </span>
        </div>
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-[95%] rounded-full brand-gradient" />
        </div>
      </TiltCard>

      <TiltCard className="mt-4 p-4 sm:absolute sm:top-0 sm:right-0 sm:z-20 sm:mt-0 sm:w-[240px]">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-400/15 text-success">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="text-xs font-bold text-content-primary">{t('landing.preview.escrowTitle')}</p>
        </div>
        <p className="tabular-nums mt-3 text-lg font-extrabold text-content-primary">TSh 45,000</p>
        <p className="text-[11px] text-content-muted">{t('landing.preview.escrowAmount')}</p>
        <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-semibold text-success">
          <Wallet className="h-3 w-3" aria-hidden="true" />
          {t('landing.preview.escrowStatus')}
        </span>
      </TiltCard>

      <TiltCard className="mt-4 p-4 sm:absolute sm:bottom-0 sm:left-0 sm:z-20 sm:mt-0 sm:w-[268px]">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-content-primary">
            <Mic className="h-4 w-4 text-brand-cyan" aria-hidden="true" />
            {t('landing.preview.voiceTitle')}
          </span>
          <span className="rounded-full border border-brand-cyan/30 bg-brand-blue/15 px-2 py-0.5 text-[10px] font-semibold text-info">
            SW → EN
          </span>
        </div>
        <div className="mt-3 flex h-9 items-center justify-center gap-1" aria-hidden="true">
          {[0.4, 0.8, 0.55, 1, 0.7, 0.95, 0.45, 0.85, 0.6, 1, 0.5, 0.75, 0.4, 0.9, 0.55].map((height, index) => (
            <span
              key={index}
              className="w-1 rounded-full brand-gradient animate-wave-bar"
              style={{ height: `${Math.round(height * 34)}px`, animationDelay: `${index * 65}ms` }}
            />
          ))}
        </div>
        <p className="mt-2 truncate text-xs italic text-content-secondary">{t('landing.preview.voiceTranscript')}</p>
        <p className="mt-1 text-[10px] font-semibold text-content-muted">{t('landing.preview.voiceLanguage')}</p>
      </TiltCard>
    </div>
  )
}
