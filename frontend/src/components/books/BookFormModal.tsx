import { t } from '../../i18n'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useShake } from '../../hooks/useShake'
import { createBook, updateBook, type CreateBookPayload } from '../../api/books'
import { getErrorMessage } from '../../api/errors'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { ImageSourceField, type ImageSource } from '../ui/ImageSourceField'
import { Modal } from '../ui/Modal'
import type { Book } from '../../types'
import { toast } from '../../store/toast'

const bookSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  author: z.string().trim().min(1, 'Author is required').max(80),
  imageUrl: z.union([z.literal(''), z.url('Enter a valid image URL')]),
})

type BookForm = z.infer<typeof bookSchema>

type BookFormModalProps = {
  book?: Book
  onClose: () => void
}

export const BookFormModal = ({ book, onClose }: BookFormModalProps) => {
  const isEditing = book !== undefined
  const queryClient = useQueryClient()
  const [source, setSource] = useState<ImageSource>('url')
  const [file, setFile] = useState<File | null>(null)

  const [scope, shake] = useShake<HTMLFormElement>()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BookForm>({
    mode: 'onTouched',
    resolver: zodResolver(bookSchema),
    defaultValues: {
      title: book?.title ?? '',
      author: book?.author ?? '',
      imageUrl: book?.imageUrl ?? '',
    },
  })

  const mutation = useMutation({
    mutationFn: (payload: CreateBookPayload) =>
      book ? updateBook(book.id, payload) : createBook(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['books'] })
      toast.success(book ? t('Book updated') : t('Book added'))
      onClose()
    },
  })

  const onSubmit = ({ title, author, imageUrl }: BookForm) =>
    mutation.mutate({
      title,
      author,
      imageUrl: source === 'url' ? imageUrl : undefined,
      image: source === 'file' && file ? file : undefined,
    })

  return (
    <Modal title={isEditing ? t('Edit book') : t('Add a book')} onClose={onClose}>
      <form ref={scope} onSubmit={handleSubmit(onSubmit, shake)} className="space-y-4" noValidate>
        {mutation.isError && <Alert message={getErrorMessage(mutation.error)} />}
        <Input label={t('Title')} error={errors.title?.message} {...register('title')} />
        <Input label={t('Author')} error={errors.author?.message} {...register('author')} />

        <ImageSourceField
          label={t('Cover photo (optional)')}
          urlRegistration={register('imageUrl')}
          urlError={errors.imageUrl}
          onSourceChange={setSource}
          onFileChange={setFile}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            {t('Cancel')}
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            {isEditing ? t('Save changes') : t('Add book')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
