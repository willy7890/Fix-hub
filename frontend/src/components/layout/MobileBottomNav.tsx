import { motion, useReducedMotion } from 'framer-motion'
import { useLocation, useNavigate } from 'react-router-dom'
import { mobileBottomNav } from '@/config/navigation'
import { useI18n } from '@/context/I18nContext'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/utils/cn'

export function MobileBottomNav() {
  const { t } = useI18n()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const shouldReduceMotion = useReducedMotion()

  return (
    <nav
      aria-label={t('a11y.mainNavigation')}
      className="glass-panel-strong safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-surface-border px-2 pt-1.5 lg:hidden"
    >
      <ul className="mx-auto flex w-full max-w-lg items-stretch justify-between gap-0.5">
        {mobileBottomNav.map((item) => {
          const Icon = item.icon
          const active = item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to ?? '___')
          return (
            <li key={item.id} className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => {
                  if (item.comingSoon || !item.to) {
                    toast.info(t('common.comingSoon'))
                    return
                  }
                  navigate(item.to)
                }}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex w-full flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[10px] font-semibold transition-colors',
                  active ? 'text-brand-cyan' : 'text-content-muted hover:text-content-secondary',
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="mobile-nav-active"
                    transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 480, damping: 34 }}
                    className="absolute inset-x-2 top-0 h-0.5 rounded-full brand-gradient"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {item.badge ? (
                    <span className="absolute -top-1 -right-1.5 h-2 w-2 rounded-full bg-semantic-warning ring-2 ring-surface-elevated" aria-hidden="true" />
                  ) : null}
                </span>
                <span className="truncate">{t(item.labelKey)}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
