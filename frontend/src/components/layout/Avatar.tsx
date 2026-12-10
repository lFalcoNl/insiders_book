type AvatarProps = {
  name: string
  avatarUrl: string | null
  className?: string
}

const FalconHead = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true" className="size-full">
    <path d="M6 40c0-8 6-12.5 14-12.5S34 32 34 40Z" fill="#4F6B8A" />
    <ellipse cx="20" cy="40" rx="7" ry="9" fill="#FFF4E0" />
    <circle cx="20" cy="18" r="11.5" fill="#1E2228" />
    <path
      d="M9.2 19.5c1.4 5.4 5.6 8.6 10.8 8.6s9.4-3.2 10.8-8.6c-3 1.9-6.6 2.8-10.8 2.8s-7.8-.9-10.8-2.8Z"
      fill="#fff"
    />
    <path d="M13 19.5c0 3.4.8 5.8 2.4 7.6 1.2-1.8 1.8-4 1.8-6.6Z" fill="#1E2228" />
    <path d="M27 19.5c0 3.4-.8 5.8-2.4 7.6-1.2-1.8-1.8-4-1.8-6.6Z" fill="#1E2228" />
    <circle cx="15.4" cy="16.4" r="3.2" fill="#FFC21A" />
    <circle cx="24.6" cy="16.4" r="3.2" fill="#FFC21A" />
    <circle cx="15.6" cy="16.6" r="1.9" fill="#1E2228" />
    <circle cx="24.4" cy="16.6" r="1.9" fill="#1E2228" />
    <path d="M18.4 19.2h3.2L20 22.6Z" fill="#FFC21A" />
  </svg>
)

export const Avatar = ({ name, avatarUrl, className = 'size-8' }: AvatarProps) =>
  avatarUrl ? (
    <img src={avatarUrl} alt={name} className={`rounded-full object-cover ${className}`} />
  ) : (
    <span
      role="img"
      aria-label={name}
      className={`block overflow-hidden rounded-full bg-fill ${className}`}
    >
      <FalconHead />
    </span>
  )
