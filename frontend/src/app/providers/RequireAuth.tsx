import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/entities/user'

export function RequireAuth() {
  const status = useAuthStore((s) => s.status)

  if (status === 'idle' || status === 'checking') {
    return null
  }

  if (status !== 'authenticated') {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
