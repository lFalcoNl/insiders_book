export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-soft'
export type ButtonSize = 'sm' | 'md' | 'lg'

type ButtonStyleOptions = {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
}

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition duration-300 ease-move enabled:active:scale-95'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent enabled:hover:bg-accent-hover',
  secondary: 'bg-fill text-accent enabled:hover:bg-fill-strong',
  ghost: 'bg-transparent text-muted enabled:hover:bg-fill enabled:hover:text-label',
  danger: 'bg-danger text-on-danger enabled:hover:bg-danger-hover',
  'danger-soft': 'bg-danger/12 text-danger enabled:hover:bg-danger/20',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-control-sm px-4 text-subhead',
  md: 'min-h-control-md px-5 text-subhead',
  lg: 'min-h-control-lg px-6 text-body',
}

export const buttonClasses = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
}: ButtonStyleOptions = {}) =>
  [BASE, VARIANTS[variant], SIZES[size], fullWidth ? 'w-full' : ''].filter(Boolean).join(' ')

const ICON_SIZES: Record<Exclude<ButtonSize, 'lg'>, string> = {
  sm: 'size-control-sm',
  md: 'size-control-md',
}

export const iconButtonClasses = (variant: ButtonVariant, size: 'sm' | 'md') =>
  [
    'inline-grid shrink-0 place-items-center rounded-full transition duration-300 ease-move enabled:active:scale-90',
    VARIANTS[variant],
    ICON_SIZES[size],
  ].join(' ')
