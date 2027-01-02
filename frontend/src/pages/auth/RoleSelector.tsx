import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Building2, Check, User, Wrench } from 'lucide-react'
import { useI18n } from '@/context/I18nContext'
import type { TranslationKey } from '@/i18n/dictionary'
import type { AccountRole } from '@/types/api'
import { cn } from '@/utils/cn'

const roles: Array<{
  id: AccountRole
  icon: typeof User
  labelKey: TranslationKey
  hintKey: TranslationKey
}> = [
  { id: 'customer', icon: User, labelKey: 'role.customer', hintKey: 'auth.roleHint.customer' },
  { id: 'fundi', icon: Wrench, labelKey: 'role.fundi', hintKey: 'auth.roleHint.fundi' },
  { id: 'organization', icon: Building2, labelKey: 'role.organization', hintKey: 'auth.roleHint.organization' },
]

export interface RoleSelectorProps {
  value: AccountRole
  onChange: (role: AccountRole) => void
}

export function RoleSelector({ value, onChange }: RoleSelectorProps) {
  const { t } = useI18n()
  const shouldReduceMotion = useReducedMotion()
  const activeRole = roles.some((role) => role.id === value) ? value : 'customer'

  return (
    <div className="space-y-2.5">
      <p id="role-selector-label" className="text-xs font-semibold uppercase tracking-wider text-content-secondary">
        {t('auth.selectRole')}
      </p>
      <div role="radiogroup" aria-labelledby="role-selector-label" className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {roles.map((role) => {
          const Icon = role.icon
          const active = role.id === activeRole
          return (
            <button
              key={role.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(role.id)}
              className={cn(
                'relative flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left transition-all duration-200',
                active
                  ? 'border-[#00C6FF] text-content-primary shadow-[0_0_0_1px_rgba(0,198,255,0.25),0_12px_32px_-16px_rgba(0,198,255,0.55)]'
                  : 'border-surface-border bg-surface-glass text-content-secondary hover:-translate-y-0.5 hover:border-[#00C6FF]/40',
              )}
            >
              {active ? (
                <motion.span
                  layoutId="role-selector-highlight"
                  transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 30 }}
                  className="pointer-events-none absolute inset-0 rounded-2xl bg-[var(--brand-gradient-soft)]"
                  aria-hidden="true"
                />
              ) : null}
              <span className="relative z-10 flex w-full items-center justify-between">
                <span className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-xl border transition-colors',
                  active ? 'border-[#00C6FF]/50 bg-brand-blue/25 text-[#00C6FF]' : 'border-surface-border bg-white/5 text-content-muted',
                )}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <AnimatePresence initial={false}>
                  {active ? (
                    <motion.span
                      initial={shouldReduceMotion ? false : { scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={shouldReduceMotion ? undefined : { scale: 0.5, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 480, damping: 26 }}
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-[#00C6FF] text-[#080B2B]"
                      aria-hidden="true"
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </span>
              <span className="relative z-10 text-xs font-bold">{t(role.labelKey)}</span>
              <span className="relative z-10 text-[10px] leading-snug text-content-muted">{t(role.hintKey)}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
