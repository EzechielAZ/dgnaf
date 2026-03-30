import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { HashLoader } from 'react-spinners'
import { useAuthContext } from '../contexts/AuthContext'

export default function ProtectedRoute({ requiredRole }) {
  const { user, loading, isAuthenticated, profile } = useAuthContext()
  const [authTimeout, setAuthTimeout] = useState(false)

  useEffect(() => {
    const isPending = loading || user === undefined

    if (!isPending) {
      setAuthTimeout(false)
      return undefined
    }

    // Lance un timer de 10 secondes si l'auth est en attente
    const timer = setTimeout(() => {
      setAuthTimeout(true)
    }, 10000)

    return () => clearTimeout(timer)
  }, [loading, user])

  // État de chargement initial ou attente de l'utilisateur
  if (loading || user === undefined) {
    if (authTimeout) {
      // Redirection si le serveur met trop de temps (timeout)
      return <Navigate to="/login" replace state={{ authTimeout: true }} />
    }

    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#080610' }}>
        <HashLoader color="#6C3FC8" size={45} />
      </div>
    )
  }

  // Vérification de l'authentification
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Vérification du rôle (RBAC)
  if (requiredRole && profile?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}