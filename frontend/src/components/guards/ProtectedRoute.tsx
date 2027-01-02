import { Navigate, useLocation } from 'react-router-dom'
import { ShieldX } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useI18n } from '@/context/I18nContext'
import { Skeleton, EmptyState } from '@/components/ui'
import type { BackendRole } from '@/types/api'

export interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRoles?: BackendRole[]
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isHydrating, user, logout } = useAuth()
  const { t } = useI18n()
  const location = useLocation()

  if (isHydrating) {
    return (
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-4 py-12" role="status" aria-busy="true">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full rounded-3xl" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-32 rounded-3xl" />
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/auth" replace state={{ from: location.pathname + location.search }} />
  }

  if (allowedRoles && user.role && !allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <EmptyState
          icon={<ShieldX className="h-7 w-7" aria-hidden="true" />}
          title={t('auth.accessRestricted')}
          description={t('auth.accessRestrictedDescription')}
          actionLabel={t('common.signOut')}
          onAction={() => {
            void logout()
          }}
        />
      </div>
    )
  }

  return <>{children}</>
}
