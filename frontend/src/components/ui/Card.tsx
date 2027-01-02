import type { HTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean
  glow?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const paddingClasses: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
}

export function Card({
  interactive = false,
  glow = false,
  padding = 'md',
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={cn(
        'glass-panel gpu-accelerated relative rounded-3xl transition-[transform,border-color,box-shadow] duration-300 ease-out',
        paddingClasses[padding],
        interactive && 'cursor-pointer hover:-translate-y-0.5 hover:border-brand-cyan/40 hover:shadow-glow',
        glow && 'before:pointer-events-none before:absolute before:inset-0 before:rounded-3xl before:bg-brand-gradient-soft before:opacity-80',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}
