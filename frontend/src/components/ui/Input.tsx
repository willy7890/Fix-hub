import { forwardRef, useId } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils/cn'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftIcon?: ReactNode
  rightSlot?: ReactNode
  containerClassName?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    error,
    hint,
    leftIcon,
    rightSlot,
    id,
    className,
    containerClassName,
    required,
    ...rest
  },
  ref,
) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`

  return (
    <div className={cn('flex flex-col gap-1.5', containerClassName)}>
      {label ? (
        <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wider text-content-secondary">
          {label}
          {required ? <span className="ml-1 text-brand-cyan" aria-hidden="true">*</span> : null}
        </label>
      ) : null}
      <div className="relative flex items-center">
        {leftIcon ? (
          <span className="pointer-events-none absolute left-4 text-content-muted" aria-hidden="true">
            {leftIcon}
          </span>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={cn(
            'h-12 w-full rounded-xl border bg-surface-glass px-4 text-sm text-content-primary outline-none transition-all',
            'placeholder:text-content-muted/70',
            'focus:border-brand-cyan/70 focus:ring-2 focus:ring-brand-cyan/25',
            Boolean(leftIcon) && 'pl-11',
            Boolean(rightSlot) && 'pr-12',
            error ? 'border-semantic-danger/70 focus:border-semantic-danger focus:ring-semantic-danger/20' : 'border-surface-border',
            className,
          )}
          {...rest}
        />
        {rightSlot ? <span className="absolute right-2 flex items-center">{rightSlot}</span> : null}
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
})
