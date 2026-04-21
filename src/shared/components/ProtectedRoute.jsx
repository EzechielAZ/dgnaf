import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { HashLoader } from 'react-spinners'
import { useAuthContext } from '../contexts/AuthContext'

const EXCLUDED_ROUTES = ['/complete-profile', '/age-restricted', '/login', '/register', '/logout', '/ref']

export default function ProtectedRoute({ requiredRole }) {
  const { user, loading, profileLoading, isAuthenticated, profile, isProfileComplete } = useAuthContext()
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

  // 1. Chargement auth initial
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

  // 2. Non authentifié
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // 3. Vérification du rôle
  if (requiredRole && profile?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />
  }

  // 4. FIX : si le profil est encore en train de charger (ex: retour d'arrière-plan via TOKEN_REFRESHED),
  //    on attend avant de juger isProfileComplete — sinon on redirige à tort vers /complete-profile
  if (!isExcludedRoute && profileLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#080610' }}>
        <HashLoader color="#6C3FC8" size={45} />
      </div>
    )
  }

  // 5. Vérification de complétion du profil (seulement quand le profil est chargé)
  if (!isExcludedRoute && !isProfileComplete()) {
    return <Navigate to="/complete-profile" replace state={{ from: location }} />
  }

  return <Outlet />
}