import { forwardRef } from 'react'
import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import type { HTMLMotionProps } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { cn } from '@/utils/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children?: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  fullWidth?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs gap-1.5 rounded-xl',
  md: 'h-11 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-[3.25rem] px-7 text-base gap-2.5 rounded-2xl',
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'brand-gradient text-white shadow-glow hover:shadow-[0_0_48px_-8px_rgba(0,114,255,0.75)] border border-white/20',
  secondary:
    'glass-panel-strong text-content-primary hover:border-brand-cyan/50 hover:shadow-glow-cyan',
  outline:
    'border border-surface-border-strong bg-transparent text-content-primary hover:border-brand-cyan/60 hover:bg-white/5',
  ghost: 'bg-transparent text-content-secondary hover:bg-white/10 hover:text-content-primary',
  danger:
    'bg-semantic-danger/15 border border-semantic-danger/40 text-rose-400 hover:bg-semantic-danger/25',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    fullWidth = false,
    leftIcon,
    rightIcon,
    disabled,
    className,
    children,
    type = 'button',
    ...rest
  },
  ref,
) {
  const shouldReduceMotion = useReducedMotion()
  const isDisabled = disabled || loading

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      whileTap={shouldReduceMotion || isDisabled ? undefined : { scale: 0.975 }}
      whileHover={shouldReduceMotion || isDisabled ? undefined : { y: -1 }}
      transition={{ type: 'spring', stiffness: 520, damping: 30 }}
      className={cn(
        'relative inline-flex select-none items-center justify-center overflow-hidden font-semibold tracking-tight transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-transparent',
        'disabled:cursor-not-allowed disabled:opacity-55',
        sizeClasses[size],
        variantClasses[variant],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : leftIcon}
      <span>{children}</span>
      {!loading && rightIcon}
    </motion.button>
  )
})
