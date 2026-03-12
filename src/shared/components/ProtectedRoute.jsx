import { Navigate, Outlet } from 'react-router-dom'
import { HashLoader } from 'react-spinners'
import { useAuthContext } from '../contexts/AuthContext'

export default function ProtectedRoute({ requiredRole }) {
  const { user, loading, isAuthenticated, profile } = useAuthContext()

  if (loading || user === undefined) {
    return (
      <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#080610' }}>
        <HashLoader color="#6C3FC8" size={45} />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && profile?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}