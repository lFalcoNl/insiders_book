import { Link, type LinkProps } from 'react-router-dom'

export const TextLink = ({ className = '', ...props }: LinkProps) => (
  <Link
    className={`inline-block font-semibold text-accent transition-colors hover:text-accent-hover ${className}`}
    {...props}
  />
)
