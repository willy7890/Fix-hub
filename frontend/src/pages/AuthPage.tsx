import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react'
import { useI18n } from '@/context/I18nContext'
import { BrandMark } from '@/components/BrandMark'
import { useAuth } from '@/context/AuthContext'
import { ApiError } from '@/services/api'
import { checkNidaAvailability, formatNida, isValidFullName, isValidNidaBirthDate, isValidNidaFormat, nidaToDigits, registerNida } from '@/services/nida'
import { Button, Input, Modal, Tabs } from '@/components/ui'
import type { TabItem } from '@/components/ui'
import { useToast } from '@/components/ui/Toast'
import { LanguageToggle } from '@/components/layout/LanguageToggle'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { ElasticPasswordField, getPasswordStrength } from './auth/ElasticPasswordField'
import { RoleSelector } from './auth/RoleSelector'
import { AuthVisualPanel } from './auth/AuthVisualPanel'
import type { AccountRole, BackendRole } from '@/types/api'

type AuthMode = 'login' | 'register' | 'forgot'

const modeOrder: AuthMode[] = ['login', 'register', 'forgot']
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^\+?[0-9\s()-]{9,18}$/

const slideVariants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 32 }),
  center: { opacity: 1, x: 0 },
  exit: (direction: number) => ({ opacity: 0, x: direction * -32 }),
}

function isPhoneLike(value: string): boolean {
  return /^[+\d]/.test(value.trim()) && !value.includes('@')
}

function toBackendRole(role: AccountRole): BackendRole {
  if (role === 'fundi' || role === 'organization') return 'fundi'
  return 'customer'
}

function parseRole(value: string | null): AccountRole {
  if (value === 'fundi' || value === 'organization') return value
  return 'customer'
}

function parseMode(value: string | null): AuthMode {
  if (value === 'register' || value === 'forgot') return value
  return 'login'
}

