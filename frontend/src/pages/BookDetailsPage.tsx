import { t } from '../i18n'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getBook } from '../api/books'
import { BookCover } from '../components/books/BookCover'
import { DeleteBookModal } from '../components/books/DeleteBookModal'
import { RequestExchange } from '../components/books/RequestExchange'
import { Button } from '../components/ui/Button'
import { usePageTitle } from '../hooks/usePageTitle'
import { formatDate } from '../lib/format'
import { useAuthStore } from '../store/auth'
import { TextLink } from '../components/ui/TextLink'
import { ErrorState } from '../components/ui/ErrorState'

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
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['books', 'details', id],
    queryFn: () => getBook(id),
  })

  usePageTitle(book?.title)

  return (
    <section>
      <TextLink to="/books" className="mb-6 text-subhead">
        {t('Back to books')}
      </TextLink>

      {isPending && (
        <div
          aria-hidden
          className="grid animate-pulse gap-8 rounded-md bg-surface p-6 sm:grid-cols-[260px_1fr]"
        >
          <div className="aspect-3/4 rounded-md bg-fill" />
          <div className="space-y-3">
            <div className="h-9 w-2/3 rounded-full bg-fill" />
            <div className="h-5 w-1/3 rounded-full bg-fill" />
          </div>
        </div>
      )}
      {isError && (
        <ErrorState
          title={t('Could not load this book')}
          error={error}
          onRetry={() => refetch()}
          isRetrying={isRefetching}
        />
      )}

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
                <dt className="text-footnote text-muted">{t('Owner')}</dt>
                <dd className="font-medium">{book.owner.name}</dd>
              </div>
              <div>
                <dt className="text-footnote text-muted">{t('Added')}</dt>
                <dd className="font-medium">{formatDate(book.createdAt)}</dd>
              </div>
            </dl>
            <div className="mt-8">
              <RequestExchange book={book} />
            </div>
            {isAdmin && (
              <div className="mt-4">
                <Button variant="danger-soft" onClick={() => setIsDeleting(true)}>
                  {t('Delete book')}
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
