import { LanguageToggle } from '../ui/LanguageToggle'
import { t } from '../../i18n'
import { motion } from 'motion/react'
import { NavLink, useNavigate } from 'react-router-dom'
import { liquidSpring } from '../../lib/motion'
import { useAuthStore } from '../../store/auth'
import { Button } from '../ui/Button'
import { IconButton } from '../ui/IconButton'
import { LinkButton } from '../ui/LinkButton'
import { SignOutIcon } from '../ui/Icons'
import ThemeToggle from '../ui/ThemeToggle'
import { Avatar } from './Avatar'
import { Logo } from './Logo'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `relative inline-flex min-h-control-md items-center rounded-full px-4 text-subhead font-medium whitespace-nowrap transition-colors ${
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
    <header className="glass mx-auto flex max-w-5xl items-center gap-2 rounded-full py-1.5 pr-1.5 pl-4 sm:gap-4 sm:pl-5">
      <Logo compact={!user} />
      <nav aria-label={t('Main')} className="hidden items-center sm:flex">
        <NavItem to="/books" label={t('Books')} />
        {user && <NavItem to="/me/books" label={t('My books')} />}
        {user?.role === 'ADMIN' && <NavItem to="/admin" label={t('Admin')} />}
      </nav>
      <div className="ml-auto flex items-center gap-2">
        <LanguageToggle />
        <ThemeToggle />
        {user ? (
          <>
            <NavLink
              to="/profile"
              aria-label={t('Profile')}
              className="hidden rounded-full sm:block"
            >
              <Avatar name={user.name} avatarUrl={user.avatarUrl} className="size-control-md" />
            </NavLink>
            <span className="hidden sm:block">
              <Button variant="ghost" onClick={handleLogout}>
                {t('Log out')}
              </Button>
            </span>
            <span className="sm:hidden">
              <IconButton
                label={t('Log out')}
                variant="secondary"
                icon={<SignOutIcon className="size-5" />}
                onClick={handleLogout}
              />
            </span>
          </>
        ) : (
          <>
            <span className="hidden sm:block">
              <LinkButton to="/login" variant="secondary">
                {t('Log in')}
              </LinkButton>
            </span>
            <LinkButton to="/register" className="max-sm:px-4">
              {t('Sign up')}
            </LinkButton>
          </>
        )}
      </div>
    </header>
  )
}
