import { motion } from 'motion/react'
import { NavLink, useNavigate } from 'react-router-dom'
import { liquidSpring } from '../../lib/motion'
import { useAuthStore } from '../../store/auth'
import { Button } from '../ui/Button'
import { SignOutIcon } from '../ui/Icons'
import ThemeToggle from '../ui/ThemeToggle'
import { Avatar } from './Avatar'
import { Logo } from './Logo'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `relative rounded-full px-3.5 py-2 text-[15px] font-medium whitespace-nowrap transition-colors ${
    isActive ? 'text-accent' : 'text-muted hover:text-label'
  }`

const NavItem = ({ to, label }: { to: string; label: string }) => (
  <NavLink to={to} end={to === '/books'} className={linkClass}>
    {({ isActive }) => (
      <>
        {isActive && (
          <motion.span
            layoutId="nav-active"
            transition={liquidSpring}
            className="absolute inset-0 rounded-full bg-fill"
          />
        )}
        <span className="relative">{label}</span>
      </>
    )}
  </NavLink>
)

export const Navbar = () => {
  const { user, clearSession } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    clearSession()
    navigate('/login')
  }

  return (
    <header className="glass mx-auto flex max-w-5xl items-center gap-4 rounded-full py-1.5 pr-1.5 pl-5">
      <Logo />
      <nav aria-label="Main" className="hidden items-center sm:flex">
        <NavItem to="/books" label="Books" />
        {user && <NavItem to="/me/books" label="My books" />}
        {user?.role === 'ADMIN' && <NavItem to="/admin" label="Admin" />}
      </nav>
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        {user ? (
          <>
            <NavLink to="/profile" aria-label="Profile" className="hidden rounded-full sm:block">
              <Avatar name={user.name} avatarUrl={user.avatarUrl} className="size-10" />
            </NavLink>
            <span className="hidden sm:block">
              <Button variant="secondary" onClick={handleLogout} className="min-h-10 px-4 py-2">
                Log out
              </Button>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              className="grid size-11 place-items-center rounded-full bg-fill text-muted transition active:scale-90 sm:hidden"
            >
              <SignOutIcon className="size-5" />
            </button>
          </>
        ) : (
          <>
            <span className="hidden sm:block">
              <Button
                variant="secondary"
                onClick={() => navigate('/login')}
                className="min-h-10 px-4 py-2"
              >
                Log in
              </Button>
            </span>
            <Button onClick={() => navigate('/register')} className="min-h-10 px-4 py-2">
              Sign up
            </Button>
          </>
        )}
      </div>
    </header>
  )
}
