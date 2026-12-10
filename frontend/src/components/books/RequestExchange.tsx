import { useMutation } from '@tanstack/react-query'
import { requestExchange } from '../../api/books'
import { getErrorMessage } from '../../api/errors'
import { useAuthStore } from '../../store/auth'
import type { CatalogBook } from '../../types'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { TextLink } from '../ui/TextLink'
import { toast } from '../../store/toast'

type RequestExchangeProps = {
  book: CatalogBook
}

export const RequestExchange = ({ book }: RequestExchangeProps) => {
  const user = useAuthStore((state) => state.user)
  const mutation = useMutation({
    mutationFn: () => requestExchange(book.id),
    onSuccess: () => toast.success(`Request sent to ${book.owner.name}`),
  })

  if (!user) {
    return (
      <p className="text-subhead text-muted">
        <TextLink to="/login" state={{ from: `/books/${book.id}` }}>
          Log in
        </TextLink>{' '}
        to request an exchange
      </p>
    )
  }

  if (user.id === book.ownerId) {
    return <p className="text-subhead text-muted">This is your book</p>
  }

  if (mutation.isSuccess) {
    return (
      <p role="status" className="rounded-md bg-success/15 px-4 py-3 text-subhead text-label">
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
