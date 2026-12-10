import { t } from '../../i18n'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteBook } from '../../api/books'
import type { Book } from '../../types'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { toast } from '../../store/toast'

type DeleteBookModalProps = {
  book: Book
  onClose: () => void
  onDeleted?: () => void
}

export const DeleteBookModal = ({ book, onClose, onDeleted }: DeleteBookModalProps) => {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => deleteBook(book.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['books'] })
      toast.success('Book deleted')
      onDeleted?.()
      onClose()
    },
  })

  return (
    <Modal title={t('Delete this book?')} onClose={onClose}>
      <div className="space-y-4">
        <p className="text-subhead text-muted">
          {t('{title} by {author} will be removed permanently.', {
            title: book.title,
            author: book.author,
          })}
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            {t('Cancel')}
          </Button>
          <Button variant="danger" loading={mutation.isPending} onClick={() => mutation.mutate()}>
            {t('Delete')}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
