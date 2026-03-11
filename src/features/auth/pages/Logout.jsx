import { useEffect } from 'react'
import { useAuthContext } from '../../../shared/contexts/AuthContext'

export default function Logout() {
  const { logout } = useAuthContext()

  useEffect(() => {
    logout()
  }, [logout])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p>Déconnexion en cours...</p>
    </div>
  )
}