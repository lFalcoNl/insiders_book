import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/auth'
import type { Role } from '../types'

type ProtectedRouteProps = {
  role?: Role
}

export const ProtectedRoute = ({ role }: ProtectedRouteProps) => {
  const { token, user } = useAuthStore()
  const location = useLocation()

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  if (role && user?.role !== role) {
    return <Navigate to="/books" replace />
  }
  return <Outlet />
}
