import type { ReactNode } from 'react'
import { Logo } from './Logo'

type AuthCardProps = {
  title: string
  subtitle: string
  footer: ReactNode
  children: ReactNode
}

export const AuthCard = ({ title, subtitle, footer, children }: AuthCardProps) => (
  <main className="flex min-h-screen items-center justify-center bg-linear-to-br from-emerald-50 via-stone-50 to-amber-50 px-4 py-10">
    <div className="w-full max-w-md">
      <div className="mb-8 flex justify-center">
        <Logo />
      </div>
      <div className="rounded-2xl bg-white p-8 shadow-xl shadow-stone-200/60 ring-1 ring-stone-200">
        <h1 className="text-2xl font-semibold text-stone-900">{title}</h1>
        <p className="mt-1 mb-6 text-sm text-stone-500">{subtitle}</p>
        {children}
      </div>
      <p className="mt-6 text-center text-sm text-stone-600">{footer}</p>
    </div>
  </main>
)
