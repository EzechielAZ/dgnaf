import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { HashLoader } from 'react-spinners'
import { useAuthContext } from '../contexts/AuthContext'

// Routes exemptées de la vérification de profil
const EXCLUDED_ROUTES = ['/complete-profile', '/age-restricted', '/login', '/register', '/logout', '/ref']

export default function ProtectedRoute({ requiredRole }) {
  const { user, loading, isAuthenticated, profile, isProfileComplete } = useAuthContext()
  const location = useLocation()
  const [authTimeout, setAuthTimeout] = useState(false)

  useEffect(() => {
    const isPending = loading || user === undefined

    if (!isPending) {
      setAuthTimeout(false)
      return
    }

    const timer = setTimeout(() => {
      setAuthTimeout(true)
    }, 10000)

    return () => clearTimeout(timer)
  }, [loading, user])

  const isExcludedRoute = EXCLUDED_ROUTES.some(route => location.pathname.startsWith(route))

  // Chargement
  if (loading || user === undefined) {
    if (authTimeout) {
      return <Navigate to="/login" replace state={{ authTimeout: true }} />
    }
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#080610' }}>
        <HashLoader color="#6C3FC8" size={45} />
      </div>
    )
  }

  // Non authentifié
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Vérification du rôle
  if (requiredRole && profile?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />
  }

  // Vérification de complétion du profil (sauf routes exemptées)
  if (!isExcludedRoute && !isProfileComplete()) {
    return <Navigate to="/complete-profile" replace state={{ from: location }} />
  }

  return <Outlet />
}