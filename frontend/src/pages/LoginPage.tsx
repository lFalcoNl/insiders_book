import { t } from '../i18n'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { login } from '../api/auth'
import { getErrorCode, getErrorMessage } from '../api/errors'
import { AuthCard } from '../components/layout/AuthCard'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { usePageTitle } from '../hooks/usePageTitle'
import { useShake } from '../hooks/useShake'
import { isFieldValid } from '../lib/form'
import { emailSchema } from '../lib/validation'
import { useAuthStore } from '../store/auth'
import { TextLink } from '../components/ui/TextLink'

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password'),
})

type LoginForm = z.infer<typeof loginSchema>

export const LoginPage = () => {
  usePageTitle('Log in')
  const navigate = useNavigate()
  const location = useLocation()
  const setSession = useAuthStore((state) => state.setSession)
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/books'

  const [scope, shake] = useShake<HTMLFormElement>()
  const form = useForm<LoginForm>({ mode: 'onTouched', resolver: zodResolver(loginSchema) })
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form

  const mutation = useMutation({
    mutationFn: login,
    onError: (error, { email }) => {
      if (getErrorCode(error) === 'EMAIL_NOT_VERIFIED') {
        navigate('/verify-email', { state: { email } })
      }
    },
    onSuccess: ({ token, user }) => {
      setSession(token, user)
      navigate(redirectTo, { replace: true })
    },
  })

  return (
    <AuthCard
      title={t('Welcome back')}
      subtitle={t('Log in to manage your books and exchanges')}
      footer={
        <>
          {t('New here?')} <TextLink to="/register">{t('Create an account')}</TextLink>
        </>
      }
    >
      <form
        ref={scope}
        onSubmit={handleSubmit((values) => mutation.mutate(values), shake)}
        className="space-y-3"
        noValidate
      >
        {mutation.isError && <Alert message={getErrorMessage(mutation.error)} />}
        <Input
          label={t('Email')}
          type="email"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={t('name@example.com')}
          error={errors.email?.message}
          valid={isFieldValid(form, 'email')}
          {...register('email')}
        />
        <Input
          label={t('Password')}
          type="password"
          autoComplete="current-password"
          placeholder={t('Your password')}
          error={errors.password?.message}
          {...register('password')}
        />
        <div className="text-right">
          <TextLink to="/forgot-password" className="text-subhead">
            {t('Forgot password?')}
          </TextLink>
        </div>
        <Button type="submit" size="lg" fullWidth loading={mutation.isPending} className="mt-4">
          {t('Log in')}
        </Button>
      </form>
    </AuthCard>
  )
}
