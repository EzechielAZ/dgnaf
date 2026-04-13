import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthContext } from '../../../shared/contexts/AuthContext'

export default function RestrictedGuard({ video, children }) {
  const { user, isAdult } = useAuthContext()
  const navigate = useNavigate()
  const location = useLocation()

  const adult = isAdult()

  useEffect(() => {
    if (!video?.restricted) return
    
    // Pas de date de naissance enregistrée → redirection vers complétion
    if (adult === null && user) {
      localStorage.setItem('redirectAfterProfile', location.pathname)
      navigate('/complete-profile')
      return
    }
    
    // Utilisateur a moins de 18 ans
    if (adult === false) {
      navigate('/age-restricted')
      return
    }
  }, [video?.restricted, adult, user, navigate, location])

  if (video?.restricted && adult !== true) {
    return null // ou un spinner de chargement
  }

  return children
}