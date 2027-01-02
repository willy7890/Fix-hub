import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, ShieldCheck, Sparkles, UserCog, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '@/context/I18nContext'
import { Tabs } from '@/components/ui/Tabs'
import type { TabItem } from '@/components/ui/Tabs'
import type { TranslationKey } from '@/i18n/dictionary'

const roleConfigs = [
  { id: 'customer', icon: Users, cta: 'common.getStarted', href: '/auth?mode=register&role=customer' },
  { id: 'fundi', icon: Sparkles, cta: 'common.joinFundi', href: '/auth?mode=register&role=fundi' },
  { id: 'organization', icon: UserCog, cta: 'common.getStarted', href: '/auth?mode=register&role=organization' },
  { id: 'admin', icon: ShieldCheck, cta: 'common.signIn', href: '/auth?mode=login' },
] as const

export function RolePreviewTabs() {
  const { t } = useI18n()
  const [active, setActive] = useState<string>('customer')

  const tabs: TabItem[] = roleConfigs.map((config) => ({
    id: config.id,
    label: t(`role.${config.id}` as TranslationKey),
    icon: <config.icon className="h-4 w-4" aria-hidden="true" />,
  }))

  const current = roleConfigs.find((config) => config.id === active) ?? roleConfigs[0]

  return (
    <section id="roles" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-extrabold text-content-primary sm:text-4xl">{t('landing.roles.title')}</h2>
        <p className="mt-3 text-sm leading-relaxed text-content-secondary sm:text-base">{t('landing.roles.subtitle')}</p>
      </div>

      <div className="mt-10 overflow-x-auto pb-1">
        <Tabs
          tabs={tabs}
          value={active}
          onChange={setActive}
          ariaLabel={t('landing.roles.title')}
          className="mx-auto w-max min-w-full justify-start sm:w-auto"
        />
      </div>

      <div className="glass-panel mt-6 rounded-3xl p-6 sm:p-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]"
          >
            <div>
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl brand-gradient text-white shadow-glow">
                <current.icon className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="mt-6 text-2xl font-extrabold text-content-primary sm:text-3xl">
                {t(`landing.roles.${current.id}.title` as TranslationKey)}
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-content-secondary sm:text-base">
                {t(`landing.roles.${current.id}.description` as TranslationKey)}
              </p>
              <Link
                to={current.href}
                className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl brand-gradient px-6 text-sm font-semibold text-white shadow-glow"
              >
                {t(current.cta)}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="space-y-3 rounded-2xl border border-surface-border bg-surface-glass p-5 sm:p-6">
              {[0, 1, 2].map((bullet) => (
                <div key={bullet} className="flex items-start gap-3 rounded-xl bg-white/5 px-3.5 py-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-medium text-content-secondary">
                    {t(`landing.roles.${current.id}.bullet.${bullet}` as TranslationKey)}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
