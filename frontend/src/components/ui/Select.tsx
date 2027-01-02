import { useId } from 'react'
import type { SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: SelectOption[]
  error?: string
  hint?: string
  placeholder?: string
  containerClassName?: string
}

export function Select({
  label,
  options,
  error,
  hint,
  placeholder,
  id,
  className,
  containerClassName,
  required,
  ...rest
}: SelectProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const messageId = `${selectId}-message`

  return (
    <div className={cn('flex flex-col gap-1.5', containerClassName)}>
      {label ? (
        <label htmlFor={selectId} className="text-xs font-semibold uppercase tracking-wider text-content-secondary">
          {label}
          {required ? <span className="ml-1 text-brand-cyan" aria-hidden="true">*</span> : null}
        </label>
      ) : null}
      <div className="relative">
        <select
          id={selectId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={cn(
            'h-12 w-full appearance-none rounded-xl border bg-surface-glass px-4 pr-11 text-sm text-content-primary outline-none transition-all',
            'focus:border-brand-cyan/70 focus:ring-2 focus:ring-brand-cyan/25',
            error ? 'border-semantic-danger/70' : 'border-surface-border',
            className,
          )}
          {...rest}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled} className="bg-surface-elevated text-content-primary">
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-content-muted"
          aria-hidden="true"
        />
      </div>
      {error ? (
        <p id={messageId} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="text-xs text-content-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
