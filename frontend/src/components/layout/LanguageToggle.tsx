import { Languages } from 'lucide-react'
import { useI18n } from '@/context/I18nContext'
import { cn } from '@/utils/cn'

export interface LanguageToggleProps {
  compact?: boolean
  className?: string
}

export function LanguageToggle({ compact = false, className }: LanguageToggleProps) {
  const { language, setLanguage, t } = useI18n()

  return (
    <div
      role="group"
      aria-label={t('common.language')}
      className={cn(
        'inline-flex items-center rounded-xl border border-surface-border bg-surface-glass p-1',
        className,
      )}
    >
      {!compact ? (
        <Languages className="ml-1.5 mr-1 h-4 w-4 text-content-muted" aria-hidden="true" />
      ) : null}
      {(['en', 'sw'] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLanguage(code)}
          aria-pressed={language === code}
          title={code === 'en' ? t('common.english') : t('common.swahili')}
          className={cn(
            'rounded-lg font-semibold transition-all',
            compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs',
            language === code
              ? 'bg-brand-gradient text-white shadow-glow'
              : 'text-content-muted hover:text-content-primary',
          )}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
