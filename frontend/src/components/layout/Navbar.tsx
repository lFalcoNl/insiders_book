import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/auth'
import { Button } from '../ui/Button'
import { Logo } from './Logo'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium transition ${
    isActive ? 'bg-emerald-100 text-emerald-900' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
  }`

export const Navbar = () => {
  const { user, clearSession } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    clearSession()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-10 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-6">
          <Logo />
          <nav className="flex items-center gap-1">
            <NavLink to="/books" className={linkClass}>
              Books
            </NavLink>
            {user && (
              <NavLink to="/me/books" className={linkClass}>
                My books
              </NavLink>
            )}
            {user?.role === 'ADMIN' && (
              <NavLink to="/admin" className={linkClass}>
                Admin
              </NavLink>
            )}
          </nav>
        </div>
        {user ? (
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-stone-600 sm:block">{user.name}</span>
            <Button variant="secondary" onClick={handleLogout} className="px-3 py-1.5">
              Log out
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => navigate('/login')} className="px-3 py-1.5">
              Log in
            </Button>
            <Button onClick={() => navigate('/register')} className="px-3 py-1.5">
              Sign up
            </Button>
          </div>
        )}
      </div>
    </header>
  )
}
