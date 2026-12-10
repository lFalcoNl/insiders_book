import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/auth'
import { Button } from '../ui/Button'
import ThemeToggle from '../ui/ThemeToggle'
import { Avatar } from './Avatar'
import { Logo } from './Logo'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3.5 py-2 text-[15px] font-medium transition ${
    isActive ? 'bg-fill text-accent' : 'text-muted hover:text-label'
  }`

export const Navbar = () => {
  const { user, clearSession } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    clearSession()
    navigate('/login')
  }

  return (
    <header className="glass mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-full py-1.5 pr-1.5 pl-5">
      <div className="flex items-center gap-4">
        <Logo />
        <nav className="flex items-center">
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
      <div className="flex items-center gap-2">
        <ThemeToggle />
        {user ? (
          <>
            <NavLink to="/profile" aria-label="Profile" className="rounded-full">
              <Avatar name={user.name} avatarUrl={user.avatarUrl} className="size-10 text-[15px]" />
            </NavLink>
            <Button variant="secondary" onClick={handleLogout} className="min-h-10 px-4 py-2">
              Log out
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="secondary"
              onClick={() => navigate('/login')}
              className="min-h-10 px-4 py-2"
            >
              Log in
            </Button>
            <Button onClick={() => navigate('/register')} className="min-h-10 px-4 py-2">
              Sign up
            </Button>
          </>
        )}
      </div>
    </header>
  )
}
