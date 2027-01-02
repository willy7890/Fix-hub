import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Menu, X } from 'lucide-react'
import { useI18n } from '@/context/I18nContext'
import { useAuth } from '@/context/AuthContext'
import { BrandMark } from '@/components/BrandMark'
import { LanguageToggle } from '@/components/layout/LanguageToggle'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { cn } from '@/utils/cn'

const scrollLinks = [
  { href: '#how-it-works', key: 'landing.nav.features' as const },
  { href: '#roles', key: 'landing.nav.roles' as const },
  { href: '#trust', key: 'landing.nav.trust' as const },
]

export function LandingNavbar() {
  const { t } = useI18n()
  const { isAuthenticated } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6">
      <div className="glass-panel-strong mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 rounded-2xl px-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label={t('brand.name')}>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#080B2B]">
            <BrandMark size={24} />
          </span>
          <span className="min-w-0">
            <span className="block text-base font-extrabold tracking-tight text-content-primary">{t('brand.name')}</span>
            <span className="block text-[10px] font-medium tracking-widest text-content-muted uppercase">FixHub</span>
          </span>
        </Link>

        <nav aria-label={t('a11y.mainNavigation')} className="hidden items-center gap-1 md:flex">
          {scrollLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-content-secondary transition-colors hover:bg-white/10 hover:text-content-primary"
            >
              {t(link.key)}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <LanguageToggle compact />
          <ThemeToggle compact />
          {isAuthenticated ? (
            <Link
              to="/workspace"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl brand-gradient px-4 text-xs font-semibold text-white shadow-glow"
            >
              {t('nav.workspace')}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <>
              <Link
                to="/auth"
                className="rounded-xl px-3.5 py-2 text-sm font-semibold text-content-secondary transition-colors hover:text-content-primary"
              >
                {t('common.signIn')}
              </Link>
              <Link
                to="/auth?mode=register&role=fundi"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl brand-gradient px-4 text-xs font-semibold text-white shadow-glow transition-shadow hover:shadow-[0_0_48px_-8px_rgba(0,114,255,0.8)]"
              >
                {t('common.joinFundi')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <LanguageToggle compact />
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="landing-mobile-menu"
            aria-label={t('common.menu')}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-surface-border bg-surface-glass text-content-primary"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.nav
            id="landing-mobile-menu"
            aria-label={t('a11y.mainNavigation')}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={cn('glass-panel-strong mx-auto mt-2 max-w-7xl rounded-2xl p-4 md:hidden')}
          >
            <div className="flex flex-col gap-1">
              {scrollLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-content-secondary hover:bg-white/10 hover:text-content-primary"
                >
                  {t(link.key)}
                </a>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/auth" onClick={() => setMobileOpen(false)} className="inline-flex h-11 items-center justify-center rounded-xl border border-surface-border bg-surface-glass text-sm font-semibold text-content-primary">
                  {t('common.signIn')}
                </Link>
                <Link to="/auth?mode=register&role=fundi" onClick={() => setMobileOpen(false)} className="inline-flex h-11 items-center justify-center rounded-xl brand-gradient text-sm font-semibold text-white">
                  {t('common.joinFundi')}
                </Link>
              </div>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
