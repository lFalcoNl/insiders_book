import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'danger'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  loading?: boolean
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-accent text-white',
  secondary: 'bg-fill text-accent',
  danger: 'bg-danger text-white',
}

export const Button = ({
  variant = 'primary',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) => (
  <button
    disabled={disabled || loading}
    className={`inline-flex min-h-11 items-center justify-center gap-2.5 rounded-full px-5 py-2.5 text-[15px] font-semibold whitespace-nowrap transition duration-300 ease-move active:scale-95 active:opacity-85 ${variantClasses[variant]} ${className}`}
    {...props}
  >
    {loading && <span className="spinner" />}
    {children}
  </button>
)
