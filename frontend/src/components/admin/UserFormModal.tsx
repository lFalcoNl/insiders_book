import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useShake } from '../../hooks/useShake'
import { isFieldValid } from '../../lib/form'
import { emailSchema, newPasswordSchema } from '../../lib/validation'
import { getErrorMessage, isConflictError } from '../../api/errors'
import { createUser, updateUser } from '../../api/users'
import type { AdminUser } from '../../types'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'
import { Select } from '../ui/Select'
import { toast } from '../../store/toast'

const baseSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: emailSchema,
  role: z.enum(['USER', 'ADMIN']),
})

const createSchema = baseSchema.extend({ password: newPasswordSchema })

const editSchema = baseSchema.extend({
  password: z.union([z.literal(''), newPasswordSchema]),
})

type UserForm = z.infer<typeof createSchema>

type UserFormModalProps = {
  user?: AdminUser
  isSelf?: boolean
  onClose: () => void
}

export const UserFormModal = ({ user, isSelf = false, onClose }: UserFormModalProps) => {
  const queryClient = useQueryClient()
  const isEditing = Boolean(user)

  const [scope, shake] = useShake<HTMLFormElement>()
  const form = useForm<UserForm>({
    mode: 'onTouched',
    resolver: zodResolver(isEditing ? editSchema : createSchema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      role: user?.role ?? 'USER',
      password: '',
    },
  })
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = form

  const mutation = useMutation({
    onError: (error) => {
      if (isConflictError(error)) setError('email', { message: getErrorMessage(error) })
    },
    mutationFn: ({ password, ...values }: UserForm) =>
      user
        ? updateUser(user.id, { ...values, ...(password && { password }) })
        : createUser({ ...values, password }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] })
      toast.success(isEditing ? 'User updated' : 'User added')
      onClose()
    },
  })

  return (
    <Modal title={isEditing ? 'Edit user' : 'Add user'} onClose={onClose}>
      <form
        ref={scope}
        onSubmit={handleSubmit((values) => mutation.mutate(values), shake)}
        className="space-y-3"
        noValidate
      >
        {mutation.isError && !isConflictError(mutation.error) && (
          <Alert message={getErrorMessage(mutation.error)} />
        )}
        <Input
          label="Name"
          error={errors.name?.message}
          valid={isFieldValid(form, 'name')}
          {...register('name')}
        />
        <Input
          label="Email"
          type="email"
          autoCapitalize="none"
          spellCheck={false}
          error={errors.email?.message}
          valid={isFieldValid(form, 'email')}
          {...register('email')}
        />
        <Input
          label={isEditing ? 'New password' : 'Password'}
          type="password"
          autoComplete="new-password"
          placeholder={isEditing ? 'Leave blank to keep the current one' : undefined}
          error={errors.password?.message}
          valid={isFieldValid(form, 'password')}
          {...register('password')}
        />
        <Select label="Role" disabled={isSelf} {...register('role')}>
          <option value="USER">User</option>
          <option value="ADMIN">Admin</option>
        </Select>
        <div className="flex justify-end gap-2 pt-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            {isEditing ? 'Save' : 'Add user'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
