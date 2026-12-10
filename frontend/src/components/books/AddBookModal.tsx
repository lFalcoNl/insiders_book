import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { createBook } from '../../api/books'
import { getErrorMessage } from '../../api/errors'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'

const bookSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  author: z.string().trim().min(1, 'Author is required').max(80),
  imageUrl: z.union([z.literal(''), z.url('Enter a valid image URL')]),
})

type BookForm = z.infer<typeof bookSchema>
type ImageSource = 'url' | 'file'

type AddBookModalProps = {
  onClose: () => void
}

export const AddBookModal = ({ onClose }: AddBookModalProps) => {
  const queryClient = useQueryClient()
  const [source, setSource] = useState<ImageSource>('url')
  const [file, setFile] = useState<File | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BookForm>({ resolver: zodResolver(bookSchema), defaultValues: { imageUrl: '' } })

  const mutation = useMutation({
    mutationFn: createBook,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['books'] })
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
    <Modal title="Add a book" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {mutation.isError && <Alert message={getErrorMessage(mutation.error)} />}
        <Input label="Title" error={errors.title?.message} {...register('title')} />
        <Input label="Author" error={errors.author?.message} {...register('author')} />

        <div className="space-y-2">
          <span className="block text-sm font-medium text-stone-700">Cover photo (optional)</span>
          <div className="inline-flex rounded-lg bg-stone-100 p-1 text-sm">
            {(['url', 'file'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setSource(option)}
                className={`rounded-md px-3 py-1 font-medium transition ${
                  source === option ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                {option === 'url' ? 'Link' : 'Upload'}
              </button>
            ))}
          </div>
          {source === 'url' ? (
            <Input
              label="Image URL"
              placeholder="https://"
              error={errors.imageUrl?.message}
              {...register('imageUrl')}
            />
          ) : (
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="block w-full text-sm text-stone-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-emerald-800 hover:file:bg-emerald-100"
            />
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            Add book
          </Button>
        </div>
      </form>
    </Modal>
  )
}
