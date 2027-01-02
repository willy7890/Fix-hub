import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useI18n } from '@/context/I18nContext'
import { BrandMark } from '@/components/BrandMark'

export function EnterpriseFooter() {
  const { t } = useI18n()
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-surface-border bg-surface-glass-subtle">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#080B2B]">
                <BrandMark size={24} />
              </span>
              <span className="text-lg font-extrabold tracking-tight text-content-primary">{t('brand.name')}</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-content-muted">{t('brand.subtitle')}</p>
            <p className="mt-4 text-xs font-medium text-content-muted">{t('landing.footer.rights')}</p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-content-primary">{t('landing.footer.product')}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-content-muted">
              <li><a href="#how-it-works" className="hover:text-brand-cyan">{t('landing.nav.features')}</a></li>
              <li><a href="#roles" className="hover:text-brand-cyan">{t('landing.nav.roles')}</a></li>
              <li><a href="#trust" className="hover:text-brand-cyan">{t('landing.nav.trust')}</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-content-primary">{t('landing.footer.company')}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-content-muted">
              <li><Link to="/auth?mode=register&role=fundi" className="hover:text-brand-cyan">{t('common.joinFundi')}</Link></li>
              <li><Link to="/auth?mode=register&role=organization" className="hover:text-brand-cyan">{t('role.organization')}</Link></li>
              <li><Link to="/auth" className="hover:text-brand-cyan">{t('common.signIn')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-content-primary">{t('landing.footer.support')}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-content-muted">
              <li><Link to="/workspace#support" className="inline-flex items-center gap-1 hover:text-brand-cyan">{t('nav.help')} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></Link></li>
              <li><Link to="/workspace#preferences" className="hover:text-brand-cyan">{t('common.settings')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-surface-border pt-6 text-xs text-content-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} PataFundi (FixHub). {t('landing.footer.rights')}</p>
          <p className="tabular-nums">EN / SW · TSh · Tanzania</p>
        </div>
      </div>
    </footer>
  )
}
