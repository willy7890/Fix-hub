import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Compass,
  LogOut,
  Mic,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useI18n } from '@/context/I18nContext'
import { useTheme } from '@/context/ThemeContext'
import { useToast } from '@/components/ui/Toast'
import { AppShell } from '@/components/layout/AppShell'
import { Badge, Button, Card, ErrorBoundary } from '@/components/ui'
import { LanguageToggle } from '@/components/layout/LanguageToggle'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import type { TranslationKey } from '@/i18n/dictionary'

export function WorkspacePage() {
  const { user, displayName, role, logout } = useAuth()
  const { t, language } = useI18n()
  const { theme, reducedMotion, setReducedMotion } = useTheme()
  const toast = useToast()
  const isDemoPreview =
    import.meta.env.DEV && window.location.pathname === '/preview/dashboard'

  const roleKey: TranslationKey = role === 'fundi' ? 'role.fundi' : 'role.customer'
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(language === 'sw' ? 'sw-TZ' : 'en-GB', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null

  return (
    <AppShell
      title={t('workspace.title')}
      breadcrumbs={[{ label: t('nav.home'), to: '/' }, { label: t('nav.workspace') }]}
    >
      <div className="space-y-8">
        {isDemoPreview ? (
          <div className="flex flex-col gap-3 rounded-xl border border-brand-cyan/30 bg-brand-blue/10 px-4 py-3 text-sm text-content-secondary sm:flex-row sm:items-center sm:justify-between">
            <span>
              {language === 'sw'
                ? 'Onyesho la mfano: akaunti hii si halisi na halitumii backend.'
                : 'Demo preview: this is a sample account and does not use the backend.'}
            </span>
            <div className="flex flex-wrap gap-2">
              <a
                href="/preview/dashboard?role=customer"
                className="rounded-lg border border-brand-cyan/30 px-3 py-2 text-xs font-semibold text-content-primary hover:bg-brand-cyan/10"
              >
                {language === 'sw' ? 'Dashibodi ya mteja' : 'Customer dashboard'}
              </a>
              <a
                href="/preview/dashboard?role=fundi"
                className="rounded-lg border border-brand-cyan/30 px-3 py-2 text-xs font-semibold text-content-primary hover:bg-brand-cyan/10"
              >
                {language === 'sw' ? 'Dashibodi ya fundi' : 'Fundi dashboard'}
              </a>
            </div>
          </div>
        ) : null}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-cyan">
              {t('brand.name')} · {role === 'fundi' ? t('role.fundi.short') : t('role.customer.short')}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-content-primary sm:text-4xl">
              {t('common.hello' as TranslationKey, { name: displayName })}
            </h1>
            <p className="mt-2 text-sm text-content-secondary">{t('workspace.subtitle')}</p>
          </div>
          <Badge variant={user?.is_verified ? 'success' : 'warning'} leftIcon={<BadgeCheck className="h-3.5 w-3.5" />}>
            {user?.is_verified ? t('workspace.verified') : t('workspace.pendingVerification')}
          </Badge>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <ErrorBoundary>
            <Card padding="lg" glow>
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl brand-gradient text-white shadow-glow">
                  <Sparkles className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-content-primary">{t('workspace.accountCard')}</h2>
                  <Badge variant="brand">{t(roleKey)}</Badge>
                </div>
              </div>
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between gap-3 rounded-xl bg-white/5 px-4 py-3">
                  <dt className="text-content-muted">{t('common.name')}</dt>
                  <dd className="truncate font-semibold text-content-primary">{displayName}</dd>
                </div>
                <div className="flex justify-between gap-3 rounded-xl bg-white/5 px-4 py-3">
                  <dt className="text-content-muted">{t('common.email')}</dt>
                  <dd className="truncate font-semibold text-content-primary">{user?.email}</dd>
                </div>
                <div className="flex justify-between gap-3 rounded-xl bg-white/5 px-4 py-3">
                  <dt className="text-content-muted">{t('common.phone')}</dt>
                  <dd className="tabular-nums font-semibold text-content-primary">{user?.phone}</dd>
                </div>
                {memberSince ? (
                  <div className="flex justify-between gap-3 rounded-xl bg-white/5 px-4 py-3">
                    <dt className="text-content-muted">{t('workspace.memberSince', { date: memberSince })}</dt>
                    <dd className="tabular-nums font-semibold text-content-primary">#{user?.id}</dd>
                  </div>
                ) : null}
              </dl>
            </Card>
          </ErrorBoundary>

          <ErrorBoundary>
            <Card id="preferences" padding="lg" className="scroll-mt-24">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brand-cyan/30 bg-brand-blue/15 text-brand-cyan">
                  <Settings className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="text-lg font-bold text-content-primary">{t('workspace.preferencesCard')}</h2>
              </div>
              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-3">
                  <span className="text-sm font-medium text-content-secondary">{t('common.language')}</span>
                  <LanguageToggle />
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-3">
                  <span className="text-sm font-medium text-content-secondary">{t('common.toggleTheme')}</span>
                  <ThemeToggle />
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-3">
                  <span className="text-sm font-medium text-content-secondary">{t('common.reducedMotion')}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={reducedMotion}
                    aria-label={t('common.reducedMotion')}
                    onClick={() => setReducedMotion(!reducedMotion)}
                    className={`relative h-7 w-12 rounded-full transition-colors ${reducedMotion ? 'brand-gradient' : 'bg-white/15'}`}
                  >
                    <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${reducedMotion ? 'left-6' : 'left-1'}`} />
                  </button>
                </div>
              </div>
              <p className="mt-4 text-xs text-content-muted">
                {theme === 'dark' ? t('common.darkMode') : t('common.lightMode')} · {language.toUpperCase()}
              </p>
            </Card>
          </ErrorBoundary>
        </div>

        <ErrorBoundary>
          <Card padding="lg">
            <h2 className="text-lg font-bold text-content-primary">{t('workspace.quickActions')}</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Button
                variant="secondary"
                className="justify-start"
                leftIcon={<Compass className="h-4 w-4 text-brand-cyan" />}
                rightIcon={<ArrowRight className="ml-auto h-4 w-4" />}
                onClick={() => toast.info(t('common.comingSoon'))}
              >
                {t('workspace.openDiscover')}
              </Button>
              <Button
                variant="secondary"
                className="justify-start"
                leftIcon={<Mic className="h-4 w-4 text-brand-cyan" />}
                rightIcon={<ArrowRight className="ml-auto h-4 w-4" />}
                onClick={() => toast.info(t('common.comingSoon'))}
              >
                {t('workspace.openVoice')}
              </Button>
              <Button
                variant="danger"
                className="justify-start"
                leftIcon={<LogOut className="h-4 w-4" />}
                onClick={() => {
                  void logout().then(() => toast.info(t('auth.logoutSuccess')))
                }}
              >
                {t('workspace.signOut')}
              </Button>
            </div>
          </Card>
        </ErrorBoundary>

        <Card id="support" padding="lg" className="scroll-mt-24">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-brand-cyan" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold text-content-primary">{t('nav.help')}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-content-secondary">{t('auth.demoHint')}</p>
              <Link to="/" className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-cyan hover:underline">
                {t('nav.home')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  )
}
