import { t } from '../../i18n'
import { motion } from 'motion/react'
import type { ComponentType, SVGProps } from 'react'
import { NavLink } from 'react-router-dom'
import { liquidSpring } from '../../lib/motion'
import { useAuthStore } from '../../store/auth'
import { BooksIcon, ShelfIcon, ShieldIcon, UserIcon } from '../ui/Icons'

type Tab = {
  to: string
  label: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
}

export const TabBar = () => {
  const user = useAuthStore((state) => state.user)

  const tabs: Tab[] = [
    { to: '/books', label: 'Books', icon: BooksIcon },
    ...(user
      ? [
          { to: '/me/books', label: 'My books', icon: ShelfIcon },
          ...(user.role === 'ADMIN' ? [{ to: '/admin', label: 'Admin', icon: ShieldIcon }] : []),
          { to: '/profile', label: 'Profile', icon: UserIcon },
        ]
      : [{ to: '/login', label: 'Log in', icon: UserIcon }]),
  ]

  return (
    <nav
      aria-label={t('Main')}
      className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden"
    >
      <ul className="glass mx-auto flex max-w-md items-stretch gap-1 rounded-xl p-1.5">
        {tabs.map(({ to, label, icon: TabIcon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={to === '/books'}
              className={({ isActive }) =>
                `relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg text-caption font-semibold transition-colors active:scale-95 ${
                  isActive ? 'text-accent' : 'text-muted'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="tab-active"
                      transition={liquidSpring}
                      className="absolute inset-0 rounded-lg bg-fill"
                    />
                  )}
                  <TabIcon className="relative size-6" />
                  <span className="relative">{t(label)}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
