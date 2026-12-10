import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '../store/auth'

export const GuestRoute = () => {
  const token = useAuthStore((state) => state.token)
  return token ? <Navigate to="/books" replace /> : <Outlet />
}
