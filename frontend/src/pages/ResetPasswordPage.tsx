import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { resetPassword } from '../api/auth'
import { getErrorMessage } from '../api/errors'
import { AuthCard } from '../components/layout/AuthCard'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { usePageTitle } from '../hooks/usePageTitle'

const resetSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters').max(72),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

type ResetForm = z.infer<typeof resetSchema>

export const ResetPasswordPage = () => {
  usePageTitle('Reset password')
  const navigate = useNavigate()
  const token = useSearchParams()[0].get('token') ?? ''

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetForm>({ mode: 'onTouched', resolver: zodResolver(resetSchema) })

  const mutation = useMutation({
    mutationFn: ({ password }: ResetForm) => resetPassword({ token, password }),
    onSuccess: () => navigate('/login', { replace: true }),
  })

  return (
    <AuthCard
      title="New password"
      subtitle="Choose a password you have not used before"
      footer={<Link to="/login">Back to log in</Link>}
    >
      {!token ? (
        <Alert message="This reset link is incomplete. Request a new one from the forgot password page." />
      ) : (
        <form
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
          className="space-y-3"
          noValidate
        >
          {mutation.isError && <Alert message={getErrorMessage(mutation.error)} />}
          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            hint="Use at least 8 characters"
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            label="Repeat password"
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <Button type="submit" loading={mutation.isPending} className="mt-4 w-full">
            Update password
          </Button>
        </form>
      )}
    </AuthCard>
  )
}
