import { t } from '../../i18n'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getErrorMessage } from '../../api/errors'
import { deleteUser } from '../../api/users'
import type { AdminUser } from '../../types'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { toast } from '../../store/toast'

type DeleteUserModalProps = {
  user: AdminUser
  onClose: () => void
}

export const DeleteUserModal = ({ user, onClose }: DeleteUserModalProps) => {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => deleteUser(user.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
      toast.success('User deleted')
      onClose()
    },
  })

  return (
    <Modal title={t('Delete this user?')} onClose={onClose}>
      <div className="space-y-4">
        {mutation.isError && <Alert message={getErrorMessage(mutation.error)} />}
        <p className="text-subhead text-muted">
          {t('{name} and all of their books will be removed permanently.', { name: user.name })}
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
