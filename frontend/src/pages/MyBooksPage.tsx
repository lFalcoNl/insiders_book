import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getMyBooks } from '../api/books'
import { AddBookModal } from '../components/books/AddBookModal'
import { BookCard } from '../components/books/BookCard'
import { DeleteBookModal } from '../components/books/DeleteBookModal'
import { Button } from '../components/ui/Button'
import type { Book } from '../types'

export const MyBooksPage = () => {
  const [isAdding, setIsAdding] = useState(false)
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null)
  const { data: books, isPending, isError } = useQuery({ queryKey: ['books', 'mine'], queryFn: getMyBooks })

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">My books</h1>
          <p className="text-sm text-stone-500">Books you are ready to exchange</p>
        </div>
        <Button onClick={() => setIsAdding(true)}>Add book</Button>
      </div>

      {isPending && <p className="text-stone-500">Loading your books...</p>}
      {isError && <p className="text-red-600">Could not load your books. Try again later.</p>}

      {books?.length === 0 && (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center">
          <p className="font-medium text-stone-800">You have no books yet</p>
          <p className="mt-1 mb-5 text-sm text-stone-500">Add your first book so others can request an exchange</p>
          <Button onClick={() => setIsAdding(true)}>Add book</Button>
        </div>
      )}

      {books && books.length > 0 && (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {books.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              actions={
                <Button variant="secondary" onClick={() => setBookToDelete(book)} className="w-full py-1.5">
                  Delete
                </Button>
              }
            />
          ))}
        </div>
      )}

      {isAdding && <AddBookModal onClose={() => setIsAdding(false)} />}
      {bookToDelete && <DeleteBookModal book={bookToDelete} onClose={() => setBookToDelete(null)} />}
    </section>
  )
}
