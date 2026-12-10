import { useState } from 'react'

type AvatarProps = {
  name: string
  avatarUrl: string | null
  className?: string
}

const OwlHead = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true" className="size-full">
    <path d="M5 40c0-8 6-12.5 15-12.5S35 32 35 40Z" fill="#4F6B8A" />
    <ellipse cx="20" cy="40" rx="7" ry="9" fill="#FFF4E0" />
    <path
      d="M20 8c3 0 6 .5 8 1.6L31 4.5c.5-.7 1.5-.4 1.4.5L32 14c.6 1.4 1 3 1 4.5C33 25 27.5 29 20 29S7 25 7 18.5c0-1.500.4-3.100 1-4.500L7.600 5c-.1-.9.9-1.200 1.400-.5L12 9.600C14 8.500 17 8 20 8Z"
      fill="#4F6B8A"
    />
    <circle cx="14.5" cy="17.500" r="6" fill="#FFF4E0" />
    <circle cx="25.500" cy="17.500" r="6" fill="#FFF4E0" />
    <circle cx="14.500" cy="17.500" r="3.600" fill="#FFC21A" />
    <circle cx="25.500" cy="17.500" r="3.600" fill="#FFC21A" />
    <circle cx="14.500" cy="17.800" r="2.200" fill="#120D09" />
    <circle cx="25.500" cy="17.800" r="2.200" fill="#120D09" />
    <circle cx="13.700" cy="16.900" r="0.800" fill="#fff" />
    <circle cx="24.700" cy="16.900" r="0.800" fill="#fff" />
    <path d="M18.400 20.500h3.200L20 24.500Z" fill="#FFC21A" />
  </svg>
)

export const Avatar = ({ name, avatarUrl, className = 'size-8' }: AvatarProps) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  return avatarUrl && failedUrl !== avatarUrl ? (
    <img
      src={avatarUrl}
      alt={name}
      onError={() => setFailedUrl(avatarUrl)}
      className={`rounded-full object-cover ${className}`}
    />
  ) : (
    <span
      role="img"
      aria-label={name}
      className={`block overflow-hidden rounded-full bg-fill ${className}`}
    >
      <OwlHead />
    </span>
  )
}
