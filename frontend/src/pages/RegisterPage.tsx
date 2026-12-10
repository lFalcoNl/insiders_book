import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { register as registerUser } from '../api/auth'
import { getErrorMessage, isConflictError } from '../api/errors'
import { AuthCard } from '../components/layout/AuthCard'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { usePageTitle } from '../hooks/usePageTitle'
import { useAuthStore } from '../store/auth'

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: z.email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
})

type RegisterForm = z.infer<typeof registerSchema>

export const RegisterPage = () => {
  usePageTitle('Sign up')
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterForm>({ mode: 'onTouched', resolver: zodResolver(registerSchema) })

  const mutation = useMutation({
    onError: (error) => {
      if (isConflictError(error)) setError('email', { message: getErrorMessage(error) })
    },
    mutationFn: registerUser,
    onSuccess: ({ token, user }) => {
      setSession(token, user)
      navigate('/books', { replace: true })
    },
  })

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join and start swapping books with other readers"
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <form
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
        className="space-y-3"
        noValidate
      >
        {mutation.isError && !isConflictError(mutation.error) && (
          <Alert message={getErrorMessage(mutation.error)} />
        )}
        <Input
          label="Name"
          autoComplete="name"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="Use at least 8 characters"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" loading={mutation.isPending} className="mt-4 w-full">
          Create account
        </Button>
      </form>
    </AuthCard>
  )
}
