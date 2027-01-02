import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowRight, BadgeCheck, FileText, Mic2, ShieldCheck } from 'lucide-react'
import { useI18n } from '@/context/I18nContext'
import { LandingNavbar } from './landing/LandingNavbar'
import { TypewriterCycle } from './landing/TypewriterCycle'
import { HeroPhotoGrid } from './landing/HeroPhotoGrid'
import { DiscoverySection } from './landing/DiscoverySection'
import { CountUpKpis } from './landing/CountUpKpis'
import { RolePreviewTabs } from './landing/RolePreviewTabs'
import { EnterpriseFooter } from './landing/EnterpriseFooter'

const trustCards = [
  { icon: BadgeCheck, title: 'landing.trust.card.0.title' as const, description: 'landing.trust.card.0.description' as const },
  { icon: FileText, title: 'landing.trust.card.1.title' as const, description: 'landing.trust.card.1.description' as const },
  { icon: ShieldCheck, title: 'landing.trust.card.2.title' as const, description: 'landing.trust.card.2.description' as const },
]

export function LandingPage() {
  const { t } = useI18n()
  const shouldReduceMotion = useReducedMotion()

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only-focusable fixed top-4 left-4 z-[110] rounded-xl brand-gradient px-4 py-2 text-sm font-semibold text-white"
      >
        {t('nav.skipToContent')}
      </a>

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[820px] overflow-hidden">
        <div className="ambient-mesh absolute -inset-24 animate-mesh-drift" />
        <div className="ambient-grid absolute inset-0" />
      </div>

      <div className="relative z-10">
        <LandingNavbar />

        <main id="main-content" tabIndex={-1}>
          <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-12 pb-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pt-16 lg:pb-16">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="min-w-0"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-cyan/30 bg-brand-blue/12 px-3.5 py-1.5 text-xs font-semibold text-info">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {t('landing.hero.badge')}
              </span>

              <h1 className="mt-6 text-4xl leading-[1.12] font-extrabold tracking-tight text-content-primary sm:text-5xl lg:text-6xl">
                <TypewriterCycle />
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-content-secondary">
                {t('landing.hero.description')}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#discover"
                  className="inline-flex h-12 items-center gap-2 rounded-xl brand-gradient px-6 text-sm font-bold text-white shadow-glow transition-shadow hover:shadow-[0_0_56px_-8px_rgba(0,114,255,0.85)]"
                >
                  {t('landing.hero.ctaPrimary')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link
                  to="/auth?mode=register&role=fundi"
                  className="glass-panel-strong inline-flex h-12 items-center gap-2 rounded-xl px-6 text-sm font-bold text-content-primary transition-colors hover:border-brand-cyan/50"
                >
                  <Mic2 className="h-4 w-4 text-brand-cyan" aria-hidden="true" />
                  {t('landing.hero.ctaSecondary')}
                </Link>
              </div>

              <a
                href="#nearby-fundis"
                className="mt-8 inline-flex items-center gap-2 text-xs font-semibold text-content-muted transition-colors hover:text-brand-cyan"
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                {t('landing.hero.scrollHint')}
              </a>
            </motion.div>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="min-w-0"
            >
              <HeroPhotoGrid />
            </motion.div>
          </section>

          <DiscoverySection />

          <CountUpKpis />

          <section id="trust" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-extrabold text-content-primary sm:text-4xl">{t('landing.trust.title')}</h2>
              <p className="mt-3 text-sm leading-relaxed text-content-secondary sm:text-base">{t('landing.trust.subtitle')}</p>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {trustCards.map((card, index) => (
                <motion.div
                  key={card.title}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: index * 0.08, type: 'spring', stiffness: 260, damping: 24 }}
                  className="glass-panel rounded-3xl p-6"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brand-cyan/30 bg-brand-blue/15 text-brand-cyan">
                    <card.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-content-primary">{t(card.title)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-content-secondary">{t(card.description)}</p>
                </motion.div>
              ))}
            </div>
          </section>

          <RolePreviewTabs />

          <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
            <div className="glass-panel relative overflow-hidden rounded-4xl p-8 sm:p-14">
              <div aria-hidden="true" className="ambient-mesh pointer-events-none absolute -inset-20 opacity-40" />
              <div className="relative z-10 flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
                <div className="max-w-xl">
                  <h2 className="text-3xl font-extrabold text-content-primary sm:text-4xl">{t('landing.cta.title')}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-content-secondary sm:text-base">{t('landing.cta.description')}</p>
                </div>
                <Link
                  to="/auth?mode=register&role=customer"
                  className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl brand-gradient px-7 text-sm font-bold text-white shadow-glow"
                >
                  {t('common.getStarted')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        </main>

        <EnterpriseFooter />
      </div>
    </div>
  )
}
