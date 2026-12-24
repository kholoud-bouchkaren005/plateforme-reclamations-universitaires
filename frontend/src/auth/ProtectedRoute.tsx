import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import type { UserRole } from '../api/types'
import { useAuth } from './AuthContext'

export function homeFor(role: UserRole): string {
  switch (role) {
    case 'ETUDIANT':
      return '/etudiant/reclamations'
    case 'RESPONSABLE':
      return '/responsable'
    case 'ADMIN':
      return '/admin'
  }
}

interface ProtectedRouteProps {
  allowedRoles: readonly UserRole[]
  children?: ReactNode
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <main className="container py-5 text-center" role="status">
        <div className="spinner-border text-primary me-2" aria-hidden="true" />
        <span>Chargement de la session...</span>
      </main>
    )
  }

  if (!user) {
    return <Navigate to="/connexion" replace state={{ from: location }} />
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={homeFor(user.role)} replace />
  }

  return children ? <>{children}</> : <Outlet />
}
