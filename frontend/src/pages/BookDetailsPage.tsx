import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getBook } from '../api/books'
import { getErrorMessage } from '../api/errors'
import { BookCover } from '../components/books/BookCover'
import { DeleteBookModal } from '../components/books/DeleteBookModal'
import { RequestExchange } from '../components/books/RequestExchange'
import { Button } from '../components/ui/Button'
import { usePageTitle } from '../hooks/usePageTitle'
import { useAuthStore } from '../store/auth'
import { TextLink } from '../components/ui/TextLink'

export const BookDetailsPage = () => {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const isAdmin = useAuthStore((state) => state.user?.role === 'ADMIN')
  const [isDeleting, setIsDeleting] = useState(false)
  const {
    data: book,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ['books', 'details', id],
    queryFn: () => getBook(id),
  })

  usePageTitle(book?.title)

  return (
    <section>
      <TextLink to="/books" className="mb-6 text-subhead">
        Back to books
      </TextLink>

      {isPending && <p className="text-muted">Loading book...</p>}
      {isError && <p className="text-danger">{getErrorMessage(error)}</p>}

      {book && (
        <div
          data-glass-content
          className="grid gap-8 rounded-md bg-surface p-6 sm:grid-cols-[260px_1fr]"
        >
          <BookCover
            title={book.title}
            imageUrl={book.imageUrl}
            className="aspect-3/4 w-full rounded-md"
          />
          <div className="flex flex-col">
            <h1 className="text-large-title leading-[41px] font-bold tracking-tight">
              {book.title}
            </h1>
            <p className="mt-1 text-title text-muted">{book.author}</p>
            <dl className="mt-6 space-y-3 text-subhead">
              <div>
                <dt className="text-footnote text-muted">Owner</dt>
                <dd className="font-medium">{book.owner.name}</dd>
              </div>
              <div>
                <dt className="text-footnote text-muted">Added</dt>
                <dd className="font-medium">{new Date(book.createdAt).toLocaleDateString()}</dd>
              </div>
            </dl>
            <div className="mt-8">
              <RequestExchange book={book} />
            </div>
            {isAdmin && (
              <div className="mt-4">
                <Button variant="danger-soft" onClick={() => setIsDeleting(true)}>
                  Delete book
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
      {book && isDeleting && (
        <DeleteBookModal
          book={book}
          onClose={() => setIsDeleting(false)}
          onDeleted={() => navigate('/books', { replace: true })}
        />
      )}
    </section>
  )
}
