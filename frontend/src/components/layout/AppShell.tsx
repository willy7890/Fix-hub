import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Command, Menu, Search } from 'lucide-react'
import { useI18n } from '@/context/I18nContext'
import { BrandMark } from '@/components/BrandMark'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import type { BreadcrumbItem } from '@/components/ui/Breadcrumbs'
import { ThemeToggle } from './ThemeToggle'
import { LanguageToggle } from './LanguageToggle'
import { Sidebar } from './Sidebar'
import { MobileBottomNav } from './MobileBottomNav'
import { CommandPalette } from './CommandPalette'
import { FloatingVoiceMic } from '@/components/domain/FloatingVoiceMic'
import { useToast } from '@/components/ui/Toast'

export interface AppShellProps {
  children: ReactNode
  breadcrumbs?: BreadcrumbItem[]
  title?: string
}

export function AppShell({ children, breadcrumbs, title }: AppShellProps) {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const { t } = useI18n()
  const toast = useToast()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((current) => !current)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="min-h-screen">
      <a
        href="#main-content"
        className="sr-only-focusable fixed top-4 left-4 z-[110] rounded-xl brand-gradient px-4 py-2 text-sm font-semibold text-white"
      >
        {t('nav.skipToContent')}
      </a>

      <Sidebar onOpenCommandPalette={() => setPaletteOpen(true)} />

      <div className="flex min-h-screen flex-col lg:pl-[300px]">
        <header className="glass-panel sticky top-0 z-30 flex h-16 items-center justify-between gap-3 rounded-none border-x-0 border-t-0 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/" className="flex items-center gap-2 lg:hidden" aria-label={t('brand.name')}>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#080B2B]">
                <BrandMark size={20} />
              </span>
              <span className="text-sm font-extrabold tracking-tight text-content-primary">{t('brand.name')}</span>
            </Link>
            <div className="hidden min-w-0 lg:block">
              {breadcrumbs && breadcrumbs.length > 0 ? (
                <Breadcrumbs items={breadcrumbs} />
              ) : title ? (
                <h1 className="truncate text-base font-bold text-content-primary">{title}</h1>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label={t('a11y.openCommandPalette')}
              className="hidden h-10 items-center gap-2 rounded-xl border border-surface-border bg-surface-glass px-3 text-xs text-content-muted transition-colors hover:border-brand-cyan/50 sm:inline-flex"
            >
              <Search className="h-4 w-4 text-brand-cyan" aria-hidden="true" />
              <span>{t('common.commandHint')}</span>
              <kbd className="inline-flex items-center gap-0.5 rounded border border-surface-border px-1 font-mono text-[10px]">
                <Command className="h-2.5 w-2.5" aria-hidden="true" />K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label={t('a11y.openCommandPalette')}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-surface-border bg-surface-glass text-content-secondary sm:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <LanguageToggle compact />
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => toast.info(t('common.comingSoon'))}
              aria-label={t('common.notifications')}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-surface-border bg-surface-glass text-content-secondary hover:text-content-primary"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-semantic-warning" aria-hidden="true" />
            </button>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pb-10">
          {children}
        </main>
      </div>

      <MobileBottomNav />
      <FloatingVoiceMic />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  )
}
