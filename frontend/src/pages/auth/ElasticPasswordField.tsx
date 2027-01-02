import { forwardRef, useId, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Check, Circle, Eye, EyeOff } from 'lucide-react'
import { useI18n } from '@/context/I18nContext'
import type { TranslationKey } from '@/i18n/dictionary'
import { cn } from '@/utils/cn'

export interface PasswordRule {
  key: TranslationKey
  passed: boolean
}

export interface PasswordStrength {
  score: number
  tier: 'empty' | 'weak' | 'medium' | 'strong'
  rules: PasswordRule[]
}

export function getPasswordStrength(value: string): PasswordStrength {
  const rules: PasswordRule[] = [
    { key: 'auth.passwordRule.length', passed: value.length >= 8 },
    { key: 'auth.passwordRule.upper', passed: /[A-Z]/.test(value) },
    { key: 'auth.passwordRule.number', passed: /\d/.test(value) },
    { key: 'auth.passwordRule.symbol', passed: /[^A-Za-z0-9]/.test(value) },
  ]
  const score = rules.filter((rule) => rule.passed).length
  const tier: PasswordStrength['tier'] =
    value.length === 0
      ? 'empty'
      : score <= 1
        ? 'weak'
        : score <= 3
          ? 'medium'
          : 'strong'
  return { score, tier, rules }
}

export interface ElasticPasswordFieldProps {
  value: string
  onChange: (value: string) => void
  label?: string
  placeholder?: string
  error?: string
  autoComplete?: string
  id?: string
  required?: boolean
  showRules?: boolean
  validateStrength?: boolean
}

const tierColors: Record<PasswordStrength['tier'], string> = {
  empty: 'rgba(148, 163, 184, 0.4)',
  weak: '#EF4444',
  medium: '#F59E0B',
  strong: '#10B981',
}

const tierTextClasses: Record<PasswordStrength['tier'], string> = {
  empty: 'text-content-muted',
  weak: 'text-danger',
  medium: 'text-warning',
  strong: 'text-success',
}

export const ElasticPasswordField = forwardRef<HTMLInputElement, ElasticPasswordFieldProps>(
  function ElasticPasswordField(
    { value, onChange, label, placeholder, error, autoComplete, id, required, showRules = true, validateStrength = true },
    ref,
  ) {
    const { t } = useI18n()
    const shouldReduceMotion = useReducedMotion()
    const generatedId = useId()
    const inputId = id ?? generatedId
    const strength = getPasswordStrength(value)
    const [visible, setVisible] = useState(false)
    const hasError = Boolean(error) || (validateStrength && value.length > 0 && strength.score < 3)
    const activeTier = hasError ? 'weak' : strength.tier
    const color = hasError ? tierColors.weak : tierColors[strength.tier]

    return (
      <div className="flex flex-col gap-2">
        <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wider text-content-secondary">
          {label ?? t('common.password')}
          {required ? <span className="ml-1 text-brand-cyan" aria-hidden="true">*</span> : null}
        </label>

        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={visible ? 'text' : 'password'}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder ?? t('auth.placeholder.password')}
            autoComplete={autoComplete}
            required={required}
            aria-invalid={hasError || undefined}
            aria-describedby={`${inputId}-strength`}
            className={cn(
              'h-12 w-full rounded-xl border bg-surface-glass px-4 pr-12 text-sm text-content-primary outline-none transition-colors',
              'placeholder:text-content-muted/70 focus:border-brand-cyan/70',
              hasError ? 'border-semantic-danger/70 focus:border-semantic-danger' : 'border-surface-border',
            )}
          />
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-label={visible ? t('a11y.hidePassword') : t('a11y.showPassword')}
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-2 text-content-muted transition-colors hover:text-content-primary"
          >
            {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
          </button>

          <div className="pointer-events-none absolute right-4 bottom-0 left-0 h-[3px] overflow-hidden rounded-b-xl">
            <motion.span
              key={activeTier}
              initial={shouldReduceMotion ? false : { scaleX: 0.2, opacity: 0.4 }}
              animate={
                shouldReduceMotion
                  ? { scaleX: 1, opacity: 1 }
                  : activeTier === 'weak' && value.length > 0
                    ? { scaleX: 1, opacity: 1, x: [0, -7, 7, -4, 4, 0] }
                    : { scaleX: 1, opacity: 1, x: 0 }
              }
              transition={
                activeTier === 'weak' && value.length > 0
                  ? { x: { duration: 0.42, ease: 'easeOut' }, default: { type: 'spring', stiffness: 620, damping: 13 } }
                  : { type: 'spring', stiffness: 520, damping: 20 }
              }
              style={{ backgroundColor: color, boxShadow: `0 0 14px ${color}` }}
              className="block h-full w-full origin-left rounded-full"
            />
          </div>
        </div>

        <div id={`${inputId}-strength`} className="space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-content-muted">{t('auth.passwordStrength.label')}</span>
            <span className={cn('font-bold transition-colors', tierTextClasses[activeTier])}>
              {error ?? t(`auth.passwordStrength.${activeTier}` as TranslationKey)}
            </span>
          </div>
          {showRules ? (
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
              {strength.rules.map((rule) => (
                <li
                  key={rule.key}
                  className={cn(
                    'inline-flex items-center gap-1.5 text-[11px] transition-colors',
                    rule.passed ? 'text-success' : 'text-content-muted',
                  )}
                >
                  {rule.passed ? (
                    <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="h-2.5 w-2.5 shrink-0 opacity-60" aria-hidden="true" />
                  )}
                  <span>{t(rule.key)}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    )
  },
)
