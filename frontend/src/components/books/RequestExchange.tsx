import { t } from '../../i18n'
import { useMutation } from '@tanstack/react-query'
import { requestExchange } from '../../api/books'
import { getErrorMessage } from '../../api/errors'
import { useAuthStore } from '../../store/auth'
import type { CatalogBook } from '../../types'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { TextLink } from '../ui/TextLink'

type RequestExchangeProps = {
  book: CatalogBook
}

export const RequestExchange = ({ book }: RequestExchangeProps) => {
  const user = useAuthStore((state) => state.user)
  const mutation = useMutation({
    mutationFn: () => requestExchange(book.id),
  })

  if (!user) {
    return (
      <p className="text-subhead text-muted">
        <TextLink to="/login" state={{ from: `/books/${book.id}` }}>
          {t('Log in')}
        </TextLink>{' '}
        {t('to request an exchange')}
      </p>
    )
  }

  if (user.id === book.ownerId) {
    return <p className="text-subhead text-muted">{t('This is your book')}</p>
  }

  if (mutation.isSuccess) {
    return (
      <p role="status" className="rounded-md bg-success/15 px-4 py-3 text-subhead text-label">
        {t('Request sent. {name} received your contacts and your list of books.', {
          name: book.owner.name,
        })}
      </p>
    )
  }

  return (
    <div className="space-y-3">
      {mutation.isError && <Alert message={getErrorMessage(mutation.error)} />}
      <Button loading={mutation.isPending} onClick={() => mutation.mutate()}>
        {t('Request exchange')}
      </Button>
    </div>
  )
}
