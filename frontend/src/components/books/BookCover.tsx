import { useState } from 'react'

type BookCoverProps = {
  title: string
  imageUrl: string | null
  className?: string
}

export const BookCover = ({ title, imageUrl, className = '' }: BookCoverProps) => {
  const [isLoaded, setIsLoaded] = useState(false)

  if (!imageUrl) {
    return (
      <div
        className={`flex items-center justify-center bg-linear-to-br from-accent/20 to-fill p-4 text-center font-serif text-body text-label ${className}`}
      >
        {title}
      </div>
    )
  }

  return (
    <div className={`overflow-hidden bg-fill ${className}`}>
      <img
        src={imageUrl}
        alt={title}
        loading="lazy"
        onLoad={() => setIsLoaded(true)}
        className={`size-full object-cover transition-opacity duration-500 ease-move ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}
