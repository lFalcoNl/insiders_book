type BookCoverProps = {
  title: string
  imageUrl: string | null
  className?: string
}

export const BookCover = ({ title, imageUrl, className = '' }: BookCoverProps) =>
  imageUrl ? (
    <img src={imageUrl} alt={title} loading="lazy" className={`object-cover ${className}`} />
  ) : (
    <div
      className={`flex items-center justify-center bg-linear-to-br from-emerald-100 to-amber-100 p-4 text-center font-serif text-lg text-emerald-900 ${className}`}
    >
      {title}
    </div>
  )
