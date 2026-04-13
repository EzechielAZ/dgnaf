// shared/components/ProfileGuard.jsx
import { Navigate, useLocation } from 'react-router-dom'
import { useAuthContext } from '../contexts/AuthContext'

export default function ProfileGuard({ children }) {
  const { user, isProfileComplete, loading } = useAuthContext()
  const location = useLocation()

  // Routes exemptées de la vérification
  const excludeRoutes = [
    '/complete-profile',
    '/age-restricted',
    '/login',
    '/register',
    '/logout',
    '/ref',
  ]
  if (excludeRoutes.some(route => location.pathname.startsWith(route))) {
    return children
  }

  if (loading) {
    return <div className="loading-spinner">Chargement…</div>
  }

  // Si l'utilisateur est connecté mais le profil est incomplet
  if (user && !isProfileComplete()) {
    // On sauvegarde la tentative de redirection
    return <Navigate to="/complete-profile" state={{ from: location }} replace />
  }

  return children
}