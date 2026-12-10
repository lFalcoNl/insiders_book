import { motion } from 'motion/react'
import { NavLink, useNavigate } from 'react-router-dom'
import { liquidSpring } from '../../lib/motion'
import { useAuthStore } from '../../store/auth'
import { Button } from '../ui/Button'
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
    <header className="glass mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-1 rounded-[28px] py-1.5 pr-1.5 pl-5 sm:flex-nowrap sm:rounded-full">
      <Logo />
      <nav className="order-last flex w-full items-center justify-center pb-1 sm:order-none sm:w-auto sm:justify-start sm:pb-0">
        <NavItem to="/books" label="Books" />
        {user && <NavItem to="/me/books" label="My books" />}
        {user?.role === 'ADMIN' && <NavItem to="/admin" label="Admin" />}
      </nav>
      <div className="ml-auto flex items-center gap-2">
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
