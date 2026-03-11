import { Navigate, Outlet } from 'react-router-dom'
import { useAuthContext } from '../contexts/AuthContext'

export default function ProtectedRoute({ requiredRole }) {
  const { user, loading, isAuthenticated, profile } = useAuthContext()

  // Tant que l'initialisation auth n'est pas terminée, on attend
  // (user === undefined signifie "pas encore initialisé")
  if (loading || user === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Vérification du rôle via le profil (table users) plutôt que user_metadata
  if (requiredRole && profile?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}