export function AuthPage() {
  const { t } = useI18n()
  const { login, register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const shouldReduceMotion = useReducedMotion()

  const [mode, setMode] = useState<AuthMode>(() => parseMode(searchParams.get('mode')))
  const [direction, setDirection] = useState(1)
  const [role, setRole] = useState<AccountRole>(() => parseRole(searchParams.get('role')))
  const [fullName, setFullName] = useState('')
  const [fullNameError, setFullNameError] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [nidaNumber, setNidaNumber] = useState('')
  const [nidaError, setNidaError] = useState('')
  const [nidaStatus, setNidaStatus] = useState<'idle' | 'checking' | 'available' | 'duplicate'>('idle')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [recoverSent, setRecoverSent] = useState(false)
  const [googleModalOpen, setGoogleModalOpen] = useState(false)

  const nextParam = searchParams.get('next')
  const safeNext = nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : null
  const from = safeNext ?? (location.state as { from?: string } | null)?.from ?? '/workspace'

  useEffect(() => {
    if (role !== 'fundi') {
      setNidaStatus('idle')
      return
    }
    if (!isValidNidaFormat(nidaNumber)) {
      setNidaStatus('idle')
      return
    }
    let active = true
    setNidaStatus('checking')
    const timer = window.setTimeout(async () => {
      const result = await checkNidaAvailability(nidaNumber)
      if (!active) return
      setNidaStatus(result.available ? 'available' : 'duplicate')
      setNidaError(result.available ? '' : t('auth.nidaDuplicate'))
    }, 250)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [nidaNumber, role, t])

  const changeMode = (next: AuthMode) => {
    setDirection(modeOrder.indexOf(next) >= modeOrder.indexOf(mode) ? 1 : -1)
    setMode(next)
    setFormError('')
    setRecoverSent(false)
    const params = new URLSearchParams(searchParams)
    if (next === 'login') params.delete('mode')
    else params.set('mode', next)
    setSearchParams(params, { replace: true })
  }

  const changeRole = (next: AccountRole) => {
    setRole(next)
    setFormError('')
    setFullNameError('')
    setNidaError('')
    const params = new URLSearchParams(searchParams)
    params.set('role', next)
    setSearchParams(params, { replace: true })
  }

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')
    if (!identifier.trim()) {
      setFormError(t('common.required'))
      return
    }
    if (!password) {
      setFormError(t('common.required'))
      return
    }
    setSubmitting(true)
    try {
      const session = await login(identifier, password)
      toast.success(t('auth.loginSuccess', { name: session.displayName }))
      navigate(from, { replace: true })
    } catch (error) {
      if (error instanceof ApiError && isPhoneLike(identifier)) {
        setFormError(t('auth.phoneHint'))
      } else if (error instanceof ApiError && (error.status === 401 || error.status === 400)) {
        setFormError(t('auth.invalidCredentials'))
      } else {
        setFormError(error instanceof Error ? error.message : t('common.networkError'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  const validateFundiIdentity = async (): Promise<boolean> => {
    setFullNameError('')
    setNidaError('')
    if (!isValidFullName(fullName)) {
      setFullNameError(t('auth.fullNameInvalid'))
      return false
    }
    const digits = nidaToDigits(nidaNumber)
    if (!nidaNumber.trim()) {
      setNidaError(t('auth.nidaRequired'))
      return false
    }
    if (digits.length !== 20 || !/^\d{8}-\d{5}-\d{5}-\d{2}$/.test(nidaNumber.trim())) {
      setNidaError(t('auth.nidaInvalid'))
      return false
    }
    if (!isValidNidaBirthDate(digits.slice(0, 8))) {
      setNidaError(t('auth.nidaDateInvalid'))
      return false
    }
    const result = await checkNidaAvailability(nidaNumber)
    if (!result.available) {
      setNidaStatus('duplicate')
      setNidaError(t('auth.nidaDuplicate'))
      return false
    }
    setNidaStatus('available')
    return true
  }

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')
    if (role === 'fundi' && !(await validateFundiIdentity())) return
    if (!emailPattern.test(email.trim())) {
      setFormError(t('auth.emailRequired'))
      return
    }
    if (!phonePattern.test(phone.trim())) {
      setFormError(t('auth.phoneRequired'))
      return
    }
    if (getPasswordStrength(password).score < 3) {
      setFormError(t('auth.passwordStrength.weak'))
      return
    }
    if (password !== confirmPassword) {
      setFormError(t('auth.passwordMismatch'))
      return
    }
    setSubmitting(true)
    try {
      const session = await register({
        email: email.trim(),
        phone: phone.trim(),
        password,
        role: toBackendRole(role),
        requested_role: role,
        full_name: fullName.trim() || undefined,
      })
      if (role === 'fundi') registerNida(nidaNumber)
      toast.success(t('auth.registerSuccess', { name: session.displayName }))
      navigate(from, { replace: true })
    } catch (error) {
      if (error instanceof ApiError && (error.status === 208 || error.status === 409 || error.status === 422)) {
        setFormError(t('auth.accountExists'))
      } else {
        setFormError(error instanceof Error ? error.message : t('common.networkError'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleForgot = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')
    if (!emailPattern.test(email.trim())) {
      setFormError(t('auth.emailRequired'))
      return
    }
    setRecoverSent(true)
    toast.info(t('auth.recoverSent'))
  }

  const tabs: TabItem[] = [
    { id: 'login', label: t('auth.tab.login') },
    { id: 'register', label: t('auth.tab.register') },
    { id: 'forgot', label: t('auth.tab.forgot') },
  ]

  const slideTransition = shouldReduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 420, damping: 34 }

  const showNidaValid = role === 'fundi' && isValidNidaFormat(nidaNumber) && isValidFullName(fullName) && nidaStatus === 'available'

  return (
    <div className="relative min-h-screen overflow-x-clip lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <a
        href="#auth-main"
        className="sr-only-focusable fixed top-4 left-4 z-[110] rounded-xl brand-gradient px-4 py-2 text-sm font-semibold text-white"
      >
        {t('nav.skipToContent')}
      </a>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="ambient-mesh absolute -inset-24 animate-mesh-drift" />
        <div className="ambient-grid absolute inset-0" />
      </div>

      <AuthVisualPanel mode={mode} />

      <main id="auth-main" tabIndex={-1} className="relative z-10 flex min-h-screen items-center justify-center px-4 py-6 sm:px-6 lg:px-10 xl:px-14">
        <div className="glass-panel-strong mx-auto w-full max-w-[540px] rounded-3xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3 lg:hidden">
            <Link to="/" className="inline-flex items-center gap-2" aria-label={t('brand.name')}>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B0F19]">
                <BrandMark size={20} />
              </span>
              <span className="text-base font-extrabold text-content-primary">{t('brand.name')}</span>
            </Link>
            <div className="flex items-center gap-2">
              <LanguageToggle compact />
              <ThemeToggle compact />
            </div>
          </div>

          <div className="mt-5 lg:mt-0">
            <h2 className="text-2xl font-extrabold text-content-primary sm:text-3xl">
              {mode === 'login'
                ? t('auth.welcome')
                : mode === 'register'
                  ? t('auth.createTitle')
                  : t('auth.recoverTitle')}
            </h2>
            <p className="mt-1.5 text-sm text-content-secondary">
              {mode === 'login'
                ? t('auth.welcomeSubtitle')
                : mode === 'register'
                  ? t('auth.createSubtitle')
                  : t('auth.recoverSubtitle')}
            </p>
          </div>

          <div className="mt-6">
            <Tabs
              tabs={tabs}
              value={mode}
              onChange={(id) => changeMode(id as AuthMode)}
              ariaLabel={t('auth.createTitle')}
            />
          </div>

          <AnimatePresence mode="wait" initial={false} custom={direction}>
            {mode === 'login' ? (
              <motion.form
                key="login"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={slideTransition}
                onSubmit={(event) => void handleLogin(event)}
                className="mt-6 space-y-4"
                noValidate
              >
                <Input
                  label={t('auth.loginWithPhoneOrEmail')}
                  type="text"
                  inputMode="email"
                  autoComplete="username"
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder={t('auth.placeholder.email')}
                  leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
                  required
                />
                <ElasticPasswordField
                  label={t('common.password')}
                  value={password}
                  onChange={setPassword}
                  autoComplete="current-password"
                  showRules={false}
                  validateStrength={false}
                  required
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => changeMode('forgot')}
                    className="text-xs font-semibold text-brand-cyan hover:underline"
                  >
                    {t('auth.forgotLink')}
                  </button>
                </div>
                {formError ? (
                  <p role="alert" className="flex items-center gap-2 rounded-xl border border-rose-400/30 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {formError}
                  </p>
                ) : null}
                <Button type="submit" fullWidth size="lg" loading={submitting} rightIcon={<ArrowRight className="h-4 w-4" />}>
                  {t('common.signIn')}
                </Button>
              </motion.form>
            ) : mode === 'register' ? (
              <motion.form
                key="register"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={slideTransition}
                onSubmit={(event) => void handleRegister(event)}
                className="mt-6 space-y-4"
                noValidate
              >
                <RoleSelector value={role} onChange={changeRole} />
                {role === 'organization' ? (
                  <p className="rounded-xl border border-amber-400/25 bg-warning-soft px-3.5 py-2.5 text-[11px] leading-relaxed text-warning">
                    {t('auth.roleNotice')}
                  </p>
                ) : null}
                <AnimatePresence initial={false}>
                  {role === 'fundi' ? (
                    <motion.div
                      key="nida-section"
                      initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-2 rounded-2xl border border-brand-cyan/30 bg-brand-blue/10 p-3.5">
                        <Input
                          label={t('auth.nidaLabel')}
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          value={nidaNumber}
                          onChange={(event) => {
                            setNidaNumber(formatNida(event.target.value))
                            if (nidaError) setNidaError('')
                          }}
                          placeholder={t('auth.nidaPlaceholder')}
                          hint={t('auth.nidaHint')}
                          error={nidaError}
                          leftIcon={<ShieldCheck className="h-4 w-4 text-brand-cyan" aria-hidden="true" />}
                          required
                        />
                        {nidaStatus === 'checking' ? (
                          <p role="status" className="flex items-center gap-1.5 text-[11px] font-medium text-content-muted">
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-cyan" aria-hidden="true" />
                            {t('auth.nidaChecking')}
                          </p>
                        ) : showNidaValid ? (
                          <p role="status" className="flex items-center gap-1.5 text-[11px] font-semibold text-success">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {t('auth.nidaValid')}
                          </p>
                        ) : null}
                        <p className="flex items-start gap-2 text-[11px] leading-relaxed text-content-secondary">
                          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00C8F0]" aria-hidden="true" />
                          {t('auth.nidaTrust')}
                        </p>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
                <Input
                  label={t('common.name')}
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => {
                    setFullName(event.target.value)
                    if (fullNameError) setFullNameError('')
                  }}
                  placeholder={t('auth.placeholder.fullName')}
                  error={fullNameError}
                  leftIcon={<User className="h-4 w-4" aria-hidden="true" />}
                  required={role === 'fundi'}
                />
                <Input
                  label={t('common.email')}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={t('auth.placeholder.email')}
                  leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
                  required
                />
                <Input
                  label={t('common.phone')}
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder={t('auth.placeholder.phone')}
                  leftIcon={<Phone className="h-4 w-4" aria-hidden="true" />}
                  required
                />
                <ElasticPasswordField
                  label={t('common.password')}
                  value={password}
                  onChange={setPassword}
                  autoComplete="new-password"
                  required
                />
                <ElasticPasswordField
                  label={t('auth.placeholder.confirmPassword')}
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  autoComplete="new-password"
                  showRules={false}
                  error={confirmPassword && confirmPassword !== password ? t('auth.passwordMismatch') : undefined}
                  required
                />
                {formError ? (
                  <p role="alert" className="flex items-center gap-2 rounded-xl border border-rose-400/30 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {formError}
                  </p>
                ) : null}
                <Button type="submit" fullWidth size="lg" loading={submitting} rightIcon={<ArrowRight className="h-4 w-4" />}>
                  {t('auth.createTitle')}
                </Button>
              </motion.form>
            ) : (
              <motion.div
                key="forgot"
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={slideTransition}
                className="mt-6"
              >
                {recoverSent ? (
                  <div role="status" className="rounded-2xl border border-emerald-400/30 bg-success-soft p-5">
                    <CheckCircle2 className="h-7 w-7 text-success" aria-hidden="true" />
                    <p className="mt-3 text-sm font-semibold text-content-primary">{t('auth.recoverSent')}</p>
                    <button
                      type="button"
                      onClick={() => changeMode('login')}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-cyan hover:underline"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('auth.tab.login')}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleForgot} className="space-y-4" noValidate>
                    <Input
                      label={t('common.email')}
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder={t('auth.placeholder.email')}
                      leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
                      required
                    />
                    {formError ? (
                      <p role="alert" className="flex items-center gap-2 rounded-xl border border-rose-400/30 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger">
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {formError}
                      </p>
                    ) : null}
                    <Button type="submit" fullWidth size="lg">
                      {t('common.continue')}
                    </Button>
                    <button
                      type="button"
                      onClick={() => changeMode('login')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-content-muted hover:text-brand-cyan"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('auth.tab.login')}
                    </button>
                  </form>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {mode !== 'forgot' ? (
            <>
              <div className="my-6 flex items-center gap-3">
                <span className="h-px flex-1 bg-surface-border" aria-hidden="true" />
                <span className="text-[11px] font-semibold uppercase tracking-widest text-content-muted">{t('common.or')}</span>
                <span className="h-px flex-1 bg-surface-border" aria-hidden="true" />
              </div>
              <Button variant="secondary" fullWidth onClick={() => setGoogleModalOpen(true)} leftIcon={<span className="font-extrabold text-brand-cyan">G</span>}>
                {t('auth.googleSignIn')}
              </Button>
              <p className="mt-5 text-center text-xs text-content-muted">
                {mode === 'login' ? t('auth.noAccount') : t('auth.haveAccount')}{' '}
                <button
                  type="button"
                  onClick={() => changeMode(mode === 'login' ? 'register' : 'login')}
                  className="font-bold text-brand-cyan hover:underline"
                >
                  {mode === 'login' ? t('auth.tab.register') : t('common.signIn')}
                </button>
              </p>
            </>
          ) : null}
        </div>
      </main>

      <Modal
        open={googleModalOpen}
        onClose={() => setGoogleModalOpen(false)}
        title={t('auth.googleUnavailableTitle')}
        description={t('auth.googleUnavailableDescription')}
        size="sm"
        footer={
          <Button onClick={() => setGoogleModalOpen(false)}>{t('common.close')}</Button>
        }
      />
    </div>
  )
}
