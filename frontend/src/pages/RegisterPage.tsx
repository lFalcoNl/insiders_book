import { t } from '../i18n'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { register as registerUser } from '../api/auth'
import { getErrorMessage, isConflictError } from '../api/errors'
import { AuthCard } from '../components/layout/AuthCard'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PasswordRules } from '../components/ui/PasswordRules'
import { usePageTitle } from '../hooks/usePageTitle'
import { useShake } from '../hooks/useShake'
import { isFieldValid } from '../lib/form'
import { emailSchema, newPasswordSchema } from '../lib/validation'
import { TextLink } from '../components/ui/TextLink'

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60, 'Name is too long'),
  email: emailSchema,
  password: newPasswordSchema,
})

type RegisterForm = z.infer<typeof registerSchema>

export const RegisterPage = () => {
  usePageTitle('Sign up')
  const navigate = useNavigate()
  const [scope, shake] = useShake<HTMLFormElement>()
  const [isPasswordFocused, setIsPasswordFocused] = useState(false)

  const form = useForm<RegisterForm>({ mode: 'onTouched', resolver: zodResolver(registerSchema) })
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = form
  const password = useWatch({ control: form.control, name: 'password' }) ?? ''
  const passwordField = register('password')

  const mutation = useMutation({
    mutationFn: registerUser,
    onError: (error) => {
      if (isConflictError(error)) setError('email', { message: getErrorMessage(error) })
    },
    onSuccess: ({ email }) => navigate('/verify-email', { state: { email } }),
  })

  return (
    <AuthCard
      title={t('Create your account')}
      subtitle={t('Join and start swapping books with other readers')}
      footer={
        <>
          {t('Already have an account?')} <TextLink to="/login">{t('Log in')}</TextLink>
        </>
      }
    >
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
          label={t('Name')}
          autoComplete="name"
          placeholder={t('Your name')}
          error={errors.name?.message}
          valid={isFieldValid(form, 'name')}
          {...register('name')}
        />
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
        <div>
          <Input
            label={t('Password')}
            type="password"
            autoComplete="new-password"
            placeholder={t('At least 8 characters')}
            error={errors.password?.message}
            valid={isFieldValid(form, 'password')}
            hideErrorText
            {...passwordField}
            onFocus={() => setIsPasswordFocused(true)}
            onBlur={(event) => {
              setIsPasswordFocused(false)
              passwordField.onBlur(event)
            }}
          />
          <PasswordRules value={password} visible={isPasswordFocused || password.length > 0} />
        </div>
        <Button type="submit" size="lg" fullWidth loading={mutation.isPending} className="mt-4">
          {t('Create account')}
        </Button>
      </form>
    </AuthCard>
  )
}
