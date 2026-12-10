import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { iconButtonClasses, type ButtonVariant } from './buttonStyles'

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  label: string
  icon: ReactNode
  variant?: ButtonVariant
  size?: 'sm' | 'md'
}

export const IconButton = ({
  label,
  icon,
  variant = 'ghost',
  size = 'md',
  type = 'button',
  className = '',
  ...props
}: IconButtonProps) => (
  <button
    type={type}
    aria-label={label}
    className={`${iconButtonClasses(variant, size)} ${className}`}
    {...props}
  >
    {icon}
  </button>
)
