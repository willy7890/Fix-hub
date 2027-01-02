import { useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/utils/cn'

export interface TabItem {
  id: string
  label: string
  icon?: ReactNode
  badge?: ReactNode
  disabled?: boolean
}

export interface TabsProps {
  tabs: TabItem[]
  value: string
  onChange: (id: string) => void
  ariaLabel: string
  className?: string
  variant?: 'pill' | 'underline'
}

export function Tabs({
  tabs,
  value,
  onChange,
  ariaLabel,
  className,
  variant = 'pill',
}: TabsProps) {
  const groupId = useId()
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const shouldReduceMotion = useReducedMotion()

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const enabled = tabs.map((tab, i) => (tab.disabled ? null : i)).filter((i): i is number => i !== null)
    if (enabled.length === 0) return
    const position = enabled.indexOf(index)
    let nextPosition = position
    if (event.key === 'ArrowRight') nextPosition = (position + 1) % enabled.length
    else if (event.key === 'ArrowLeft') nextPosition = (position - 1 + enabled.length) % enabled.length
    else if (event.key === 'Home') nextPosition = 0
    else if (event.key === 'End') nextPosition = enabled.length - 1
    else return
    event.preventDefault()
    const nextIndex = enabled[nextPosition]
    if (nextIndex === undefined) return
    onChange(tabs[nextIndex]!.id)
    refs.current[nextIndex]?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'flex items-center gap-1 overflow-x-auto rounded-2xl border border-surface-border bg-surface-glass p-1',
        variant === 'underline' && 'rounded-none border-x-0 border-t-0 bg-transparent p-0',
        className,
      )}
    >
      {tabs.map((tab, index) => {
        const active = tab.id === value
        return (
          <button
            key={tab.id}
            ref={(node) => {
              refs.current[index] = node
            }}
            type="button"
            role="tab"
            id={`${groupId}-tab-${tab.id}`}
            aria-selected={active}
            aria-controls={`${groupId}-panel-${tab.id}`}
            tabIndex={active ? 0 : -1}
            disabled={tab.disabled}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              'relative inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors',
              variant === 'underline' && 'rounded-none px-3',
              active ? 'text-content-primary' : 'text-content-muted hover:text-content-secondary',
              tab.disabled && 'cursor-not-allowed opacity-40',
            )}
          >
            {active ? (
              <motion.span
                layoutId={`${groupId}-indicator`}
                transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                className={cn(
                  'absolute inset-0 rounded-xl border border-brand-cyan/35 bg-[var(--brand-gradient-soft)]',
                  variant === 'underline' && 'inset-x-0 inset-y-auto bottom-0 h-0.5 rounded-none bg-brand-gradient',
                )}
                aria-hidden="true"
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center gap-2">
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge}
            </span>
          </button>
        )
      })}
    </div>
  )
}
