import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/utils/cn'

export type BadgeVariant = 'brand' | 'success' | 'warning' | 'danger' | 'neutral'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  size?: 'sm' | 'md'
  mono?: boolean
}

const variantClasses: Record<BadgeVariant, string> = {
  brand: 'border-brand-cyan/35 bg-info-soft text-info',
  success: 'border-emerald-400/35 bg-success-soft text-success',
  warning: 'border-amber-400/35 bg-warning-soft text-warning',
  danger: 'border-rose-400/35 bg-danger-soft text-danger',
  neutral: 'border-surface-border-strong bg-white/5 text-content-secondary',
}

export function Badge({
  variant = 'neutral',
  leftIcon,
  rightIcon,
  size = 'sm',
  mono = false,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap',
        size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs',
        variantClasses[variant],
        mono && 'tabular-nums',
        className,
      )}
      {...rest}
    >
      {leftIcon}
      <span>{children}</span>
      {rightIcon}
    </span>
  )
}
