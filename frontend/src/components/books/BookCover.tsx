import { useState } from 'react'

type BookCoverProps = {
  title: string
  imageUrl: string | null
  className?: string
}

export const BookCover = ({ title, imageUrl, className = '' }: BookCoverProps) => {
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
    <div className={`overflow-hidden bg-fill ring-1 ring-label/8 ring-inset ${className}`}>
      <img
        src={imageUrl}
        alt={title}
        loading="lazy"
        ref={(image) => {
          if (!image?.complete) return
          if (image.naturalWidth > 0) setIsLoaded(true)
          else setHasFailed(true)
        }}
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasFailed(true)}
        className={`size-full object-cover transition-opacity duration-500 ease-move ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}
