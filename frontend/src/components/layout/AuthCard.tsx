import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type AuthCardProps = {
  title: string
  subtitle: string
  footer: ReactNode
  children: ReactNode
}

export const AuthCard = ({ title, subtitle, footer, children }: AuthCardProps) => (
  <main className="flex min-h-screen items-center justify-center bg-linear-to-br from-emerald-50 via-stone-50 to-amber-50 px-4 py-10">
    <div className="w-full max-w-md">
      <Link to="/books" className="mb-8 flex items-center justify-center gap-2 text-xl font-semibold text-emerald-900">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" />
          <path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20" />
        </svg>
        Book Exchange
      </Link>
      <div className="rounded-2xl bg-white p-8 shadow-xl shadow-stone-200/60 ring-1 ring-stone-200">
        <h1 className="text-2xl font-semibold text-stone-900">{title}</h1>
        <p className="mt-1 mb-6 text-sm text-stone-500">{subtitle}</p>
        {children}
      </div>
      <p className="mt-6 text-center text-sm text-stone-600">{footer}</p>
    </div>
  </main>
)
