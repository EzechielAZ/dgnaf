import { Navigate } from 'react-router-dom'
import { useAdminGuard } from '../hooks/useAdminGuard'

export default function AdminGuard({ children }) {
  const { isAdmin, loading } = useAdminGuard()
  if (loading) return <div style={{ padding: 40, color: '#888', fontFamily: 'system-ui' }}>Chargementâ€¦</div>
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}
