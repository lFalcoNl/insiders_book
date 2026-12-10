import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Book } from '../../types'
import { BookCover } from './BookCover'

type BookCardProps = {
  book: Book
  actions?: ReactNode
  linkTo?: string
}

export const BookCard = ({ book, actions, linkTo }: BookCardProps) => {
  const cover = (
    <BookCover title={book.title} imageUrl={book.imageUrl} className="aspect-3/4 w-full" />
  )

  return (
    <article
      data-glass-content
      className={`flex flex-col overflow-hidden rounded-group bg-surface transition duration-300 ease-move ${
        linkTo ? 'hover:-translate-y-0.5 hover:shadow-lg' : ''
      }`}
    >
      {linkTo ? <Link to={linkTo}>{cover}</Link> : cover}
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="line-clamp-2 font-semibold text-label">{book.title}</h3>
        <p className="line-clamp-1 text-[15px] text-muted">{book.author}</p>
        {actions && <div className="mt-3 flex gap-2">{actions}</div>}
      </div>
    </article>
  )
}
