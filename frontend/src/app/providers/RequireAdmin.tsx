import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/entities/user'

export function RequireAdmin() {
  const status = useAuthStore((s) => s.status)
  const user = useAuthStore((s) => s.user)

  if (status === 'idle' || status === 'checking') {
    return null
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
