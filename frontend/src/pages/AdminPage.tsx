import { countBooks } from '../i18n'
import { t } from '../i18n'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getUsers } from '../api/users'
import { DeleteUserModal } from '../components/admin/DeleteUserModal'
import { UserFormModal } from '../components/admin/UserFormModal'
import { Button } from '../components/ui/Button'
import { usePageTitle } from '../hooks/usePageTitle'
import { useAuthStore } from '../store/auth'
import type { AdminUser } from '../types'
import { ErrorState } from '../components/ui/ErrorState'
import { UserListSkeleton } from '../components/ui/Skeletons'

type Dialog =
  { type: 'add' } | { type: 'edit'; user: AdminUser } | { type: 'delete'; user: AdminUser }

export const AdminPage = () => {
  usePageTitle('Users')
  const currentUserId = useAuthStore((state) => state.user?.id)
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const {
    data: users,
    isPending,
    isError,
    error,
    refetch,
    isRefetching,
  } = useQuery({ queryKey: ['admin', 'users'], queryFn: getUsers })

  const closeDialog = () => setDialog(null)

  return (
    <section>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-large-title leading-[41px] font-bold tracking-tight">{t('Users')}</h1>
          <p className="text-subhead text-muted">{t('Manage accounts and their roles')}</p>
        </div>
        <Button onClick={() => setDialog({ type: 'add' })}>{t('Add user')}</Button>
      </div>

      {isPending && <UserListSkeleton />}
      {isError && (
        <ErrorState
          title={t('Could not load users')}
          error={error}
          onRetry={() => refetch()}
          isRetrying={isRefetching}
        />
      )}

      {users && (
        <ul
          data-glass-content
          className="divide-y divide-separator overflow-hidden rounded-md bg-surface"
        >
          {users.map((user) => {
            const isSelf = user.id === currentUserId

            return (
              <li
                key={user.id}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-body font-semibold">
                    {user.name}
                    {isSelf && (
                      <span className="ml-2 text-footnote font-normal text-muted">{t('You')}</span>
                    )}
                  </p>
                  <p className="truncate text-subhead text-muted">{user.email}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-footnote font-medium ${
                      user.role === 'ADMIN' ? 'bg-accent/15 text-accent' : 'bg-fill text-muted'
                    }`}
                  >
                    {user.role === 'ADMIN' ? t('Admin') : t('User')}
                  </span>
                  <span className="text-subhead whitespace-nowrap text-muted">
                    {countBooks(user.booksCount)}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setDialog({ type: 'edit', user })}
                    >
                      {t('Edit')}
                    </Button>
                    <Button
                      variant="danger-soft"
                      size="sm"
                      disabled={isSelf}
                      title={isSelf ? t('You cannot delete your own account') : undefined}
                      onClick={() => setDialog({ type: 'delete', user })}
                    >
                      {t('Delete')}
                    </Button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {dialog?.type === 'add' && <UserFormModal onClose={closeDialog} />}
      {dialog?.type === 'edit' && (
        <UserFormModal
          user={dialog.user}
          isSelf={dialog.user.id === currentUserId}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && <DeleteUserModal user={dialog.user} onClose={closeDialog} />}
    </section>
  )
}
