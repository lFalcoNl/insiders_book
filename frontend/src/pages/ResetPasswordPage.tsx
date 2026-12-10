import { t } from '../i18n'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { resetPassword } from '../api/auth'
import { getErrorMessage } from '../api/errors'
import { AuthCard } from '../components/layout/AuthCard'
import { Alert } from '../components/ui/Alert'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { PasswordRules } from '../components/ui/PasswordRules'
import { usePageTitle } from '../hooks/usePageTitle'
import { useShake } from '../hooks/useShake'
import { isFieldValid } from '../lib/form'
import { newPasswordSchema } from '../lib/validation'
import { TextLink } from '../components/ui/TextLink'
import { toast } from '../store/toast'

const resetSchema = z
  .object({
    password: newPasswordSchema,
    confirmPassword: z.string().min(1, 'Repeat the password'),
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

  const [scope, shake] = useShake<HTMLFormElement>()
  const [isPasswordFocused, setIsPasswordFocused] = useState(false)
  const form = useForm<ResetForm>({ mode: 'onTouched', resolver: zodResolver(resetSchema) })
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form
  const password = useWatch({ control: form.control, name: 'password' }) ?? ''
  const passwordField = register('password')

  const mutation = useMutation({
    mutationFn: ({ password }: ResetForm) => resetPassword({ token, password }),
    onSuccess: () => {
      toast.success('Password changed. Log in with the new password')
      navigate('/login', { replace: true })
    },
  })

  return (
    <AuthCard
      title={t('New password')}
      subtitle={t('Choose a password you have not used before')}
      footer={<TextLink to="/login">{t('Back to log in')}</TextLink>}
    >
      {!token ? (
        <Alert
          message={t(
            'This reset link is incomplete. Request a new one from the forgot password page.',
          )}
        />
      ) : (
        <form
          ref={scope}
          onSubmit={handleSubmit((values) => mutation.mutate(values), shake)}
          className="space-y-3"
          noValidate
        >
          {mutation.isError && <Alert message={getErrorMessage(mutation.error)} />}
          <div>
            <Input
              label={t('New password')}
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
          <Input
            label={t('Repeat password')}
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            valid={isFieldValid(form, 'confirmPassword')}
            {...register('confirmPassword')}
          />
          <Button type="submit" size="lg" fullWidth loading={mutation.isPending} className="mt-4">
            {t('Update password')}
          </Button>
        </form>
      )}
    </AuthCard>
  )
}
