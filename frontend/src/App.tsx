import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { ThemeProvider } from '@/context/ThemeContext'
import { I18nProvider } from '@/context/I18nContext'
import { AuthProvider } from '@/context/AuthContext'
import { ToastProvider } from '@/components/ui/Toast'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { ProtectedRoute } from '@/components/guards/ProtectedRoute'
import { AppShell } from '@/components/layout/AppShell'
import { LandingPage } from '@/pages/LandingPage'
import { AuthPage } from '@/pages/AuthPage'
import { WorkspacePage } from '@/pages/WorkspacePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { Skeleton } from '@/components/ui/Skeleton'
import type { ReactNode } from 'react'

const DiscoverPage = lazy(() => import('@/pages/discover/DiscoverPage').then((module) => ({ default: module.DiscoverPage })))
const ServiceDetailPage = lazy(() => import('@/pages/discover/ServiceDetailPage').then((module) => ({ default: module.ServiceDetailPage })))
const CustomerDashboardPage = lazy(() => import('@/pages/customer/CustomerDashboardPage').then((module) => ({ default: module.CustomerDashboardPage })))
const ProviderWorkspacePage = lazy(() => import('@/pages/provider/ProviderWorkspacePage').then((module) => ({ default: module.ProviderWorkspacePage })))
const RecommendationsPage = lazy(() => import('@/pages/recommendations/RecommendationsPage').then((module) => ({ default: module.RecommendationsPage })))
const MessagesPage = lazy(() => import('@/pages/messages/MessagesPage').then((module) => ({ default: module.MessagesPage })))
const VoiceAssistantPage = lazy(() => import('@/pages/voice/VoiceAssistantPage').then((module) => ({ default: module.VoiceAssistantPage })))
const CheckoutPage = lazy(() => import('@/pages/checkout/CheckoutPage').then((module) => ({ default: module.CheckoutPage })))

function ShellRoute({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <AppShell>{children}</AppShell>
    </ProtectedRoute>
  )
}

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])

  return null
}

export function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <ScrollToTop />
              <ErrorBoundary>
                <Suspense
                  fallback={
                    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-4 py-12" role="status" aria-busy="true">
                      <Skeleton className="h-10 w-64" />
                      <Skeleton className="h-48 w-full rounded-3xl" />
                      <div className="grid gap-4 sm:grid-cols-3">
                        <Skeleton className="h-32 rounded-2xl" />
                        <Skeleton className="h-32 rounded-2xl" />
                        <Skeleton className="h-32 rounded-2xl" />
                      </div>
                    </div>
                  }
                >
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/auth" element={<AuthPage />} />
                  {import.meta.env.DEV ? (
                    <Route
                      path="/preview/dashboard"
                      element={
                        <ProtectedRoute>
                          <WorkspacePage />
                        </ProtectedRoute>
                      }
                    />
                  ) : null}
                  <Route
                    path="/workspace"
                    element={
                      <ProtectedRoute>
                        <WorkspacePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/discover" element={<ShellRoute><DiscoverPage /></ShellRoute>} />
                  <Route path="/services/:id" element={<ShellRoute><ServiceDetailPage /></ShellRoute>} />
                  <Route path="/customer" element={<ShellRoute><CustomerDashboardPage /></ShellRoute>} />
                  <Route path="/provider" element={<ShellRoute><ProviderWorkspacePage /></ShellRoute>} />
                  <Route path="/recommendations" element={<ShellRoute><RecommendationsPage /></ShellRoute>} />
                  <Route path="/messages" element={<ShellRoute><MessagesPage /></ShellRoute>} />
                  <Route path="/voice" element={<ShellRoute><VoiceAssistantPage /></ShellRoute>} />
                  <Route path="/checkout" element={<ShellRoute><CheckoutPage /></ShellRoute>} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
                </Suspense>
              </ErrorBoundary>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </I18nProvider>
    </ThemeProvider>
  )
}
