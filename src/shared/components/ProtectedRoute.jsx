import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthContext } from '../contexts/AuthContext'
import PageLoader from './PageLoader'

const EXCLUDED_ROUTES = [
  '/complete-profile',
  '/age-restricted',
  '/login',
  '/register',
  '/logout',
  '/ref',
]

const AUTH_TIMEOUT_MS = 10_000

export default function ProtectedRoute({ requiredRole }) {
  const {
    user,
    loading,
    profileLoading,
    isAuthenticated,
    profile,
    isProfileComplete,
  } = useAuthContext()

  const location = useLocation()
  const [authTimeout, setAuthTimeout] = useState(false)

  useEffect(() => {
    const isPending = loading || user === undefined

    if (!isPending) {
      setAuthTimeout(false)
      return
    }

    const timer = setTimeout(() => setAuthTimeout(true), AUTH_TIMEOUT_MS)
    return () => clearTimeout(timer)
  }, [loading, user])

  const isExcludedRoute = EXCLUDED_ROUTES.some(route =>
    location.pathname.startsWith(route)
  )

  // 1. Auth initiale en cours
  if (loading || user === undefined) {
    if (authTimeout) {
      return <Navigate to="/login" replace state={{ authTimeout: true }} />
    }
    return <PageLoader label="Connexion" />
  }

  // 2. Non authentifié
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // 3. Rôle insuffisant
  if (requiredRole && profile?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />
  }

  // 4. Profil en cours de chargement (retour d'arrière-plan, token refresh…)
  if (!isExcludedRoute && profileLoading) {
    return <PageLoader label="Chargement" />
  }

  // 5. Profil incomplet → redirection
  if (!isExcludedRoute && !isProfileComplete()) {
    return <Navigate to="/complete-profile" replace state={{ from: location }} />
  }

  return <Outlet />
}