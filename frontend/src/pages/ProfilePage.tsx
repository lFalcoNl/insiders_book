import { t } from '../i18n'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useShake } from '../hooks/useShake'
import { emailSchema } from '../lib/validation'
import { getErrorMessage, isConflictError } from '../api/errors'
import { getProfile, updateProfile } from '../api/profile'
import { Avatar } from '../components/layout/Avatar'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { ImageSourceField, type ImageSource } from '../components/ui/ImageSourceField'
import { Input } from '../components/ui/Input'
import { usePageTitle } from '../hooks/usePageTitle'
import { useAuthStore } from '../store/auth'
import type { Profile } from '../types'
import { toast } from '../store/toast'
import { formatDate } from '../lib/format'
import { ErrorState } from '../components/ui/ErrorState'
import { ProfileSkeleton } from '../components/ui/Skeletons'

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: emailSchema,
  avatarUrl: z.union([z.literal(''), z.url('Enter a valid image URL')]),
})

type ProfileForm = z.infer<typeof profileSchema>

const Stat = ({ label, value }: { label: string; value: number }) => (
  <div data-glass-content className="rounded-md bg-surface px-5 py-4">
    <p className="text-footnote text-muted">{label}</p>
    <p className="text-large-title leading-[41px] font-bold tracking-tight">{value}</p>
  </div>
)

const ProfileEditor = ({ profile }: { profile: Profile }) => {
  const queryClient = useQueryClient()
  const setUser = useAuthStore((state) => state.setUser)
  const [source, setSource] = useState<ImageSource>('url')
  const [file, setFile] = useState<File | null>(null)

  const [scope, shake] = useShake<HTMLFormElement>()
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileForm>({
    mode: 'onTouched',
    resolver: zodResolver(profileSchema),
    defaultValues: { name: profile.user.name, email: profile.user.email, avatarUrl: '' },
  })

  const mutation = useMutation({
    onError: (error) => {
      if (isConflictError(error)) setError('email', { message: getErrorMessage(error) })
    },
    mutationFn: updateProfile,
    onSuccess: async (user) => {
      setUser(user)
      reset({ name: user.name, email: user.email, avatarUrl: '' })
      await queryClient.invalidateQueries({ queryKey: ['profile'] })
      toast.success('Profile saved')
    },
  })

  const onSubmit = ({ name, email, avatarUrl }: ProfileForm) =>
    mutation.mutate({
      name,
      email,
      avatarUrl: source === 'url' ? avatarUrl : undefined,
      image: source === 'file' && file ? file : undefined,
    })

  return (
    <form ref={scope} onSubmit={handleSubmit(onSubmit, shake)} className="space-y-3" noValidate>
      {mutation.isError && !isConflictError(mutation.error) && (
        <Alert message={getErrorMessage(mutation.error)} />
      )}
      <Input label={t('Name')} error={errors.name?.message} {...register('name')} />
      <Input label={t('Email')} type="email" error={errors.email?.message} {...register('email')} />
      <ImageSourceField
        label={t('Avatar (optional)')}
        urlRegistration={register('avatarUrl')}
        urlError={errors.avatarUrl}
        onSourceChange={setSource}
        onFileChange={setFile}
      />
      <Button
        type="submit"
        loading={mutation.isPending}
        disabled={!isDirty && !(source === 'file' && file)}
        className="mt-2"
      >
        {t('Save changes')}
      </Button>
    </form>
  )
}

export const ProfilePage = () => {
  usePageTitle('Profile')
  const {
    data: profile,
    isPending,
    isError,
    error,
    refetch,
    isRefetching,
  } = useQuery({ queryKey: ['profile'], queryFn: getProfile })

  if (isPending) return <ProfileSkeleton />
  if (isError) {
    return (
      <ErrorState
        title={t('Could not load your profile')}
        error={error}
        onRetry={() => refetch()}
        isRetrying={isRefetching}
      />
    )
  }

  const { user, booksCount, incomingRequests } = profile

  return (
    <section className="space-y-10">
      <div className="flex items-center gap-4">
        <Avatar name={user.name} avatarUrl={user.avatarUrl} className="size-16" />
        <div>
          <h1 className="text-large-title leading-[41px] font-bold tracking-tight">{user.name}</h1>
          <p className="text-subhead text-muted">{user.email}</p>
        </div>
      </div>

      <div className="grid max-w-md grid-cols-2 gap-4">
        <Stat label={t('Books')} value={booksCount} />
        <Stat label={t('Requests')} value={incomingRequests.length} />
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="mb-4 text-title font-bold tracking-tight">{t('Edit profile')}</h2>
          <ProfileEditor key={user.id} profile={profile} />
        </div>

        <div>
          <h2 className="mb-4 text-title font-bold tracking-tight">
            {t('Incoming exchange requests')}
          </h2>
          {incomingRequests.length === 0 ? (
            <p
              data-glass-content
              className="rounded-md bg-surface px-4 py-8 text-center text-subhead text-muted"
            >
              {t('Nobody has requested your books yet')}
            </p>
          ) : (
            <ul
              data-glass-content
              className="divide-y divide-separator overflow-hidden rounded-md bg-surface"
            >
              {incomingRequests.map((request) => (
                <li key={request.id} className="px-4 py-3 text-subhead">
                  <p>
                    {t('{name} wants {title}', {
                      name: request.requester.name,
                      title: request.book.title,
                    })}
                  </p>
                  <p className="text-footnote text-muted">
                    {request.requester.email} · {formatDate(request.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
