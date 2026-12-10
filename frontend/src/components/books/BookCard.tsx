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
  const cover = <BookCover title={book.title} imageUrl={book.imageUrl} className="aspect-3/4 w-full" />

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-stone-200 transition hover:shadow-md">
      {linkTo ? <Link to={linkTo}>{cover}</Link> : cover}
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="line-clamp-2 font-medium text-stone-900">{book.title}</h3>
        <p className="line-clamp-1 text-sm text-stone-500">{book.author}</p>
        {actions && <div className="mt-3 flex gap-2">{actions}</div>}
      </div>
    </article>
  )
}
