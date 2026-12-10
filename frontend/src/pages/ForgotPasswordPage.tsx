import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { useShake } from '../hooks/useShake'
import { emailSchema } from '../lib/validation'
import { requestPasswordReset } from '../api/auth'
import { getErrorMessage } from '../api/errors'
import { AuthCard } from '../components/layout/AuthCard'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { usePageTitle } from '../hooks/usePageTitle'

const forgotSchema = z.object({ email: emailSchema })

type ForgotForm = z.infer<typeof forgotSchema>

export const ForgotPasswordPage = () => {
  usePageTitle('Forgot password')

  const [scope, shake] = useShake<HTMLFormElement>()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotForm>({ mode: 'onTouched', resolver: zodResolver(forgotSchema) })

  const mutation = useMutation({
    mutationFn: ({ email }: ForgotForm) => requestPasswordReset(email),
  })

  return (
    <AuthCard
      title="Forgot password"
      subtitle="We will email you a link to choose a new one"
      footer={<Link to="/login">Back to log in</Link>}
    >
      {mutation.isSuccess ? (
        <p role="status" className="rounded-group bg-success/15 px-4 py-3 text-[15px] text-label">
          If an account with this email exists, a reset link is on its way. Check your inbox.
        </p>
      ) : (
        <form
          ref={scope}
          onSubmit={handleSubmit((values) => mutation.mutate(values), shake)}
          className="space-y-3"
          noValidate
        >
          {mutation.isError && <Alert message={getErrorMessage(mutation.error)} />}
          <Input
            label="Email"
            type="email"
            placeholder="name@example.com"
            autoCapitalize="none"
            spellCheck={false}
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Button type="submit" loading={mutation.isPending} className="mt-4 w-full">
            Send reset link
          </Button>
        </form>
      )}
    </AuthCard>
  )
}
