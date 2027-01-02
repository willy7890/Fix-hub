import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  Command,
  Languages,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
} from 'lucide-react'
import { BrandMark } from '@/components/BrandMark'
import { sidebarNavGroups } from '@/config/navigation'
import type { NavItem } from '@/config/navigation'
import { useI18n } from '@/context/I18nContext'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import { Tooltip } from '@/components/ui/Tooltip'
import { useToast } from '@/components/ui/Toast'
import { LanguageToggle } from './LanguageToggle'
import { cn } from '@/utils/cn'
import { storage } from '@/services/storage'

export interface SidebarProps {
  onOpenCommandPalette: () => void
}

export function Sidebar({ onOpenCommandPalette }: SidebarProps) {
  const [collapsed, setCollapsed] = useState<boolean>(() => storage.get<boolean>('sidebarCollapsed', true))
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ workspace: true })
  const { t, toggleLanguage } = useI18n()
  const { user, displayName, isAuthenticated, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const shouldReduceMotion = useReducedMotion()

  const toggleCollapsed = () => {
    setCollapsed((current) => {
      const next = !current
      storage.set('sidebarCollapsed', next)
      return next
    })
  }

  const activeId = useMemo(() => {
    let found = ''
    const currentPath = `${location.pathname}${location.search}`
    for (const group of sidebarNavGroups) {
      for (const item of group.items) {
        if (item.to && (location.pathname === item.to || currentPath === item.to)) found = item.id
        for (const child of item.children ?? []) {
          if (child.to && (location.pathname === child.to || currentPath === child.to)) found = child.id
        }
      }
    }
    return found
  }, [location.pathname, location.search])

  const handleSelect = (item: NavItem) => {
    if (item.comingSoon || !item.to) {
      toast.info(t('common.comingSoon'))
      return
    }
    if (item.to.startsWith('/preview/dashboard?role=')) {
      window.location.assign(item.to)
      return
    }
    if (item.children && item.children.length > 0) {
      setOpenGroups((current) => ({ ...current, [item.id]: !current[item.id] }))
    }
    navigate(item.to)
  }

  const initials = (displayName || 'PF')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  return (
    <motion.aside
      aria-label={t('a11y.mainNavigation')}
      animate={{ width: collapsed ? 76 : 272 }}
      transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 32 }}
      className="glass-panel-strong fixed top-4 bottom-4 left-4 z-40 hidden flex-col overflow-hidden rounded-3xl lg:flex"
    >
      <div className={cn('flex h-16 shrink-0 items-center border-b border-surface-border', collapsed ? 'justify-center px-2' : 'justify-between px-4')}>
        {collapsed ? (
          <Tooltip content={t('brand.name')} side="right">
            <button
              type="button"
              onClick={() => navigate('/')}
              aria-label={t('nav.home')}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#080B2B]"
            >
              <BrandMark size={24} />
            </button>
          </Tooltip>
        ) : (
          <button type="button" onClick={() => navigate('/')} className="flex items-center gap-2.5 text-left">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#080B2B]">
              <BrandMark size={24} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-extrabold tracking-tight text-content-primary">{t('brand.name')}</span>
              <span className="block text-[10px] text-content-muted">FixHub</span>
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? t('common.expandSidebar') : t('common.collapseSidebar')}
          title={collapsed ? t('common.expandSidebar') : t('common.collapseSidebar')}
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-xl text-content-muted transition-colors hover:bg-white/10 hover:text-content-primary',
            collapsed && 'absolute top-16 left-1/2 -translate-x-1/2 border border-surface-border bg-surface-glass',
          )}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className={cn('py-3', collapsed ? 'px-2.5' : 'px-3')}>
        {collapsed ? (
          <Tooltip content={t('common.commandHint')} side="right">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              aria-label={t('a11y.openCommandPalette')}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-surface-border bg-surface-glass text-content-muted transition-colors hover:border-brand-cyan/50 hover:text-brand-cyan"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </Tooltip>
        ) : (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label={t('a11y.openCommandPalette')}
            className="flex h-10 w-full items-center gap-2.5 rounded-xl border border-surface-border bg-surface-glass px-3 text-xs text-content-muted transition-colors hover:border-brand-cyan/50"
          >
            <Search className="h-4 w-4 text-brand-cyan" aria-hidden="true" />
            <span className="flex-1 text-left">{t('common.searchPlaceholder')}</span>
            <kbd className="inline-flex items-center gap-0.5 rounded-md border border-surface-border bg-white/5 px-1.5 py-0.5 font-mono text-[10px]">
              <Command className="h-2.5 w-2.5" aria-hidden="true" />K
            </kbd>
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto overflow-x-hidden py-2" aria-label={t('a11y.mainNavigation')}>
        {sidebarNavGroups.map((group) => (
          <div key={group.id}>
            {!collapsed ? (
              <p className="mb-2 px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-content-muted">
                {t(group.labelKey)}
              </p>
            ) : <div className="mx-auto mb-2 h-px w-8 bg-surface-border" aria-hidden="true" />}
            <div className={cn('space-y-1', collapsed ? 'px-2.5' : 'px-3')}>
              {group.items.map((item) => {
                const Icon = item.icon
                const active = activeId === item.id
                const hasChildren = Boolean(item.children && item.children.length > 0)
                const expanded = Boolean(openGroups[item.id])

                const button = (
                  <button
                    type="button"
                    onClick={() => handleSelect(item)}
                    aria-current={active ? 'page' : undefined}
                    aria-expanded={hasChildren && !collapsed ? expanded : undefined}
                    className={cn(
                      'group relative flex h-11 w-full items-center rounded-xl text-sm font-medium transition-all',
                      collapsed ? 'justify-center' : 'gap-3 px-3',
                      active
                        ? 'border border-brand-cyan/35 bg-brand-gradient-soft text-content-primary'
                        : 'text-content-secondary hover:bg-white/10 hover:text-content-primary',
                    )}
                  >
                    {active ? (
                      <span className="absolute top-2 bottom-2 left-0 w-0.5 rounded-full brand-gradient" aria-hidden="true" />
                    ) : null}
                    <Icon className={cn('h-[18px] w-[18px] shrink-0', active ? 'text-brand-cyan' : 'text-content-muted group-hover:text-brand-cyan')} aria-hidden="true" />
                    {!collapsed ? <span className="flex-1 truncate text-left">{t(item.labelKey)}</span> : null}
                    {!collapsed && item.badge ? (
                      <span className="tabular-nums flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-blue px-1.5 text-[10px] font-bold text-white">
                        {item.badge}
                      </span>
                    ) : null}
                    {collapsed && item.badge ? (
                      <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand-cyan ring-2 ring-surface-elevated" aria-hidden="true" />
                    ) : null}
                    {!collapsed && hasChildren ? (
                      <ChevronDown
                        className={cn('h-3.5 w-3.5 text-content-muted transition-transform', expanded && 'rotate-180')}
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                )

                return (
                  <div key={item.id}>
                    {collapsed ? (
                      <Tooltip content={t(item.labelKey)} side="right">
                        {button}
                      </Tooltip>
                    ) : (
                      button
                    )}
                    {!collapsed && hasChildren && expanded ? (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        transition={{ duration: 0.2 }}
                        className="ml-6 mt-1 space-y-1 border-l border-surface-border pl-3"
                      >
                        {item.children?.map((child) => {
                          const ChildIcon = child.icon
                          const childActive = activeId === child.id
                          return (
                            <button
                              key={child.id}
                              type="button"
                              onClick={() => handleSelect(child)}
                              className={cn(
                                'flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-xs font-medium transition-colors',
                                childActive
                                  ? 'bg-brand-gradient-soft text-content-primary'
                                  : 'text-content-muted hover:bg-white/5 hover:text-content-primary',
                              )}
                            >
                              <ChildIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span className="flex-1 truncate text-left">{t(child.labelKey)}</span>
                              {child.comingSoon ? (
                                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-content-muted">Soon</span>
                              ) : null}
                            </button>
                          )
                        })}
                      </motion.div>
                    ) : null}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className={cn('shrink-0 space-y-3 border-t border-surface-border py-3', collapsed ? 'px-2.5' : 'px-3')}>
        {collapsed ? (
          <>
            <Tooltip content={t('common.notifications')} side="right">
              <button
                type="button"
                onClick={() => toast.info(t('common.comingSoon'))}
                aria-label={t('common.notifications')}
                className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-surface-border bg-surface-glass text-content-muted hover:text-content-primary"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-semantic-warning" aria-hidden="true" />
              </button>
            </Tooltip>
            <Tooltip content={theme === 'dark' ? t('common.lightMode') : t('common.darkMode')} side="right">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={t('common.toggleTheme')}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-surface-border bg-surface-glass text-content-muted hover:text-content-primary"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
              </button>
            </Tooltip>
            <Tooltip content={t('common.language')} side="right">
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label={t('common.language')}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-surface-border bg-surface-glass text-[11px] font-bold text-content-muted hover:text-content-primary"
              >
                <Languages className="h-4 w-4" aria-hidden="true" />
              </button>
            </Tooltip>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <LanguageToggle compact className="flex-1 justify-center" />
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={t('common.toggleTheme')}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-surface-border bg-surface-glass text-content-muted hover:text-content-primary"
              >
                {theme === 'dark' ? <Moon className="h-4 w-4" aria-hidden="true" /> : <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => toast.info(t('common.comingSoon'))}
                aria-label={t('common.notifications')}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-surface-border bg-surface-glass text-content-muted hover:text-content-primary"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-semantic-warning" aria-hidden="true" />
              </button>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-surface-border bg-surface-glass p-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl brand-gradient text-xs font-bold text-white">
                {isAuthenticated ? initials : 'PF'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-content-primary">
                  {isAuthenticated ? displayName : t('common.signIn')}
                </p>
                <p className="truncate text-[10px] text-content-muted">
                  {isAuthenticated
                    ? user?.role === 'fundi'
                      ? t('role.fundi.short')
                      : t('role.customer.short')
                    : t('brand.name')}
                </p>
              </div>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => {
                    void logout()
                    navigate('/')
                  }}
                  aria-label={t('common.signOut')}
                  title={t('common.signOut')}
                  className="rounded-lg p-1.5 text-content-muted hover:text-rose-400"
                >
                  <PanelLeftClose className="h-3.5 w-3.5 rotate-180" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </>
        )}
      </div>
    </motion.aside>
  )
}
