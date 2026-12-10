import { useMutation } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { requestExchange } from '../../api/books'
import { getErrorMessage } from '../../api/errors'
import { useAuthStore } from '../../store/auth'
import type { CatalogBook } from '../../types'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'

type RequestExchangeProps = {
  book: CatalogBook
}

export const RequestExchange = ({ book }: RequestExchangeProps) => {
  const user = useAuthStore((state) => state.user)
  const mutation = useMutation({ mutationFn: () => requestExchange(book.id) })

  if (!user) {
    return (
      <p className="text-[15px] text-muted">
        <Link
          to="/login"
          state={{ from: `/books/${book.id}` }}
          className="font-semibold text-accent"
        >
          Log in
        </Link>{' '}
        to request an exchange
      </p>
    )
  }

  if (user.id === book.ownerId) {
    return <p className="text-[15px] text-muted">This is your book</p>
  }

  if (mutation.isSuccess) {
    return (
      <p role="status" className="rounded-group bg-success/10 px-4 py-3 text-[15px] text-success">
        Request sent. {book.owner.name} received your contacts and your list of books.
      </p>
    )
  }

  return (
    <div className="space-y-3">
      {mutation.isError && <Alert message={getErrorMessage(mutation.error)} />}
      <Button loading={mutation.isPending} onClick={() => mutation.mutate()}>
        Request exchange
      </Button>
    </div>
  )
}
