import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { listItemEnter } from '../../lib/motion'
import type { Book } from '../../types'
import { BookCover } from './BookCover'

type BookCardProps = {
  book: Book
  actions?: ReactNode
  linkTo?: string
  index?: number
}

export const BookCard = ({ book, actions, linkTo, index = 0 }: BookCardProps) => {
  const cover = (
    <BookCover title={book.title} imageUrl={book.imageUrl} className="aspect-3/4 w-full" />
  )

  return (
    <motion.article
      {...listItemEnter(index)}
      whileHover={linkTo ? { y: -4 } : undefined}
      data-glass-content
      className={`flex flex-col overflow-hidden rounded-group bg-surface transition-shadow duration-300 ease-move ${
        linkTo ? 'hover:shadow-lg' : ''
      }`}
    >
      {linkTo ? <Link to={linkTo}>{cover}</Link> : cover}
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="line-clamp-2 font-semibold text-label">{book.title}</h3>
        <p className="line-clamp-1 text-[15px] text-muted">{book.author}</p>
        {actions && <div className="mt-3 flex gap-2">{actions}</div>}
      </div>
    </motion.article>
  )
}
