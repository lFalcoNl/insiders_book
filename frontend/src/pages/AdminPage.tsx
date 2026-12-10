import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getUsers } from '../api/users'
import { DeleteUserModal } from '../components/admin/DeleteUserModal'
import { UserFormModal } from '../components/admin/UserFormModal'
import { Button } from '../components/ui/Button'
import { usePageTitle } from '../hooks/usePageTitle'
import { useAuthStore } from '../store/auth'
import type { AdminUser } from '../types'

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
  } = useQuery({ queryKey: ['admin', 'users'], queryFn: getUsers })

  const closeDialog = () => setDialog(null)

  return (
    <section>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] leading-[41px] font-bold tracking-tight">Users</h1>
          <p className="text-[15px] text-muted">Manage accounts and their roles</p>
        </div>
        <Button onClick={() => setDialog({ type: 'add' })}>Add user</Button>
      </div>

      {isPending && <p className="text-muted">Loading users...</p>}
      {isError && <p className="text-danger">Could not load users. Try again later.</p>}

      {users && (
        <ul
          data-glass-content
          className="divide-y divide-separator overflow-hidden rounded-group bg-surface"
        >
          {users.map((user) => {
            const isSelf = user.id === currentUserId

            return (
              <li
                key={user.id}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-[17px] font-semibold">
                    {user.name}
                    {isSelf && <span className="ml-2 text-[13px] font-normal text-muted">You</span>}
                  </p>
                  <p className="truncate text-[15px] text-muted">{user.email}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${
                      user.role === 'ADMIN' ? 'bg-accent/15 text-accent' : 'bg-fill text-muted'
                    }`}
                  >
                    {user.role === 'ADMIN' ? 'Admin' : 'User'}
                  </span>
                  <span className="text-[15px] whitespace-nowrap text-muted">
                    {user.booksCount} {user.booksCount === 1 ? 'book' : 'books'}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      className="min-h-9 px-4 py-1.5"
                      onClick={() => setDialog({ type: 'edit', user })}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="secondary"
                      className="min-h-9 px-4 py-1.5 text-danger"
                      disabled={isSelf}
                      onClick={() => setDialog({ type: 'delete', user })}
                    >
                      Delete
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
