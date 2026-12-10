import type { InputHTMLAttributes } from 'react'

type SearchInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>

export const SearchInput = ({ className = '', ...props }: SearchInputProps) => (
  <label className="flex items-center gap-2.5 rounded-full bg-surface px-4 transition focus-within:ring-2 focus-within:ring-accent/40">
    <svg
      viewBox="0 0 24 24"
      className="size-5 shrink-0 text-muted"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
    >
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
    <input
      type="search"
      className={`min-h-control-md w-full bg-transparent text-body text-label outline-none placeholder:text-muted/60 ${className}`}
      {...props}
    />
  </label>
)
