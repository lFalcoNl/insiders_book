import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getBooks, isBookSort, type BookSort } from '../api/books'
import { BookCard } from '../components/books/BookCard'
import { BookSortSelect } from '../components/books/BookSortSelect'
import { BookGridSkeleton } from '../components/books/BookCardSkeleton'
import { Pagination } from '../components/ui/Pagination'
import { SearchInput } from '../components/ui/SearchInput'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useDelayedFlag } from '../hooks/useDelayedFlag'
import { usePageTitle } from '../hooks/usePageTitle'
import { ErrorState } from '../components/ui/ErrorState'

export const BooksPage = () => {
  usePageTitle('Books')
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''
  const sortParam = searchParams.get('sort')
  const sort: BookSort = isBookSort(sortParam) ? sortParam : 'title'
  const page = Math.max(1, Number(searchParams.get('page')) || 1)

  const updateParams = (next: { search?: string; sort?: BookSort; page?: number }) => {
    const merged = { search, sort, page: 1, ...next }
    setSearchParams({
      ...(merged.search && { search: merged.search }),
      ...(merged.sort !== 'title' && { sort: merged.sort }),
      ...(merged.page > 1 && { page: String(merged.page) }),
    })
  }

  const [searchInput, setSearchInput] = useState(search)
  const debouncedSearch = useDebouncedValue(searchInput)

  useEffect(() => {
    if (debouncedSearch === search) return
    setSearchParams({
      ...(debouncedSearch && { search: debouncedSearch }),
      ...(sort !== 'title' && { sort }),
    })
  }, [debouncedSearch, search, sort, setSearchParams])

  const { data, isPending, isError, error, refetch, isRefetching, isPlaceholderData } = useQuery({
    queryKey: ['books', 'catalog', search, sort, page],
    queryFn: () => getBooks({ search, sort, page }),
    placeholderData: keepPreviousData,
  })

  const changePage = (nextPage: number) => {
    updateParams({ page: nextPage })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const showSkeleton = useDelayedFlag(isPending)

  return (
    <section>
      <div className="mb-8">
        <h1 className="text-large-title leading-[41px] font-bold tracking-tight">Books</h1>
        <p className="mb-5 text-subhead text-muted">
          Find a book and ask its owner for an exchange
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="w-full sm:max-w-md">
            <SearchInput
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by title or author"
              aria-label="Search books"
            />
          </div>
          <BookSortSelect value={sort} onChange={(nextSort) => updateParams({ sort: nextSort })} />
        </div>
      </div>

      {showSkeleton && <BookGridSkeleton />}
      {isError && (
        <ErrorState
          title="Could not load books"
          error={error}
          onRetry={() => refetch()}
          isRetrying={isRefetching}
        />
      )}

      {data && data.items.length === 0 && (
        <div data-glass-content className="rounded-md bg-surface px-4 py-14 text-center">
          <p className="text-title font-semibold">No books found</p>
          <p className="mt-1 text-subhead text-muted">
            {search ? 'Try a different title or author' : 'Nobody has added a book yet'}
          </p>
        </div>
      )}

      {data && data.items.length > 0 && (
        <p className="mb-4 text-footnote text-muted tabular-nums">
          {data.total} {data.total === 1 ? 'book' : 'books'}
          {search && ` for "${search}"`}
        </p>
      )}

      {data && data.items.length > 0 && (
        <div
          className={`grid grid-cols-2 gap-4 transition-opacity sm:grid-cols-3 lg:grid-cols-4 ${
            isPlaceholderData ? 'opacity-60' : ''
          }`}
        >
          {data.items.map((book, index) => (
            <BookCard key={book.id} index={index} book={book} linkTo={`/books/${book.id}`} />
          ))}
        </div>
      )}

      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={changePage} />}
    </section>
  )
}
