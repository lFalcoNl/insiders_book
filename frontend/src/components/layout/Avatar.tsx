type AvatarProps = {
  name: string
  avatarUrl: string | null
  className?: string
}

export const Avatar = ({ name, avatarUrl, className = 'size-8 text-[13px]' }: AvatarProps) =>
  avatarUrl ? (
    <img src={avatarUrl} alt="" className={`rounded-full object-cover ${className}`} />
  ) : (
    <span
      aria-hidden
      className={`flex items-center justify-center rounded-full bg-accent/15 font-semibold text-accent ${className}`}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  )
