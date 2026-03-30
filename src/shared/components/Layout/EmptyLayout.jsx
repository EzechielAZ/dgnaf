// shared/components/Layout/EmptyLayout.jsx
import { Outlet } from 'react-router-dom'

export default function EmptyLayout() {
  return (
    <div className="min-h-screen">
      <Outlet />
    </div>
  )
}