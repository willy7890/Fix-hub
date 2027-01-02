import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CornerDownLeft, LogIn, LogOut, Moon, Search, Sun, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { allNavItems } from '@/config/navigation'
import { useI18n } from '@/context/I18nContext'
import { useTheme } from '@/context/ThemeContext'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/utils/cn'

interface PaletteAction {
  id: string
  label: string
  group: string
  icon: typeof Search
  run: () => void
}

export interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const { t } = useI18n()
  const { theme, toggleTheme } = useTheme()
  const { isAuthenticated, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const actions = useMemo<PaletteAction[]>(() => {
    const items: PaletteAction[] = allNavItems
      .filter((item) => !item.to || item.to !== '/')
      .map((item) => ({
        id: `nav-${item.id}`,
        label: t(item.labelKey),
        group: t('nav.commandPaletteTitle'),
        icon: item.icon,
        run: () => {
          if (item.comingSoon || !item.to) {
            toast.info(t('common.comingSoon'))
          } else if (item.to.startsWith('/preview/dashboard?role=')) {
            window.location.assign(item.to)
          } else {
            navigate(item.to)
          }
        },
      }))

    items.push({
      id: 'action-home',
      label: t('nav.home'),
      group: t('nav.commandPaletteTitle'),
      icon: allNavItems[0]!.icon,
      run: () => navigate('/'),
    })
    items.push({
      id: 'action-theme',
      label: theme === 'dark' ? t('common.lightMode') : t('common.darkMode'),
      group: t('common.settings'),
      icon: theme === 'dark' ? Sun : Moon,
      run: () => toggleTheme(),
    })
    if (!isAuthenticated) {
      items.push({
        id: 'action-auth',
        label: t('common.signIn'),
        group: t('common.settings'),
        icon: LogIn,
        run: () => navigate('/auth'),
      })
    } else {
      items.push({
        id: 'action-logout',
        label: t('common.signOut'),
        group: t('common.settings'),
        icon: LogOut,
        run: () => {
          void logout().then(() => toast.info(t('auth.logoutSuccess')))
          navigate('/')
        },
      })
    }
    return items
  }, [t, theme, toggleTheme, isAuthenticated, logout, navigate, toast])

  const filtered = useMemo(() => {
    const clean = query.trim().toLowerCase()
    if (!clean) return actions
    return actions.filter((action) => action.label.toLowerCase().includes(clean))
  }, [actions, query])

  useEffect(() => {
    setActiveIndex(0)
  }, [query, open])

  useEffect(() => {
    if (!open) {
      setQuery('')
      return
    }
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus())
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.cancelAnimationFrame(frame)
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  const execute = useCallback(
    (action: PaletteAction | undefined) => {
      if (!action) return
      onClose()
      action.run()
    },
    [onClose],
  )

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => (filtered.length ? (index + 1) % filtered.length : 0))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => (filtered.length ? (index - 1 + filtered.length) % filtered.length : 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      execute(filtered[activeIndex])
    }
  }

  return (
    typeof document !== 'undefined' &&
    createPortal(
      <AnimatePresence>
        {open ? (
          <div className="fixed inset-0 z-[95] flex items-start justify-center px-4 pt-[10vh]">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/65 backdrop-blur-md"
              onClick={onClose}
              aria-hidden="true"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t('nav.commandPaletteTitle')}
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 450, damping: 34 }}
              className="glass-panel-strong relative z-10 w-full max-w-xl overflow-hidden rounded-3xl"
            >
              <div className="flex items-center gap-3 border-b border-surface-border px-5">
                <Search className="h-5 w-5 shrink-0 text-brand-cyan" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t('nav.commandPaletteHint')}
                  aria-label={t('nav.commandPaletteHint')}
                  className="h-14 w-full bg-transparent text-sm text-content-primary outline-none placeholder:text-content-muted"
                />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t('a11y.closeDialog')}
                  className="rounded-lg p-1.5 text-content-muted hover:text-content-primary"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="max-h-[52vh] overflow-y-auto p-2" role="listbox" aria-label={t('nav.commandPaletteTitle')}>
                {filtered.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-content-muted">{t('nav.noResults')}</p>
                ) : (
                  filtered.map((action, index) => {
                    const Icon = action.icon
                    const active = index === activeIndex
                    return (
                      <button
                        key={action.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onMouseEnter={() => setActiveIndex(index)}
                        onClick={() => execute(action)}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors',
                          active ? 'bg-brand-gradient-soft text-content-primary' : 'text-content-secondary',
                        )}
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-surface-border bg-surface-glass text-brand-cyan">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="flex-1 font-medium">{action.label}</span>
                        <span className="text-[10px] uppercase tracking-wider text-content-muted">{action.group}</span>
                        {active ? <CornerDownLeft className="h-3.5 w-3.5 text-brand-cyan" aria-hidden="true" /> : <ArrowRight className="h-3.5 w-3.5 opacity-0" aria-hidden="true" />}
                      </button>
                    )
                  })
                )}
              </div>
              <div className="flex items-center justify-between border-t border-surface-border px-5 py-2.5 text-[11px] text-content-muted">
                <span>↑↓ {t('common.next')} · ↵ {t('common.confirm')} · Esc {t('common.close')}</span>
                <span className="font-semibold text-brand-cyan">PataFundi</span>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>,
      document.body,
    )
  )
}
