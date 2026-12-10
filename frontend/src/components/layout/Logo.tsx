import { Link } from 'react-router-dom'

export const Logo = ({ compact = false }: { compact?: boolean }) => (
  <Link
    to="/books"
    className="flex min-w-0 items-center gap-2 text-body font-bold tracking-tight whitespace-nowrap text-label"
  >
    <svg
      viewBox="0 0 24 24"
      className="size-6 shrink-0 text-accent"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
    >
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" />
      <path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20" />
    </svg>
    <span className={compact ? 'truncate max-sm:sr-only' : 'truncate max-[360px]:sr-only'}>
      Book Exchange
    </span>
  </Link>
)
