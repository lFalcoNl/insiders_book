import { Link, type LinkProps } from 'react-router-dom'
import { buttonClasses, type ButtonSize, type ButtonVariant } from './buttonStyles'

type LinkButtonProps = LinkProps & {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
}

export const LinkButton = ({
  variant,
  size,
  fullWidth,
  className = '',
  ...props
}: LinkButtonProps) => (
  <Link className={`${buttonClasses({ variant, size, fullWidth })} ${className}`} {...props} />
)
