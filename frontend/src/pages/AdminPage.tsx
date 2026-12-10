import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { getUsers } from '../api/users'
import { DeleteUserModal } from '../components/admin/DeleteUserModal'
import { UserFormModal } from '../components/admin/UserFormModal'
import { Button } from '../components/ui/Button'
import { useAuthStore } from '../store/auth'
import type { AdminUser } from '../types'

type Dialog =
  { type: 'add' } | { type: 'edit'; user: AdminUser } | { type: 'delete'; user: AdminUser }

export const AdminPage = () => {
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
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] leading-[41px] font-bold tracking-tight">Users</h1>
          <p className="text-[15px] text-muted">Manage accounts and their roles</p>
        </div>
        <Button onClick={() => setDialog({ type: 'add' })}>Add user</Button>
      </div>

      {isPending && <p className="text-muted">Loading users...</p>}
      {isError && <p className="text-danger">Could not load users. Try again later.</p>}

      {users && (
        <div data-glass-content className="overflow-x-auto rounded-group bg-surface">
          <table className="w-full min-w-170 text-left text-[15px]">
            <thead className="text-[13px] text-muted">
              <tr className="border-b border-separator">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Books</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isSelf = user.id === currentUserId

                return (
                  <tr key={user.id} className="border-b border-separator last:border-0">
                    <td className="px-4 py-3 font-medium">
                      {user.name}
                      {isSelf && (
                        <span className="ml-2 text-[13px] font-normal text-muted">You</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted">{user.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${
                          user.role === 'ADMIN' ? 'bg-accent/15 text-accent' : 'bg-fill text-muted'
                        }`}
                      >
                        {user.role === 'ADMIN' ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted">{user.booksCount}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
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
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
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
