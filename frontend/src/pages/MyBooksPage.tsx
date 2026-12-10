import { t } from '../i18n'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getMyBooks } from '../api/books'
import { BookCard } from '../components/books/BookCard'
import { BookFormModal } from '../components/books/BookFormModal'
import { BookGridSkeleton } from '../components/books/BookCardSkeleton'
import { DeleteBookModal } from '../components/books/DeleteBookModal'
import Owl from '../components/mascot/Owl'
import { Button } from '../components/ui/Button'
import { useDelayedFlag } from '../hooks/useDelayedFlag'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Book } from '../types'
import { ErrorState } from '../components/ui/ErrorState'

export const MyBooksPage = () => {
  usePageTitle('My books')
  const [isAdding, setIsAdding] = useState(false)
  const [bookToEdit, setBookToEdit] = useState<Book | null>(null)
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null)
  const {
    data: books,
    isPending,
    isError,
    error,
    refetch,
    isRefetching,
  } = useQuery({ queryKey: ['books', 'mine'], queryFn: getMyBooks })

  const showSkeleton = useDelayedFlag(isPending)

  return (
    <section>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-large-title leading-[41px] font-bold tracking-tight">
            {t('My books')}
          </h1>
          <p className="text-subhead text-muted">{t('Books you are ready to exchange')}</p>
        </div>
        {books?.length !== 0 && <Button onClick={() => setIsAdding(true)}>{t('Add book')}</Button>}
      </div>

      {showSkeleton && <BookGridSkeleton />}
      {isError && (
        <ErrorState
          title={t('Could not load your books')}
          error={error}
          onRetry={() => refetch()}
          isRetrying={isRefetching}
        />
      )}

      {books?.length === 0 && (
        <div
          data-glass-content
          className="flex flex-col items-center rounded-md bg-surface px-4 py-12 text-center"
        >
          <div className="[&_.owl]:w-28">
            <Owl mode="idle" progress={0} />
          </div>
          <p className="mt-2 text-title font-semibold">{t('You have no books yet')}</p>
          <p className="mt-1 mb-6 text-subhead text-muted">
            {t('Add your first book so others can request an exchange')}
          </p>
          <Button onClick={() => setIsAdding(true)}>{t('Add book')}</Button>
        </div>
      )}

      {books && books.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {books.map((book, index) => (
            <BookCard
              key={book.id}
              index={index}
              book={book}
              actions={
                <div className="@container w-full">
                  <div className="flex flex-col gap-2 @[9.5rem]:flex-row">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setBookToEdit(book)}
                      className="flex-1"
                    >
                      {t('Edit')}
                    </Button>
                    <Button
                      variant="danger-soft"
                      size="sm"
                      onClick={() => setBookToDelete(book)}
                      className="flex-1"
                    >
                      {t('Delete')}
                    </Button>
                  </div>
                </div>
              }
            />
          ))}
        </div>
      )}

      {isAdding && <BookFormModal onClose={() => setIsAdding(false)} />}
      {bookToEdit && <BookFormModal book={bookToEdit} onClose={() => setBookToEdit(null)} />}
      {bookToDelete && (
        <DeleteBookModal book={bookToDelete} onClose={() => setBookToDelete(null)} />
      )}
    </section>
  )
}
