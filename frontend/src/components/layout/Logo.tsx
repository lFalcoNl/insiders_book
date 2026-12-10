import { Link } from 'react-router-dom'

export const Logo = () => (
  <Link
    to="/books"
    className="flex items-center gap-2 text-[17px] font-bold tracking-tight text-label"
  >
    <svg
      viewBox="0 0 24 24"
      className="size-6 text-accent"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
    >
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" />
      <path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20" />
    </svg>
    <span className="hidden sm:inline">Book Exchange</span>
  </Link>
)
