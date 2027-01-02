import { motion, useReducedMotion } from 'framer-motion'
import { BadgeCheck, LockKeyhole, ShieldCheck, Star } from 'lucide-react'
import { useI18n } from '@/context/I18nContext'
import { BrandMark } from '@/components/BrandMark'

export interface AuthVisualPanelProps {
  mode: 'login' | 'register' | 'forgot'
}

export function AuthVisualPanel({ mode }: AuthVisualPanelProps) {
  const { t } = useI18n()
  const shouldReduceMotion = useReducedMotion()
  const shifted = mode === 'register'

  return (
    <section className="relative hidden w-full overflow-hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:min-h-screen">
      <motion.img
        src="/images/sikwe-scarter-IH_9wWlo3UA-unsplash.jpg"
        alt=""
        aria-hidden="true"
        animate={shouldReduceMotion ? undefined : { scale: shifted ? 1.04 : 1, x: shifted ? -12 : 0 }}
        transition={{ type: 'spring', stiffness: 140, damping: 26 }}
        className="gpu-accelerated absolute inset-0 h-full w-full object-cover object-top"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0B0F19]/95 via-[#0B0F19]/55 to-[#0B0F19]/25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#0B0F19]/30 via-transparent to-transparent"
      />

      <div className="relative z-10 flex h-full flex-col justify-between p-8 xl:p-10">
        <a href="/" className="inline-flex w-fit items-center gap-2.5" aria-label={t('brand.name')}>
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0B0F19]/70 backdrop-blur-md">
            <BrandMark size={26} />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-white">{t('brand.name')}</span>
        </a>

        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#00C8F0] backdrop-blur-md">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t('landing.hero.badge')}
          </span>
          <h1 className="mt-6 max-w-xl text-4xl leading-[1.12] font-extrabold tracking-tight text-white xl:text-5xl">
            {t('auth.heroTitle')}
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">{t('auth.heroSubtitle')}</p>

          <div className="mt-8 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xl">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-white">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-[#00C8F0]" aria-hidden="true" />
                {t('auth.trust.nida')}
              </span>
              <span className="text-white/30" aria-hidden="true">•</span>
              <span>{t('auth.trust.quotes')}</span>
              <span className="text-white/30" aria-hidden="true">•</span>
              <span>{t('auth.trust.escrow')}</span>
            </div>
            <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3 text-xs text-white/75">
              <Star className="h-4 w-4 fill-[#00C8F0] text-[#00C8F0]" aria-hidden="true" />
              <span className="font-bold text-white">4.9/5</span>
              <span>{t('auth.trust.rating')}</span>
            </div>
          </div>

          <p className="mt-5 flex items-center gap-2 text-xs text-white/55">
            <LockKeyhole className="h-3.5 w-3.5 text-[#00C8F0]" aria-hidden="true" />
            {t('auth.demoHint')}
          </p>
        </div>
      </div>
    </section>
  )
}
