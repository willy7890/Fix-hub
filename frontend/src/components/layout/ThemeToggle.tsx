import { Moon, Sun } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { useTheme } from '@/context/ThemeContext'
import { useI18n } from '@/context/I18nContext'
import { cn } from '@/utils/cn'

export interface ThemeToggleProps {
  compact?: boolean
  className?: string
}

export function ThemeToggle({ compact = false, className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()
  const { t } = useI18n()
  const shouldReduceMotion = useReducedMotion()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={t('common.toggleTheme')}
      aria-pressed={isDark}
      title={isDark ? t('common.lightMode') : t('common.darkMode')}
      className={cn(
        'group inline-flex items-center justify-center gap-2 rounded-xl border border-surface-border bg-surface-glass text-content-secondary transition-colors hover:border-brand-cyan/50 hover:text-content-primary',
        compact ? 'h-10 w-10' : 'h-10 px-3',
        className,
      )}
    >
      <motion.span
        key={theme}
        initial={shouldReduceMotion ? false : { rotate: -45, opacity: 0, scale: 0.8 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        className="inline-flex"
      >
        {isDark ? <Moon className="h-4 w-4" aria-hidden="true" /> : <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />}
      </motion.span>
      {!compact ? (
        <span className="text-xs font-semibold">{isDark ? t('common.darkMode') : t('common.lightMode')}</span>
      ) : null}
    </button>
  )
}
