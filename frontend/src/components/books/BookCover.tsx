import { useState } from 'react'

type BookCoverProps = {
  title: string
  imageUrl: string | null
  size?: 'card' | 'full'
  className?: string
}

const OPEN_LIBRARY_LARGE = /^(https:\/\/covers\.openlibrary\.org\/.+)-L\.jpg$/

const coverSource = (imageUrl: string, size: 'card' | 'full') =>
  size === 'card' ? imageUrl.replace(OPEN_LIBRARY_LARGE, '$1-M.jpg') : imageUrl

export const BookCover = ({ title, imageUrl, size = 'full', className = '' }: BookCoverProps) => {
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)

  if (!imageUrl || hasFailed) {
    return (
      <div
        className={`flex items-center justify-center bg-linear-to-br from-accent/20 to-fill p-4 text-center font-serif text-body text-label ${className}`}
      >
        {title}
      </div>
    )
  }

  return (
    <div className={`relative overflow-hidden bg-fill ring-1 ring-label/8 ring-inset ${className}`}>
      {!isLoaded && (
        <div
          aria-hidden
          className="absolute inset-0 flex animate-pulse items-end bg-linear-to-br from-fill to-accent/10 p-3"
        >
          <span className="line-clamp-2 font-serif text-subhead text-muted">{title}</span>
        </div>
      )}
      <img
        src={coverSource(imageUrl, size)}
        alt={title}
        loading="lazy"
        decoding="async"
        ref={(image) => {
          if (!image?.complete) return
          if (image.naturalWidth > 0) setIsLoaded(true)
          else setHasFailed(true)
        }}
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasFailed(true)}
        className={`relative size-full object-cover transition duration-500 ease-move ${
          isLoaded ? 'scale-100 opacity-100' : 'scale-[1.03] opacity-0'
        }`}
      />
    </div>
  )
}
