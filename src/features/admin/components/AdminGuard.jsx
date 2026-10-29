import { Navigate } from 'react-router-dom'
import { useAdminGuard } from '../hooks/useAdminGuard'

export default function AdminGuard({ children }) {
  const { isAdmin, loading } = useAdminGuard()
  if (loading) {
    return (
      <div style={{
        minHeight: '100dvh', display: 'grid', placeItems: 'center',
        color: '#71717a', fontFamily: 'system-ui, sans-serif', fontSize: 14,
      }}>
        Chargement&hellip;
      </div>
    )
  }
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}
